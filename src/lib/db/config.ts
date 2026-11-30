export const DEFAULT_DATABASE_URL = "file:./data/portfolio.db";

export const getDatabaseUrl = () => process.env.DATABASE_URL || DEFAULT_DATABASE_URL;
