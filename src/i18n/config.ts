import { getLocales } from "@/lib/utils";

const SECONDS_PER_YEAR = 365 * 24 * 60 * 60;

export const LOCALES = getLocales();

export const DEFAULT_LOCALE = "fr";

// The language a visitor picked, kept a year: written by the language menu (see setLocaleAction), read for each request (see request.ts).
export const LOCALE_COOKIE = { maxAge: SECONDS_PER_YEAR, name: "NEXT_LOCALE" } as const;
