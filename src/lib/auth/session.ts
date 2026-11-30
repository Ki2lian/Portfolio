import { headers } from "next/headers";
import { cache } from "react";

import { auth, isOwner } from "@/lib/auth";

// The session of the request, only if it is the owner's.
export const getSession = cache(async () => {
    const session = await auth.api.getSession({ headers: await headers() });

    return session && isOwner(session.user.githubId) ? session : null;
});

export class ForbiddenError extends Error {}

// Server Actions are public endpoints: each one checks the session itself instead of relying on the admin layout.
export const requireAdmin = async () => {
    const session = await getSession();
    if (!session) throw new ForbiddenError();

    return session;
};
