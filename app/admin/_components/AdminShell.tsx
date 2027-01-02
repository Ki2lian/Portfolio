"use client";

import { usePathname } from "next/navigation";

import { AdminSidebar, SECTIONS } from "@/app/admin/_components/AdminSidebar";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Toaster } from "@/components/ui/sonner";

export const AdminShell = ({ children, defaultOpen, userName }: { children: React.ReactNode; defaultOpen: boolean; userName: string }) => {
    const pathname = usePathname();

    return (
        <SidebarProvider defaultOpen={ defaultOpen }>
            <AdminSidebar userName={ userName } />
            <SidebarInset>
                <header className="flex items-center gap-3 px-4 border-b min-h-14">
                    <SidebarTrigger />
                    <p className="font-semibold text-sm">{SECTIONS.find(section => section.href === pathname)?.label ?? "Administration"}</p>
                </header>
                <div className="space-y-6 mx-auto p-4 md:p-8 w-full max-w-4xl">{children}</div>
            </SidebarInset>
            <Toaster position="bottom-right" richColors />
        </SidebarProvider>
    );
};
