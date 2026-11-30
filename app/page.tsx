import { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { ContactSection } from "@/app/(home)/Contact";
import { HeroSection } from "@/app/(home)/Hero";
import { ProjectsSection } from "@/app/(home)/Projects";
import { SkillsSection } from "@/app/(home)/Skills";
import { getHomeProjects } from "@/lib/projects";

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
    const projects = await getHomeProjects();

    return (
        <div className="space-y-14 lg:space-y-20 py-7 lg:py-10">
            <HeroSection />
            <ProjectsSection projects={ projects } />
            <SkillsSection />
            <ContactSection />
        </div>
    );
};


export default HomePage;
