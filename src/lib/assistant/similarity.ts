// How close two embeddings are in meaning: the cosine of the angle between them. 1 means the same direction, 0 means unrelated.
// Only the direction counts, not the length, so a long text and a short one can still be close.
export const cosineSimilarity = (a: number[], b: number[]) => {
    if (a.length !== b.length) throw new Error(`Vectors of different size: ${ a.length } and ${ b.length }.`);

    let dot = 0;
    let squaredA = 0;
    let squaredB = 0;
    for (const [ index, value ] of a.entries()) {
        dot += value * b[index];
        squaredA += value * value;
        squaredB += b[index] * b[index];
    }

    const lengths = Math.sqrt(squaredA) * Math.sqrt(squaredB);
    return lengths === 0 ? 0 : dot / lengths;
};

// A vector as the database keeps it: 4 bytes a number (about 4 KB a passage), and back.
export const toBytes = (vector: number[]) => new Uint8Array(new Float32Array(vector).buffer);

export const fromBytes = (bytes: Uint8Array) => [ ...new Float32Array(new Uint8Array(bytes).buffer) ];
