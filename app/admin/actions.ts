"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";

import { TECHNOLOGIES } from "@/app/(home)/(projects)/TechnologyIcon";
import { requireAdmin } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { PROJECTS_TAG } from "@/lib/projects";
import { deleteUpload, saveUpload } from "@/lib/uploads";
import { ROUTES } from "@/routes";
import { projectFormSchema } from "@/schemas/admin";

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

// The home page's cached list is expired at once (the next visit already sees the change), and the pages the router kept are refreshed.
const refresh = () => {
    updateTag(PROJECTS_TAG);
    revalidatePath(ROUTES.HOME, "layout");
};

export const saveProject = async (_previous: IProjectFormState, formData: FormData): Promise<IProjectFormState> => {
    await requireAdmin();

    const values = readValues(formData);
    const id = text(formData, "id");

    const parsed = projectFormSchema.safeParse({
        description: { en: text(formData, "description_en"), fr: text(formData, "description_fr") },
        livePreviewLink: text(formData, "livePreviewLink"),
        sourceCodeLink: text(formData, "sourceCodeLink"),
        technologies: formData.getAll("technologies").map(technology => String(technology).toLowerCase()),
        title: { en: text(formData, "title_en"), fr: text(formData, "title_fr") },
    });
    if (!parsed.success) return { error: parsed.error.issues.map(issue => issue.message).join(" "), values };

    const { description, livePreviewLink, sourceCodeLink, technologies, title } = parsed.data;
    const allowed = new Set(TECHNOLOGIES.map(technology => technology.key));
    const data = {
        description,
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
    redirect(ROUTES.ADMIN);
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

// Swaps a project's place with its neighbour's.
export const moveProject = async (id: string, direction: "down" | "up") => {
    await requireAdmin();

    const projects = await prisma.project.findMany({ orderBy: { position: "asc" }, select: { id: true }});
    const index = projects.findIndex(project => project.id === id);
    const target = direction === "up" ? index - 1 : index + 1;
    if (index === -1 || target < 0 || target >= projects.length) return;

    // Positions are rewritten from 0, which also closes any gap left by a deletion.
    const ordered = projects.map(project => project.id);
    [ ordered[index], ordered[target] ] = [ ordered[target], ordered[index] ];
    await prisma.$transaction(ordered.map((projectId, position) => prisma.project.update({ data: { position }, where: { id: projectId }})));
    refresh();
};
