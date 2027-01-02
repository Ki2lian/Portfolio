"use client";

import { usePathname } from "next/navigation";

import { Header } from "@/components/layout/Header";
import { ROUTES } from "@/routes";

// The public header and its narrow column are for the site: the admin has a layout of its own.
export const SiteFrame = ({ children }: { children: React.ReactNode }) => {
    if (usePathname().startsWith(ROUTES.ADMIN)) return children;

    return (
        <>
            <Header />
            <div className="relative m-auto px-4 pt-20 max-w-4xl min-h-full">
                {children}
            </div>
        </>
    );
};
