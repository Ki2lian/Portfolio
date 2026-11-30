import type { NextConfig } from "next";

import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
    // Self-contained server (only the files it needs) so the Docker image stays small.
    output: "standalone",
    poweredByHeader: false,
    // Loaded from node_modules at runtime instead of bundled: the SQLite driver is a native module that finds its binary
    // next to its own files.
    serverExternalPackages: [ "better-sqlite3", "@prisma/adapter-better-sqlite3" ],
};

export default withNextIntl(nextConfig);
