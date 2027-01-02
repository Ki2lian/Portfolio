// Cuts a Markdown text into passages that each speak of one thing: one per section, and a section that is too long is cut
// between paragraphs. Each passage starts with the titles above it, so it still says what it is about once on its own.

const NOISE = /<!--[\s\S]*?-->|\[!\[[^\]]*\]\([^)]*\)\]\([^)]*\)|!\[[^\]]*\]\([^)]*\)/gu;

interface ISection {
    lines: string[];
    titles: string[];
}

const readSections = (markdown: string) => {
    const sections: ISection[] = [ { lines: [], titles: [] } ];
    const titles: string[] = [];
    let inCode = false;

    for (const line of markdown.replaceAll(NOISE, "").split(/\r?\n/u)) {
        if (line.startsWith("```")) inCode = !inCode;
        const heading = inCode ? null : (/^(#{1,6})\s+(.*)/u).exec(line);

        if (!heading) {
            sections.at(-1)?.lines.push(line);
            continue;
        }

        // A title of level 2 replaces the previous level 2 and everything under it.
        titles.length = heading[1].length - 1;
        titles.push(heading[2].trim());
        sections.push({ lines: [], titles: titles.filter(Boolean) });
    }

    return sections;
};

const cutText = (text: string, maxLength: number) => {
    const pieces: string[] = [];
    let current = "";

    for (const paragraph of text.split(/\n{2,}/u)) {
        const joined = current ? `${ current }\n\n${ paragraph }` : paragraph;
        if (joined.length <= maxLength) {
            current = joined;
            continue;
        }

        if (current) pieces.push(current);
        let rest = paragraph;
        while (rest.length > maxLength) {
            pieces.push(rest.slice(0, maxLength));
            rest = rest.slice(maxLength);
        }
        current = rest;
    }

    return current ? [ ...pieces, current ] : pieces;
};

export const splitMarkdown = (markdown: string, maxLength: number) => readSections(markdown).flatMap(({ lines, titles }) => {
    const body = lines.join("\n").trim();
    if (!body) return [];

    const header = titles.length ? `${ titles.join(" > ") }\n` : "";
    return cutText(body, maxLength).map(piece => `${ header }${ piece }`);
});
