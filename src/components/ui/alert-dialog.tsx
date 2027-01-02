"use client";

import { AlertDialog as AlertDialogPrimitive } from "radix-ui";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const AlertDialog = ({
    ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Root>) => <AlertDialogPrimitive.Root data-slot="alert-dialog" { ...props } />;

const AlertDialogTrigger = ({
    ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Trigger>) => <AlertDialogPrimitive.Trigger data-slot="alert-dialog-trigger" { ...props } />;

const AlertDialogPortal = ({
    ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Portal>) => <AlertDialogPrimitive.Portal data-slot="alert-dialog-portal" { ...props } />;

const AlertDialogOverlay = ({
    className,
    ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Overlay>) => <AlertDialogPrimitive.Overlay
    className={ cn(
        "fixed inset-0 z-50 bg-black/50 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0",
        className,
    ) }
    data-slot="alert-dialog-overlay"
    { ...props }
/>;

const AlertDialogContent = ({
    className,
    size = "default",
    ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Content> & {
    size?: "default" | "sm"
}) => <AlertDialogPortal>
    <AlertDialogOverlay />
    <AlertDialogPrimitive.Content
        className={ cn(
            "group/alert-dialog-content fixed top-[50%] left-[50%] z-50 grid w-full max-w-[calc(100%-2rem)] translate-x-[-50%] translate-y-[-50%] gap-4 rounded-lg border bg-background p-6 shadow-lg duration-200 data-[size=sm]:max-w-xs data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[size=default]:sm:max-w-lg",
            className,
        ) }
        data-size={ size }
        data-slot="alert-dialog-content"
        { ...props }
    />
</AlertDialogPortal>;

const AlertDialogHeader = ({
    className,
    ...props
}: React.ComponentProps<"div">) => <div
    className={ cn(
        "grid grid-rows-[auto_1fr] place-items-center gap-1.5 text-center has-data-[slot=alert-dialog-media]:grid-rows-[auto_auto_1fr] has-data-[slot=alert-dialog-media]:gap-x-6 sm:group-data-[size=default]/alert-dialog-content:place-items-start sm:group-data-[size=default]/alert-dialog-content:text-left sm:group-data-[size=default]/alert-dialog-content:has-data-[slot=alert-dialog-media]:grid-rows-[auto_1fr]",
        className,
    ) }
    data-slot="alert-dialog-header"
    { ...props }
/>;

const AlertDialogFooter = ({
    className,
    ...props
}: React.ComponentProps<"div">) => <div
    className={ cn(
        "flex flex-col-reverse gap-2 group-data-[size=sm]/alert-dialog-content:grid group-data-[size=sm]/alert-dialog-content:grid-cols-2 sm:flex-row sm:justify-end",
        className,
    ) }
    data-slot="alert-dialog-footer"
    { ...props }
/>;

const AlertDialogTitle = ({
    className,
    ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Title>) => <AlertDialogPrimitive.Title
    className={ cn(
        "text-lg font-semibold sm:group-data-[size=default]/alert-dialog-content:group-has-data-[slot=alert-dialog-media]/alert-dialog-content:col-start-2",
        className,
    ) }
    data-slot="alert-dialog-title"
    { ...props }
/>;

const AlertDialogDescription = ({
    className,
    ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Description>) => <AlertDialogPrimitive.Description
    className={ cn("text-sm text-muted-foreground", className) }
    data-slot="alert-dialog-description"
    { ...props }
/>;

const AlertDialogMedia = ({
    className,
    ...props
}: React.ComponentProps<"div">) => <div
    className={ cn(
        "mb-2 inline-flex size-16 items-center justify-center rounded-md bg-muted sm:group-data-[size=default]/alert-dialog-content:row-span-2 *:[svg:not([class*='size-'])]:size-8",
        className,
    ) }
    data-slot="alert-dialog-media"
    { ...props }
/>;

const AlertDialogAction = ({
    className,
    size = "default",
    variant = "default",
    ...props
}: Pick<React.ComponentProps<typeof Button>, "size" | "variant"> &
  React.ComponentProps<typeof AlertDialogPrimitive.Action>) => <Button asChild size={ size } variant={ variant }>
    <AlertDialogPrimitive.Action
        className={ cn(className) }
        data-slot="alert-dialog-action"
        { ...props }
    />
</Button>;

const AlertDialogCancel = ({
    className,
    size = "default",
    variant = "outline",
    ...props
}: Pick<React.ComponentProps<typeof Button>, "size" | "variant"> &
  React.ComponentProps<typeof AlertDialogPrimitive.Cancel>) => <Button asChild size={ size } variant={ variant }>
    <AlertDialogPrimitive.Cancel
        className={ cn(className) }
        data-slot="alert-dialog-cancel"
        { ...props }
    />
</Button>;

export {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogMedia,
    AlertDialogOverlay,
    AlertDialogPortal,
    AlertDialogTitle,
    AlertDialogTrigger,
};
