"use server";

import { revalidatePath, updateTag } from "next/cache";
import { after } from "next/server";

import { TECHNOLOGIES } from "@/app/(home)/(projects)/TechnologyIcon";
import { describe, embed } from "@/lib/assistant/cloudflare";
import { syncIndex } from "@/lib/assistant/store";
import { requireAdmin } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { PROJECTS_TAG } from "@/lib/projects";
import { deleteUpload, saveUpload } from "@/lib/uploads";
import { ROUTES } from "@/routes";
import { noteFormSchema, projectFormSchema } from "@/schemas/admin";

export interface IProjectFormState {
    error?: string;
    values?: Record<string, FormDataEntryValue | FormDataEntryValue[]>;
}

const text = (formData: FormData, key: string) => String(formData.get(key) ?? "").trim();

// The form's values, to fill it in again when something is refused (a file input cannot be filled in again).
const readValues = (formData: FormData): NonNullable<IProjectFormState["values"]> => {
    const values: NonNullable<IProjectFormState["values"]> = {};

    for (const key of new Set(formData.keys())) {
        if (key.startsWith("$ACTION")) continue;
        const entries = formData.getAll(key).filter(entry => typeof entry === "string");
        values[key] = entries.length > 1 || key === "technologies" ? entries : (entries[0] ?? "");
    }

    return values;
};

const syncAssistant = () => syncIndex(prisma, { describe, embed });

// The assistant's index is updated once the page has been sent: saving does not wait for the models.
const syncAssistantLater = () => after(() => syncAssistant().catch(error => /* eslint-disable-line no-console */ console.error("Assistant index not updated:", error)));

// The home page's cached list is expired at once (the next visit already sees the change), and the pages the router kept are refreshed.
const refresh = () => {
    updateTag(PROJECTS_TAG);
    revalidatePath(ROUTES.HOME, "layout");
    syncAssistantLater();
};

export const saveProject = async (_previous: IProjectFormState, formData: FormData): Promise<IProjectFormState> => {
    await requireAdmin();

    const values = readValues(formData);
    const id = text(formData, "id");

    const parsed = projectFormSchema.safeParse({
        description: { en: text(formData, "description_en"), fr: text(formData, "description_fr") },
        details: text(formData, "details"),
        livePreviewLink: text(formData, "livePreviewLink"),
        sourceCodeLink: text(formData, "sourceCodeLink"),
        technologies: formData.getAll("technologies").map(technology => String(technology).toLowerCase()),
        title: { en: text(formData, "title_en"), fr: text(formData, "title_fr") },
    });
    if (!parsed.success) return { error: parsed.error.issues.map(issue => issue.message).join(" "), values };

    const { description, details, livePreviewLink, sourceCodeLink, technologies, title } = parsed.data;
    const allowed = new Set(TECHNOLOGIES.map(technology => technology.key));
    const data = {
        description,
        details,
        livePreviewLink: livePreviewLink || null,
        sourceCodeLink: sourceCodeLink || null,
        technologies: technologies.filter(technology => allowed.has(technology)),
        title,
        visible: formData.get("visible") === "on",
    };

    const existing = id ? await prisma.project.findUnique({ where: { id }}) : null;
    if (id && !existing) return { error: "Ce projet n'existe plus.", values };

    let image = existing?.image ?? null;
    const upload = formData.get("image");
    const removeImage = formData.get("removeImage") === "on";

    if (upload instanceof File && upload.size > 0) {
        try {
            image = await saveUpload(upload);
        } catch (error) {
            return { error: error instanceof Error ? error.message : "L'image n'a pas pu être enregistrée.", values };
        }
    } else if (removeImage) {
        image = null;
    }

    if (existing) {
        await prisma.project.update({ data: { ...data, image }, where: { id: existing.id }});
        // The old picture goes once the row no longer points to it.
        if (image !== existing.image) await deleteUpload(existing.image);
    } else {
        const last = await prisma.project.aggregate({ _max: { position: true }});
        await prisma.project.create({ data: { ...data, image, position: (last._max.position ?? -1) + 1 }});
    }

    refresh();
    return {};
};

export const deleteProject = async (id: string) => {
    await requireAdmin();

    const project = await prisma.project.findUnique({ where: { id }});
    if (!project) return;

    await prisma.project.delete({ where: { id }});
    await deleteUpload(project.image);
    refresh();
};

export const toggleProjectVisibility = async (id: string) => {
    await requireAdmin();

    const project = await prisma.project.findUnique({ where: { id }});
    if (!project) return;

    await prisma.project.update({ data: { visible: !project.visible }, where: { id }});
    refresh();
};

// The whole list in its new order, as dropped in the admin.
export const reorderProjects = async (ids: string[]) => {
    await requireAdmin();

    const projects = await prisma.project.findMany({ select: { id: true }});
    const known = new Set(projects.map(project => project.id));
    // A list that is not exactly the projects (one was added or deleted meanwhile) is left alone.
    if (ids.length !== known.size || new Set(ids).size !== ids.length || !ids.every(id => known.has(id))) {
        revalidatePath(ROUTES.ADMIN);
        return;
    }

    await prisma.$transaction(ids.map((id, position) => prisma.project.update({ data: { position }, where: { id }})));
    refresh();
};

export interface INoteFormState {
    error?: string;
    values?: { content: string; title: string };
}

export const saveNote = async (_previous: INoteFormState, formData: FormData): Promise<INoteFormState> => {
    await requireAdmin();

    const id = text(formData, "id");
    const values = { content: text(formData, "content"), title: text(formData, "title") };
    // A browser sends the lines of a text area with \r\n: the passages are cut on \n.
    const parsed = noteFormSchema.safeParse({ ...values, content: values.content.replaceAll("\r\n", "\n") });
    if (!parsed.success) return { error: parsed.error.issues.map(issue => issue.message).join(" "), values };

    if (id) await prisma.note.updateMany({ data: parsed.data, where: { id }});
    else await prisma.note.create({ data: parsed.data });

    revalidatePath(ROUTES.ADMIN_NOTES);
    syncAssistantLater();
    return {};
};

export const deleteNote = async (id: string) => {
    await requireAdmin();

    await prisma.note.deleteMany({ where: { id }});
    revalidatePath(ROUTES.ADMIN_NOTES);
    syncAssistantLater();
};

// By hand, to read the READMEs again: this one waits, so that a failure shows on the page.
export const reindexAssistant = async () => {
    await requireAdmin();

    try {
        const { added, removed, unchanged } = await syncAssistant();
        revalidatePath(ROUTES.ADMIN_NOTES);
        return { message: `${ added } passages ajoutés, ${ removed } retirés, ${ unchanged } inchangés.`, ok: true };
    } catch (error) {
        // eslint-disable-next-line no-console
        console.error("Assistant index not updated:", error);
        return { message: `Échec : ${ error instanceof Error ? error.message : "erreur inconnue" }`, ok: false };
    }
};
