"use client";

import Link from "next/link";
import { useTransition } from "react";
import { LuArrowDown, LuArrowUp, LuEye, LuEyeOff, LuPencil, LuTrash2 } from "react-icons/lu";

import { deleteProject, moveProject, toggleProjectVisibility } from "@/app/admin/actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/routes";

interface IProjectRowActionsProps {
    id: string;
    isFirst: boolean;
    isLast: boolean;
    title: string;
    visible: boolean;
}

export const ProjectRowActions = ({ id, isFirst, isLast, title, visible }: IProjectRowActionsProps) => {
    const [ pending, startTransition ] = useTransition();

    const run = (action: () => Promise<void>) => startTransition(action);

    const remove = () => {
        if (window.confirm(`Supprimer définitivement « ${ title } » ?`)) run(() => deleteProject(id));
    };

    return (
        <div className="flex items-center gap-1">
            <Button aria-label="Monter" disabled={ pending || isFirst } onClick={ () => run(() => moveProject(id, "up")) } size="icon" variant="ghost">
                <LuArrowUp />
            </Button>
            <Button aria-label="Descendre" disabled={ pending || isLast } onClick={ () => run(() => moveProject(id, "down")) } size="icon" variant="ghost">
                <LuArrowDown />
            </Button>
            <Button
                aria-label={ visible ? "Masquer" : "Afficher" }
                disabled={ pending }
                onClick={ () => run(() => toggleProjectVisibility(id)) }
                size="icon"
                title={ visible ? "Masquer" : "Afficher" }
                variant="ghost"
            >
                {visible ? <LuEye /> : <LuEyeOff />}
            </Button>
            <Link aria-label="Modifier" className={ buttonVariants({ size: "icon", variant: "ghost" }) } href={ ROUTES.ADMIN_PROJECT(id) }>
                <LuPencil />
            </Link>
            <Button aria-label="Supprimer" disabled={ pending } onClick={ remove } size="icon" variant="ghost">
                <LuTrash2 className="text-destructive" />
            </Button>
        </div>
    );
};
