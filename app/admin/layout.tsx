import type { Metadata } from "next";

import Link from "next/link";

import { SignInCard } from "@/app/admin/_components/SignInCard";
import { SignOutButton } from "@/app/admin/_components/SignOutButton";
import { getSession } from "@/lib/auth/session";
import { ROUTES } from "@/routes";

export const metadata: Metadata = {
    robots: { follow: false, index: false },
    title: "Admin",
};

const AdminLayout = async ({ children }: { children: React.ReactNode }) => {
    const session = await getSession();

    if (!session) return <SignInCard />;

    return (
        <div className="space-y-8 mx-auto py-7 max-w-3xl">
            <div className="flex flex-wrap justify-between items-center gap-4">
                <Link className="font-semibold text-2xl" href={ ROUTES.ADMIN }>Administration</Link>
                <div className="flex items-center gap-3 text-sm">
                    <span className="text-muted-foreground">{session.user.name}</span>
                    <SignOutButton />
                </div>
            </div>
            {children}
        </div>
    );
};

export default AdminLayout;
