import { unstable_cache } from "next/cache";

import type { Project } from "@/generated/prisma/client";

import { prisma } from "@/lib/db";
import { isLocalImageValid } from "@/lib/image";
import { projectSchema, TProject, TProjectWithImageValid } from "@/schemas";

// What the admin expires when it changes a project (see revalidate in admin/actions).
export const PROJECTS_TAG = "projects";

// The home page's projects, in order. Hidden ones are left out.
export const getVisibleProjects = () => prisma.project.findMany({ orderBy: { position: "asc" }, where: { visible: true }});

export const getAllProjects = () => prisma.project.findMany({ orderBy: { position: "asc" }});

export const getProjectById = (id: string) => prisma.project.findUnique({ where: { id }});

// A row as the schema of the public pages reads it (a column that is null is an absent field there).
export const toProjectData = (project: Project) => ({
    description: project.description,
    image: project.image ?? undefined,
    livePreviewLink: project.livePreviewLink ?? undefined,
    sourceCodeLink: project.sourceCodeLink ?? undefined,
    technologies: project.technologies,
    title: project.title,
});

// The projects of the home page, checked (a row that does not fit the schema is left out) and with the state of their picture.
const validateProjects = async (projects: unknown[]): Promise<TProjectWithImageValid[]> => {
    const valid = projects.flatMap(project => {
        const parsed = projectSchema.safeParse(project);
        return parsed.success ? [ parsed.data ] : [];
    });

    return Promise.all(valid.map(async (project: TProject) => ({ ...project, isImageValid: project.image ? await isLocalImageValid(project.image) : false })));
};

// Kept until the admin changes something (its tag is expired then), and at most an hour: the page does not query the database or
// look for the pictures at each visit.
export const getHomeProjects = unstable_cache(
    async () => validateProjects((await getVisibleProjects()).map(toProjectData)),
    [ "home-projects" ],
    { revalidate: 60 * 60, tags: [ PROJECTS_TAG ] },
);
