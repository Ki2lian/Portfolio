"use client";

import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { LuChevronsUpDown, LuLogOut, LuSunMoon } from "react-icons/lu";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@/components/ui/sidebar";
import { authClient } from "@/lib/auth/client";
import { getAppearanceOptions } from "@/lib/utils";

// The account menu at the bottom of the sidebar: theme and sign out.
export const UserMenu = ({ name }: { name: string }) => {
    const router = useRouter();
    const t = useTranslations("theme");
    const { setTheme, theme } = useTheme();
    const { isMobile } = useSidebar();
    const [ pending, startTransition ] = useTransition();
    // The GitHub picture is on another host, which the content security policy does not allow: initials instead.
    const avatar = (
        <Avatar>
            <AvatarFallback className="bg-primary/20 text-xs">{name.slice(0, 2).toUpperCase()}</AvatarFallback>
        </Avatar>
    );

    const signOut = () => startTransition(async () => {
        await authClient.signOut();
        router.refresh();
    });

    return (
        <SidebarMenu>
            <SidebarMenuItem>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <SidebarMenuButton aria-label="Menu du compte" size="lg">
                            {avatar}
                            <span className="flex-1 truncate">{name}</span>
                            <LuChevronsUpDown />
                        </SidebarMenuButton>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56" side={ isMobile ? "top" : "right" }>
                        <DropdownMenuLabel className="flex items-center gap-2">
                            {avatar}
                            <span className="truncate">{name}</span>
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuSub>
                            <DropdownMenuSubTrigger className="gap-2">
                                <LuSunMoon className="size-4" />
                                {t("appearance")}
                            </DropdownMenuSubTrigger>
                            <DropdownMenuSubContent>
                                <DropdownMenuRadioGroup onValueChange={ setTheme } value={ theme }>
                                    {getAppearanceOptions(t).map(option => (
                                        <DropdownMenuRadioItem key={ option.value } value={ option.value }>{option.label}</DropdownMenuRadioItem>
                                    ))}
                                </DropdownMenuRadioGroup>
                            </DropdownMenuSubContent>
                        </DropdownMenuSub>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem disabled={ pending } onSelect={ signOut }>
                            <LuLogOut />
                            Se déconnecter
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </SidebarMenuItem>
        </SidebarMenu>
    );
};
