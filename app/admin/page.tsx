import Image from "next/image";
import Link from "next/link";

import { ProjectRowActions } from "@/app/admin/_components/ProjectRowActions";
import { buttonVariants } from "@/components/ui/button";
import { requireAdminPage } from "@/lib/auth/session";
import { isLocalImageValid } from "@/lib/image";
import { getAllProjects } from "@/lib/projects";
import { ROUTES } from "@/routes";
import { projectSchema } from "@/schemas";

const AdminPage = async () => {
    await requireAdminPage();
    const projects = await getAllProjects();
    const validImages = new Set(await Promise.all(projects.map(async project => (project.image && await isLocalImageValid(project.image) ? project.id : null))));

    return (
        <section className="space-y-5">
            <div className="flex justify-between items-center">
                <h1 className="font-semibold text-xl">Projets ({projects.length})</h1>
                <Link className={ buttonVariants() } href={ ROUTES.ADMIN_NEW_PROJECT }>Nouveau projet</Link>
            </div>
            {projects.length === 0 && <p className="text-muted-foreground">Aucun projet pour le moment.</p>}
            <ul className="space-y-3">
                {projects.map((project, idx) => {
                    const title = projectSchema.shape.title.safeParse(project.title).data?.fr ?? "(sans titre)";
                    const hasImage = validImages.has(project.id);

                    return (
                        <li className="flex items-center gap-4 bg-card shadow-sm p-3 rounded-lg" key={ project.id }>
                            <div className="relative bg-muted rounded w-24 aspect-[2.2/1] overflow-hidden shrink-0">
                                {hasImage && project.image && <Image alt="" className="object-cover" fill sizes="96px" src={ project.image } />}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="font-medium truncate">{title}</p>
                                {!project.visible && <p className="text-muted-foreground text-sm">Masqué sur le site</p>}
                            </div>
                            <ProjectRowActions
                                id={ project.id }
                                isFirst={ idx === 0 }
                                isLast={ idx === projects.length - 1 }
                                title={ title }
                                visible={ project.visible }
                            />
                        </li>
                    );
                })}
            </ul>
        </section>
    );
};

export default AdminPage;
