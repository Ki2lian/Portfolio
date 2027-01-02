"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LuBot, LuExternalLink, LuFolderKanban, LuShieldCheck } from "react-icons/lu";

import { UserMenu } from "@/app/admin/_components/UserMenu";
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarRail,
    useSidebar,
} from "@/components/ui/sidebar";
import { ROUTES } from "@/routes";

export const SECTIONS = [
    { href: ROUTES.ADMIN, icon: LuFolderKanban, label: "Projets" },
    { href: ROUTES.ADMIN_NOTES, icon: LuBot, label: "Assistant" },
];

// Folds down to its icons on a wide screen, opens over the page on a phone.
export const AdminSidebar = ({ userName }: { userName: string }) => {
    const pathname = usePathname();
    const { setOpenMobile } = useSidebar();

    return (
        <Sidebar collapsible="icon">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton asChild size="lg" tooltip="Administration">
                            <Link href={ ROUTES.ADMIN }>
                                <span className="place-items-center grid bg-primary rounded-md size-8 text-primary-foreground shrink-0">
                                    <LuShieldCheck className="size-4" />
                                </span>
                                <span className="font-semibold">Administration</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>
            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupLabel>Contenu</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {SECTIONS.map(({ href, icon: Icon, label }) => (
                                <SidebarMenuItem key={ href }>
                                    <SidebarMenuButton asChild isActive={ pathname === href } tooltip={ label }>
                                        <Link aria-current={ pathname === href ? "page" : undefined } href={ href } onClick={ () => setOpenMobile(false) }>
                                            <Icon />
                                            <span>{label}</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
                <SidebarGroup className="mt-auto">
                    <SidebarGroupContent>
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <SidebarMenuButton asChild tooltip="Voir le site">
                                    <Link href={ ROUTES.HOME } target="_blank">
                                        <LuExternalLink />
                                        <span>Voir le site</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>
            <SidebarFooter>
                <UserMenu name={ userName } />
            </SidebarFooter>
            <SidebarRail />
        </Sidebar>
    );
};
