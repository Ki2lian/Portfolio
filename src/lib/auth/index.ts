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
    // The GitHub tokens are stored encrypted (nothing reads them: the sign-in only needs the profile).
    account: { accountLinking: { enabled: false }, encryptOAuthTokens: true },
    advanced: {
        ipAddress: {
            ipAddressHeaders: [ "cf-connecting-ip", "x-real-ip" ],
        },
    },
    basePath: API_ROUTES.AUTH.BASE,
    baseURL: env.BETTER_AUTH_URL,
    database: prismaAdapter(prisma, { provider: "sqlite" }),
    databaseHooks: {
        account: {
            create: {
                // The GitHub id straight from the provider (not from the mapped profile): the creation of the user and of
                // its account is one transaction, so a stranger's account refused here takes the new user with it.
                before: async account => {
                    if (account.providerId !== "github" || !isOwner(account.accountId)) throw refuse();
                },
            },
        },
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
            // The numeric id is what identifies the owner (see isOwner).
            mapProfileToUser: profile => ({ githubId: String(profile.id) }),
            overrideUserInfoOnSignIn: true,
        },
    },
    user: {
        additionalFields: {
            // Not `input: false`: better-auth then refuses what mapProfileToUser gives it for this field. The profile is the
            // only way to write it: the endpoints that take a user's fields from a request are closed (see webPathsOnly).
            githubId: { required: false, type: "string" },
        },
    },
});
