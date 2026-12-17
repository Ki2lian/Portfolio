// Serializes structured data for an inline <script type="application/ld+json">. JSON.stringify leaves "<" as is, so a value
// containing "</script>" would close the tag early and let the rest of it be read as markup: "<" is written as its unicode escape,
// which JSON parsers read back as the same character.
export const serializeJsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
