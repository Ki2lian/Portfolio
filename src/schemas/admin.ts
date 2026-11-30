import { z } from "zod";

const MAX_TITLE_LENGTH = 100;
const MAX_DESCRIPTION_LENGTH = 1000;

// A link is optional, but when given it must be a web address (no javascript: or data: link on the page).
const optionalLink = z.union([ z.literal(""), z.url({ message: "Un lien doit être une adresse complète (https://...).", protocol: /^https?$/u }) ]);

const localized = (label: string, max: number) => z.object({
    en: z.string().min(1, `${ label } (EN) est requis.`).max(max, `${ label } (EN) est trop long.`),
    fr: z.string().min(1, `${ label } (FR) est requis.`).max(max, `${ label } (FR) est trop long.`),
});

export const projectFormSchema = z.object({
    description: localized("La description", MAX_DESCRIPTION_LENGTH),
    livePreviewLink: optionalLink,
    sourceCodeLink: optionalLink,
    technologies: z.array(z.string()),
    title: localized("Le titre", MAX_TITLE_LENGTH),
});
