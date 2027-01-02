"use client";

import { useState, useTransition } from "react";
import { LuTrash2 } from "react-icons/lu";
import { toast } from "sonner";

import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

// For the windows with a form: they scroll inside themselves, and their buttons stay in sight.
export const FORM_DIALOG_CLASS = "max-h-[90dvh] overflow-y-auto sm:max-w-2xl";
export const FORM_FOOTER_CLASS = "sticky -bottom-6 -mx-6 -mb-6 border-t bg-background px-6 py-4";

export const Field = ({ children, hint, id, label }: { children: React.ReactNode; hint?: string; id: string; label: string }) => (
    <div className="space-y-2">
        <Label htmlFor={ id }>{label}</Label>
        {children}
        {hint && <p className="opacity-70 text-xs">{hint}</p>}
    </div>
);

export const DeleteButton = ({ name, onDelete }: { name: string; onDelete: () => Promise<void> }) => {
    const [ open, setOpen ] = useState(false);
    const [ pending, startTransition ] = useTransition();

    const confirm = () => startTransition(async () => {
        await onDelete();
        setOpen(false);
        toast.success(`« ${ name } » supprimé.`);
    });

    return (
        <AlertDialog onOpenChange={ setOpen } open={ open }>
            <AlertDialogTrigger asChild>
                <Button aria-label={ `Supprimer ${ name }` } size="icon" title="Supprimer" variant="ghost">
                    <LuTrash2 className="text-red-500" />
                </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Supprimer « {name} » ?</AlertDialogTitle>
                    <AlertDialogDescription>Cette suppression est définitive.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Annuler</AlertDialogCancel>
                    <Button className="bg-red-600 hover:bg-red-700 text-white" disabled={ pending } onClick={ confirm }>
                        {pending ? "Suppression..." : "Supprimer"}
                    </Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
};
