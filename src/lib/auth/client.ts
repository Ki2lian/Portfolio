import { createAuthClient } from "better-auth/react";

import { API_ROUTES } from "@/routes";

export const authClient = createAuthClient({
    basePath: API_ROUTES.AUTH.BASE,
});
