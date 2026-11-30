import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { APIError } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";

import { webPathsOnly } from "@/lib/auth/web-paths";
import { prisma } from "@/lib/db";
import { env } from "@/lib/env";
import { API_ROUTES } from "@/routes";

const SESSION_LIFETIME_SECONDS = 60 * 60 * 24 * 7;
const NOT_OWNER_ERROR = "NOT_THE_OWNER";

const refuse = () => APIError.from("FORBIDDEN", { code: NOT_OWNER_ERROR, message: NOT_OWNER_ERROR });

export const isOwner = (githubId: null | string | undefined) => Boolean(githubId) && githubId === env.ADMIN_GITHUB_ID;

export const auth = betterAuth({
    // The admin is one person: a GitHub account is never attached to an existing user that shares its email.
    account: { accountLinking: { enabled: false }},
    advanced: {
        ipAddress: {
            ipAddressHeaders: [ "cf-connecting-ip", "x-real-ip" ],
        },
    },
    basePath: API_ROUTES.AUTH.BASE,
    baseURL: env.BETTER_AUTH_URL,
    database: prismaAdapter(prisma, { provider: "sqlite" }),
    databaseHooks: {
        session: {
            create: {
                // Checked again at each sign-in: should ADMIN_GITHUB_ID change, the previous owner's session is refused.
                before: async session => {
                    const user = await prisma.user.findUnique({ select: { githubId: true }, where: { id: session.userId }});
                    if (!isOwner(user?.githubId)) throw refuse();
                },
            },
        },
        user: {
            create: {
                // Nobody but the owner gets an account: a stranger's GitHub sign-in stops here, before anything is stored.
                before: async user => {
                    if (!isOwner((user as { githubId?: null | string }).githubId)) throw refuse();
                },
            },
        },
    },
    plugins: [
        webPathsOnly(),
        // Last: lets sign-in handlers set cookies from Server Actions.
        nextCookies(),
    ],
    rateLimit: {
        customRules: {
            "/sign-in/social": { max: 10, window: 60 },
        },
        enabled: true,
        max: 60,
        storage: "memory",
        window: 60,
    },
    secret: env.BETTER_AUTH_SECRET,
    session: { expiresIn: SESSION_LIFETIME_SECONDS },
    socialProviders: {
        github: {
            clientId: env.GITHUB_CLIENT_ID,
            clientSecret: env.GITHUB_CLIENT_SECRET,
            // The numeric id is what identifies the owner (see isOwner). Never written from a request (`input: false`).
            mapProfileToUser: profile => ({ githubId: String(profile.id) }),
            overrideUserInfoOnSignIn: true,
        },
    },
    user: {
        additionalFields: {
            githubId: { input: false, required: false, type: "string" },
        },
    },
});
