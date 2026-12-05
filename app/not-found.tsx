import { getTranslations } from "next-intl/server";
import dynamic from "next/dynamic";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { ROUTES } from "@/routes";

// Loaded with the 404 page only: its fonts (see (not-found)/fonts.ts) are not part of the other pages.
const Text404 = dynamic(() => import("@/app/(not-found)/Text404").then(module => module.Text404));

const NotFound = async () => {
    const t = await getTranslations("error.404");

    return (
        <div className="flex flex-col justify-between items-center h-[calc(100vh-84px)]">
            <div></div>
            <Text404 />
            <Button asChild className="text-lg md:text-xl lg:text-2xl" size="xl" variant="ghost">
                <Link href={ ROUTES.HOME }>{ t("button") }</Link>
            </Button>
        </div>
    );
};

export default NotFound;
