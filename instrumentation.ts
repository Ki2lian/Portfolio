// Runs once when the server starts. The Node.js-only work lives in its own file so that the edge bundle never sees it.
export const register = async () => {
    if (process.env.NEXT_RUNTIME === "nodejs") {
        const { runMigrations } = await import("./instrumentation-node");
        runMigrations();
    }
};
