import type { MetadataRoute } from "next";

import { EXTERNAL_LINKS } from "@/routes";

// One page (the languages share its address).
const sitemap = (): MetadataRoute.Sitemap => [ { priority: 1, url: EXTERNAL_LINKS.WEBSITE_BASE } ];

export default sitemap;
