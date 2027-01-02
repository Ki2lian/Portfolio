import type { Metadata } from "next";

import { cookies } from "next/headers";

import { AdminShell } from "@/app/admin/_components/AdminShell";
import { SignInCard } from "@/app/admin/_components/SignInCard";
import { getSession } from "@/lib/auth/session";

export const metadata: Metadata = {
    robots: { follow: false, index: false },
    title: "Admin",
};

const AdminLayout = async ({ children }: { children: React.ReactNode }) => {
    const session = await getSession();

    if (!session) return <SignInCard />;

    // Written by the sidebar when it is folded or unfolded.
    const defaultOpen = (await cookies()).get("sidebar_state")?.value !== "false";

    return <AdminShell defaultOpen={ defaultOpen } userName={ session.user.name }>{children}</AdminShell>;
};

export default AdminLayout;
