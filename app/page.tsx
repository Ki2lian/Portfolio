import { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";

import { ContactSection } from "@/app/(home)/Contact";
import { HeroSection } from "@/app/(home)/Hero";
import { ProjectsSection } from "@/app/(home)/Projects";
import { SkillsSection } from "@/app/(home)/Skills";
import { AssistantChat } from "@/components/assistant/AssistantChat";
import { isConfigured } from "@/lib/assistant/cloudflare";
import { serializeJsonLd } from "@/lib/json-ld";
import { getHomeProjects } from "@/lib/projects";
import { EXTERNAL_LINKS } from "@/routes";

// The page is rendered for each request (the content security policy carries a nonce of its own, see proxy.ts); the projects it
// shows are cached until the admin changes one.
export const dynamic = "force-dynamic";

export const generateMetadata = async (): Promise<Metadata> => {
    const t = await getTranslations("home.metadata");

    return {
        description: t("description"),
        openGraph: {
            description: t("description"),
            title: t("title"),
        },
        title: t("title"),
        twitter: {
            description: t("description"),
            title: t("title"),
        },
    };
};

const HomePage = async () => {
    const [ projects, locale, t, tHero ] = await Promise.all([
        getHomeProjects(),
        getLocale(),
        getTranslations("home.metadata"),
        getTranslations("home.hero"),
    ]);

    // Inline JSON-LD is data, not a script that runs: the content security policy (src/lib/csp.ts) does not apply to it, so it needs
    // no nonce.
    const structuredData = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@id": `${ EXTERNAL_LINKS.WEBSITE_BASE }/#person`,
                "@type": "Person",
                alternateName: "Ki2lian",
                jobTitle: tHero("job"),
                name: "Killian",
                sameAs: [ EXTERNAL_LINKS.GITHUB, EXTERNAL_LINKS.X ],
                url: EXTERNAL_LINKS.WEBSITE_BASE,
            },
            {
                "@id": `${ EXTERNAL_LINKS.WEBSITE_BASE }/#website`,
                "@type": "WebSite",
                description: t("description"),
                inLanguage: locale,
                name: t("title"),
                publisher: { "@id": `${ EXTERNAL_LINKS.WEBSITE_BASE }/#person` },
                url: EXTERNAL_LINKS.WEBSITE_BASE,
            },
        ],
    };

    return (
        <div className="space-y-14 lg:space-y-20 py-7 lg:py-10">
            <script dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }} type="application/ld+json" />
            <HeroSection />
            <ProjectsSection projects={ projects } />
            <SkillsSection />
            <ContactSection />
            {isConfigured() && <AssistantChat />}
        </div>
    );
};


export default HomePage;
