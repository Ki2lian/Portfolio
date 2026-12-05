"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState } from "react";

import { TECHNOLOGIES } from "@/app/(home)/(projects)/TechnologyIcon";
import { IProjectFormState, saveProject } from "@/app/admin/actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/routes";

export interface IProjectFormDefaults {
    description_en: string;
    description_fr: string;
    id: string;
    image: string;
    livePreviewLink: string;
    sourceCodeLink: string;
    technologies: string[];
    title_en: string;
    title_fr: string;
    visible: boolean;
}

interface IProjectFormProps {
    defaults: IProjectFormDefaults;
}

const inputClass = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50";

const Field = ({ children, label }: { children: React.ReactNode; label: string }) => (
    <label className="space-y-1.5 block">
        <span className="font-medium text-sm">{label}</span>
        {children}
    </label>
);

export const ProjectForm = ({ defaults }: IProjectFormProps) => {
    const [ state, formAction, pending ] = useActionState<IProjectFormState, FormData>(saveProject, {});

    // What the last attempt held (React empties a form after its action), else the project's own values.
    const value = (key: keyof IProjectFormDefaults) => {
        const submitted = state.values?.[key];
        return typeof submitted === "string" ? submitted : String(defaults[key]);
    };
    const technologies = (Array.isArray(state.values?.technologies) ? state.values.technologies : defaults.technologies).map(technology => String(technology).toLowerCase());
    const visible = state.values ? state.values.visible === "on" : defaults.visible;

    return (
        <form action={ formAction } className="space-y-6" key={ state.values ? JSON.stringify(state.values) : "initial" }>
            <input name="id" type="hidden" value={ defaults.id } />

            <div className="gap-4 grid sm:grid-cols-2">
                <Field label="Titre (FR)">
                    <input className={ inputClass } defaultValue={ value("title_fr") } maxLength={ 100 } name="title_fr" required />
                </Field>
                <Field label="Title (EN)">
                    <input className={ inputClass } defaultValue={ value("title_en") } maxLength={ 100 } name="title_en" required />
                </Field>
                <Field label="Description (FR)">
                    <textarea className={ inputClass } defaultValue={ value("description_fr") } maxLength={ 1000 } name="description_fr" required rows={ 6 } />
                </Field>
                <Field label="Description (EN)">
                    <textarea className={ inputClass } defaultValue={ value("description_en") } maxLength={ 1000 } name="description_en" required rows={ 6 } />
                </Field>
                <Field label="Lien de la démo">
                    <input className={ inputClass } defaultValue={ value("livePreviewLink") } name="livePreviewLink" placeholder="https://..." type="url" />
                </Field>
                <Field label="Lien du code source">
                    <input className={ inputClass } defaultValue={ value("sourceCodeLink") } name="sourceCodeLink" placeholder="https://github.com/..." type="url" />
                </Field>
            </div>

            <fieldset className="space-y-2">
                <legend className="font-medium text-sm">Technologies</legend>
                <div className="flex flex-wrap gap-x-5 gap-y-2">
                    {TECHNOLOGIES.map(technology => (
                        <label className="flex items-center gap-2 text-sm" key={ technology.key }>
                            <input defaultChecked={ technologies.includes(technology.key) } name="technologies" type="checkbox" value={ technology.key } />
                            {technology.label}
                        </label>
                    ))}
                </div>
            </fieldset>

            <div className="space-y-2">
                <span className="font-medium text-sm">Image</span>
                {defaults.image && (
                    <div className="space-y-2">
                        <div className="relative rounded-md w-64 aspect-[2.2/1] overflow-hidden">
                            <Image alt="" className="object-cover" fill sizes="256px" src={ defaults.image } />
                        </div>
                        <label className="flex items-center gap-2 text-sm">
                            <input name="removeImage" type="checkbox" />
                            Retirer l&apos;image
                        </label>
                    </div>
                )}
                <input accept="image/png,image/jpeg,image/webp" className="block text-sm" name="image" type="file" />
                <p className="text-muted-foreground text-xs">PNG, JPEG ou WebP, 5 Mo maximum. Une nouvelle image remplace l&apos;actuelle.</p>
            </div>

            <label className="flex items-center gap-2 text-sm">
                <input defaultChecked={ visible } name="visible" type="checkbox" />
                Afficher sur le site
            </label>

            {state.error && <p className="text-destructive text-sm" role="alert">{state.error}</p>}

            <div className="flex gap-3">
                <Button disabled={ pending } size="lg" type="submit">{pending ? "Enregistrement..." : "Enregistrer"}</Button>
                <Link className={ buttonVariants({ size: "lg", variant: "outline" }) } href={ ROUTES.ADMIN }>Annuler</Link>
            </div>
        </form>
    );
};
