import { notFound } from "next/navigation";

import { ProjectForm } from "@/app/admin/_components/ProjectForm";
import { requireAdminPage } from "@/lib/auth/session";
import { getProjectById } from "@/lib/projects";
import { projectSchema } from "@/schemas";

interface IEditProjectPageProps {
    params: Promise<{ id: string }>;
}

const EditProjectPage = async ({ params }: IEditProjectPageProps) => {
    await requireAdminPage();
    const { id } = await params;
    const project = await getProjectById(id);
    if (!project) notFound();

    const title = projectSchema.shape.title.safeParse(project.title).data ?? {};
    const description = projectSchema.shape.description.safeParse(project.description).data ?? {};
    const technologies = projectSchema.shape.technologies.safeParse(project.technologies).data ?? [];

    return (
        <section className="space-y-5">
            <h1 className="font-semibold text-xl">Modifier « {title.fr ?? title.en} »</h1>
            <ProjectForm
                defaults={{
                    description_en: description.en ?? "",
                    description_fr: description.fr ?? "",
                    id: project.id,
                    image: project.image ?? "",
                    livePreviewLink: project.livePreviewLink ?? "",
                    sourceCodeLink: project.sourceCodeLink ?? "",
                    technologies: technologies ?? [],
                    title_en: title.en ?? "",
                    title_fr: title.fr ?? "",
                    visible: project.visible,
                }}
            />
        </section>
    );
};

export default EditProjectPage;
