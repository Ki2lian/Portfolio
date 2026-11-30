import type { Project } from "@/generated/prisma/client";

import { prisma } from "@/lib/db";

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
