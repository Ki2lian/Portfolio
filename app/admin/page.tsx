import { ProjectList } from "@/app/admin/_components/ProjectList";
import { requireAdminPage } from "@/lib/auth/session";
import { isLocalImageValid } from "@/lib/image";
import { getAllProjects } from "@/lib/projects";
import { projectSchema } from "@/schemas";

const AdminPage = async () => {
    await requireAdminPage();
    const projects = await getAllProjects();

    const rows = await Promise.all(projects.map(async project => {
        const title = projectSchema.shape.title.safeParse(project.title).data ?? {};
        const description = projectSchema.shape.description.safeParse(project.description).data ?? {};

        return {
            description_en: description.en ?? "",
            description_fr: description.fr ?? "",
            details: project.details,
            id: project.id,
            // A missing file is shown as no picture.
            image: project.image && await isLocalImageValid(project.image) ? project.image : "",
            livePreviewLink: project.livePreviewLink ?? "",
            sourceCodeLink: project.sourceCodeLink ?? "",
            technologies: projectSchema.shape.technologies.safeParse(project.technologies).data ?? [],
            title_en: title.en ?? "",
            title_fr: title.fr ?? "",
            visible: project.visible,
        };
    }));

    return <ProjectList projects={ rows } />;
};

export default AdminPage;
