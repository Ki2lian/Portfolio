import "./globals.css";

import { Metadata, Viewport } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import { headers } from "next/headers";

import Providers from "@/app/Providers";
import { Header } from "@/components/layout/Header";
import { TailwindIndicator } from "@/components/utils/TailwindIndicator";
import { ASSETS, EXTERNAL_LINKS } from "@/routes";

export const metadata: Metadata = {
    alternates: {
        canonical: "/",
    },
    applicationName: "Portfolio de Ki2lian",
    authors: [ { name: "Ki2lian", url: EXTERNAL_LINKS.GITHUB } ],
    creator: "Ki2lian",
    description:
        "Développeur web full-stack avec une passion pour la concrétisation des idées. Contribue activement à la réalisation de sites web en apportant un mélange de compétences et de connaissances. Curieux de nature, travailleur acharné et épistémophile dans le domaine du développement web.",
    keywords:
        "portfolio, Ki2lian, projets, developeur, web, developer",
    metadataBase: new URL(EXTERNAL_LINKS.WEBSITE_BASE),
    openGraph: {
        description:
            "Développeur web full-stack avec une passion pour la concrétisation des idées. Contribue activement à la réalisation de sites web en apportant un mélange de compétences et de connaissances. Curieux de nature, travailleur acharné et épistémophile dans le domaine du développement web.",
        images: "/assets/images/logo.png",
        locale: "fr_FR",
        siteName: "Portfolio de Ki2lian",
        title: "Portfolio de Ki2lian",
        type: "website",
    },
    robots: "index, follow",
    twitter: {
        card: "summary_large_image",
        creator: "@ki2lianm",
        description:
            "Développeur web full-stack avec une passion pour la concrétisation des idées. Contribue activement à la réalisation de sites web en apportant un mélange de compétences et de connaissances. Curieux de nature, travailleur acharné et épistémophile dans le domaine du développement web.",
        images: "/assets/images/logo.png",
        title: "Portfolio de Ki2lian",
    },
};

export const viewport: Viewport = {
    initialScale: 1,
    minimumScale: 1,
    width: "device-width",
};

const RootLayout = async ({ children }: { children: React.ReactNode }) => {
    // The language is the visitor's (cookie, else the browser's: see i18n/request.ts), not part of the address.
    const [ locale, messages, requestHeaders ] = await Promise.all([ getLocale(), getMessages(), headers() ]);
    const nonce = requestHeaders.get("x-nonce") ?? undefined;

    return (
        <html className="h-full antialiased" data-scroll-behavior="smooth" lang={ locale } suppressHydrationWarning>
            <head>
                <link href={ ASSETS.MANIFEST } rel="manifest" />
                <link href={ ASSETS.FAVICON } rel="icon" />
                <link href={ ASSETS.ICON_SVG } rel="icon" type="image/svg+xml" />
                <link href={ ASSETS.ICON_256 } rel="icon" sizes="256x256" type="image/png" />
                <link href={ ASSETS.APPLE_ICON } rel="apple-touch-icon" />
                <link href={ ASSETS.ICON_192 } rel="icon" sizes="192x192" type="image/png" />
                <link href={ ASSETS.ICON_512 } rel="icon" sizes="512x512" type="image/png" />
                <meta content="#0d1521" name="theme-color" />
                <meta content="yes" name="mobile-web-app-capable" />
                <meta content="default" name="apple-mobile-web-app-status-bar-style" />
                <meta content="KP" name="apple-mobile-web-app-title" />
            </head>
            <body className="overflow-x-hidden">
                <NextIntlClientProvider messages={ messages }>
                    <Providers nonce={ nonce }>
                        <Header />
                        <div className="relative m-auto px-4 pt-20 max-w-4xl min-h-full">
                            {children}
                        </div>
                        <TailwindIndicator />
                    </Providers>
                </NextIntlClientProvider>
            </body>
        </html>
    );
};

export default RootLayout;
