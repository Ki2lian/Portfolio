import type { MetadataRoute } from "next";

import { EXTERNAL_LINKS, ROUTES } from "@/routes";

const robots = (): MetadataRoute.Robots => ({
    rules: { allow: ROUTES.HOME, disallow: [ ROUTES.ADMIN, "/api/" ], userAgent: "*" },
    sitemap: `${ EXTERNAL_LINKS.WEBSITE_BASE }/sitemap.xml`,
});

export default robots;
