import { cosineSimilarity } from "./similarity.ts";

// The passages closest in meaning to the question, the closest first. Every passage is compared: at the size of a portfolio
// this takes no time, and no vector database is needed.
export const rank = <T extends { embedding: number[] }>(question: number[], chunks: T[], { limit, threshold }: { limit: number; threshold: number }) => chunks
    .map(chunk => ({ chunk, score: cosineSimilarity(question, chunk.embedding) }))
    .filter(found => found.score >= threshold)
    .toSorted((a, b) => b.score - a.score)
    .slice(0, limit);

// Chosen on a dozen questions (30 December 2026): the best passage scored 0.40 to 0.65 for questions the content answers, and
// 0.31 to 0.34 for unrelated ones. A low bar on purpose: it only drops the obviously unrelated, the model judges the rest.
export const SEARCH_OPTIONS = { limit: 8, threshold: 0.35 };
