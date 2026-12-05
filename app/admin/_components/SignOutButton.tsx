"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth/client";

export const SignOutButton = () => {
    const router = useRouter();
    const [ pending, startTransition ] = useTransition();

    const signOut = () => startTransition(async () => {
        await authClient.signOut();
        router.refresh();
    });

    return (
        <Button disabled={ pending } onClick={ signOut } size="sm" variant="outline">Se déconnecter</Button>
    );
};
