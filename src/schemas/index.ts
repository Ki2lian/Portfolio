import { z } from "zod";

const localizedStringSchema = z.record(z.string(), z.string());

// A link is shown as an href: only web addresses (a javascript: or data: link in the database would run on a click).
const webLinkSchema = z.union([ z.literal(""), z.url({ protocol: /^https?$/u }) ]).optional();

export const projectSchema = z.object({
    description: localizedStringSchema,
    image: z.string().optional(),
    livePreviewLink: webLinkSchema,
    sourceCodeLink: webLinkSchema,
    technologies: z.array(z.string()).optional(),
    title: localizedStringSchema,
});

export interface IProjectItemProps extends React.HTMLProps<HTMLDivElement> {
    // The card is on screen when the page opens (its picture is the largest thing the visitor waits for): load it at once, first.
    eager?: boolean;
    project: TProjectWithImageValid;
}

export type TProject = z.infer<typeof projectSchema>;

export type TProjectWithImageValid = TProject & { isImageValid: boolean };
