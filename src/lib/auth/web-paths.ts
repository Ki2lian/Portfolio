import type { BetterAuthPlugin } from "better-auth";

import { API_ROUTES } from "@/routes";

const NOT_FOUND = 404;

const isWebPath = (path: string) => API_ROUTES.AUTH.WEB_PATHS.some(allowed => allowed.endsWith("/") ? path.startsWith(allowed) : path === allowed);

// Closes every better-auth endpoint the admin does not use (updating the profile, changing the email, listing sessions...):
// the account is GitHub's and the site has no other way in.
export const webPathsOnly = (): BetterAuthPlugin => ({
    id: "web-paths-only",
    onRequest: async request => {
        const path = new URL(request.url).pathname.slice(API_ROUTES.AUTH.BASE.length).replace(/\/$/u, "");
        if (!isWebPath(path)) return { response: new Response(null, { status: NOT_FOUND }) };
    },
});
