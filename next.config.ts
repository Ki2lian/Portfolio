import type { NextConfig } from "next";

import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
    // The admin sends a picture (5 MB at most, see lib/uploads) with the form: Server Actions refuse more than 1 MB by default.
    experimental: { serverActions: { bodySizeLimit: "6mb" }},
    // Clickjacking and feature hardening for every response (the site is never framed and uses none of these features). The
    // content security policy of the pages is set by proxy.ts, as it carries a nonce for each request.
    headers: async () => [
        {
            headers: [
                { key: "X-Frame-Options", value: "DENY" },
                { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
            ],
            source: "/:path*",
        },
    ],
    // Self-contained server (only the files it needs) so the Docker image stays small.
    output: "standalone",
    poweredByHeader: false,
    // The addresses had a language prefix (/fr/..., /en/...): old links and search results keep working. Two rules: with
    // `:path*` alone, /fr gave an empty destination, and a redirect to nothing is a redirect to itself (an endless loop).
    redirects: async () => [
        { destination: "/", permanent: true, source: "/:locale(fr|en)" },
        { destination: "/:path+", permanent: true, source: "/:locale(fr|en)/:path+" },
    ],
    // Loaded from node_modules at runtime instead of bundled: the SQLite driver is a native module that finds its binary
    // next to its own files.
    serverExternalPackages: [ "better-sqlite3", "@prisma/adapter-better-sqlite3" ],
};

export default withNextIntl(nextConfig);
