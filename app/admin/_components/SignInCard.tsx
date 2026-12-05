"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { FaGithub } from "react-icons/fa6";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth/client";
import { ROUTES } from "@/routes";

export const SignInCard = () => {
    const hasError = Boolean(useSearchParams().get("error"));
    const [ pending, setPending ] = useState(false);

    const signIn = async () => {
        setPending(true);
        // The page is left for GitHub; it only comes back here if the request itself failed.
        await authClient.signIn.social({ callbackURL: ROUTES.ADMIN, errorCallbackURL: ROUTES.ADMIN, provider: "github" });
        setPending(false);
    };

    return (
        <div className="space-y-5 mx-auto py-16 max-w-sm text-center">
            <h1 className="font-semibold text-2xl">Administration</h1>
            {hasError && <p className="text-destructive text-sm">Connexion refusée : ce compte GitHub n&apos;est pas autorisé.</p>}
            <Button disabled={ pending } onClick={ signIn } size="lg">
                <FaGithub />
                Se connecter avec GitHub
            </Button>
        </div>
    );
};
