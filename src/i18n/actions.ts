"use server";

import { cookies } from "next/headers";
import { z } from "zod";

import { LOCALE_COOKIE } from "@/i18n/config";
import { getLocales } from "@/lib/utils";

const localeSchema = z.enum(getLocales());

// The language picked in the menu: next-intl's cookie, from which the pages speak it from the next render. The value is
// checked here, a Server Action being an endpoint anyone can call.
export const setLocaleAction = async (input: unknown) => {
    const parsed = localeSchema.safeParse(input);
    if (!parsed.success) return false;

    (await cookies()).set(LOCALE_COOKIE.name, parsed.data, { maxAge: LOCALE_COOKIE.maxAge, path: "/", sameSite: "lax" });

    return true;
};
