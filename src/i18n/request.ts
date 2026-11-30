import { getRequestConfig } from "next-intl/server";
import { cookies, headers } from "next/headers";

import { DEFAULT_LOCALE, LOCALE_COOKIE, LOCALES } from "@/i18n/config";

// The languages a browser asks for, best first ("fr-FR,fr;q=0.9,en;q=0.8" gives fr, fr, en): their main part, by weight.
const acceptedLanguages = (header: string) =>
    header.split(",")
        .map(part => {
            const [ tag = "", ...params ] = part.trim().split(";");
            const weight = params.map(param => param.trim()).find(param => param.startsWith("q="));
            return { language: tag.split("-")[0]?.toLowerCase() ?? "", weight: weight ? Number(weight.slice("q=".length)) : 1 };
        })
        .filter(({ language, weight }) => language !== "" && weight > 0)
        .sort((a, b) => b.weight - a.weight)
        .map(({ language }) => language);

// No language in the address: the one the visitor picked (cookie), else the first of the browser's that the site speaks, else the default.
export const pickLocale = (cookie: string | undefined, acceptLanguage: null | string) => {
    if (cookie && LOCALES.includes(cookie)) return cookie;

    return acceptedLanguages(acceptLanguage ?? "").find(language => LOCALES.includes(language)) ?? DEFAULT_LOCALE;
};

export default getRequestConfig(async () => {
    const [ cookieStore, headerStore ] = await Promise.all([ cookies(), headers() ]);
    const locale = pickLocale(cookieStore.get(LOCALE_COOKIE.name)?.value, headerStore.get("accept-language"));

    return {
        locale,
        messages: (await import(`../messages/${ locale }.json`)).default,
    };
});
