import type { IDocument } from "./indexer.ts";

// What the assistant may read: the projects shown on the site, the README of their public repositories and the notes written
// for it in the admin. GitHub is asked without a token, so it cannot hand out a private repository.

const GITHUB_REPOSITORY = /^https:\/\/github\.com\/([\w.-]+)\/([\w.-]+?)(?:\.git)?\/?$/u;

// Not shown on the site, but the assistant may repeat any of it to a visitor.
export interface INoteRow {
    content: string;
    id: string;
    title: string;
}

export interface IProjectRow {
    description: unknown;
    // Written for the assistant only: not shown on the site.
    details: string;
    id: string;
    livePreviewLink: null | string;
    sourceCodeLink: null | string;
    technologies: unknown;
    title: unknown;
}

type TFetch = (url: string, init: RequestInit) => Promise<Response>;

// The texts of the database are keyed by locale. French is indexed; the embedding model matches questions in other languages.
const french = (value: unknown) => (value as null | Record<string, string>)?.fr ?? "";

const getReadme = async (repository: string, request: TFetch) => {
    const response = await request(`https://api.github.com/repos/${ repository }/readme`, {
        headers: { Accept: "application/vnd.github.raw", "User-Agent": "portfolio-assistant" },
        signal: AbortSignal.timeout(15_000),
    });
    // No README, or a repository that is not public.
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`GitHub answered ${ response.status } for the README of ${ repository }.`);

    return response.text();
};

export const getDocuments = async (projects: IProjectRow[], request: TFetch = fetch, notes: INoteRow[] = []) => {
    const documents: IDocument[] = [];

    for (const project of projects) {
        const title = french(project.title);
        const technologies = Array.isArray(project.technologies) ? project.technologies.join(", ") : "";
        documents.push({
            source: `project:${ project.id }`,
            text: [ french(project.description), technologies && `Technologies : ${ technologies }.`, project.details.trim() ].filter(Boolean).join("\n\n"),
            title,
            url: project.livePreviewLink ?? project.sourceCodeLink ?? undefined,
        });

        const [ , owner, name ] = GITHUB_REPOSITORY.exec(project.sourceCodeLink ?? "") ?? [];
        const readme = owner ? await getReadme(`${ owner }/${ name }`, request) : null;
        if (readme) {
            documents.push({
                source: `readme:${ owner }/${ name }`,
                text: readme,
                title: `${ title } (README)`,
                url: project.sourceCodeLink ?? undefined,
            });
        }
    }

    for (const { content, id, title } of notes) documents.push({ source: `note:${ id }`, text: content, title });

    return documents;
};
