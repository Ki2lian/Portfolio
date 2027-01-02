"use client";

import Image from "next/image";
import { useActionState, useState } from "react";
import { toast } from "sonner";

import { TECHNOLOGIES } from "@/app/(home)/(projects)/TechnologyIcon";
import { Field, FORM_DIALOG_CLASS, FORM_FOOTER_CLASS } from "@/app/admin/_components/fields";
import { LanguageFields } from "@/app/admin/_components/LanguageFields";
import { IProjectFormState, saveProject } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

export interface IProjectFormDefaults {
    description_en: string;
    description_fr: string;
    details: string;
    id: string;
    image: string;
    livePreviewLink: string;
    sourceCodeLink: string;
    technologies: string[];
    title_en: string;
    title_fr: string;
    visible: boolean;
}

const EMPTY_PROJECT: IProjectFormDefaults = {
    description_en: "",
    description_fr: "",
    details: "",
    id: "",
    image: "",
    livePreviewLink: "",
    sourceCodeLink: "",
    technologies: [],
    title_en: "",
    title_fr: "",
    visible: true,
};

// Mounted with the window: what was typed is forgotten once it is closed.
const ProjectForm = ({ defaults, onSaved }: { defaults: IProjectFormDefaults; onSaved: () => void }) => {
    const [ state, formAction, pending ] = useActionState<IProjectFormState, FormData>(async (previous, formData) => {
        const next = await saveProject(previous, formData);
        if (!next.error) {
            toast.success(defaults.id ? "Projet enregistré." : "Projet ajouté.");
            onSaved();
        }
        return next;
    }, {});
    const [ preview, setPreview ] = useState("");

    // What the last attempt held (React empties a form after its action), else the project's own values.
    const value = (key: keyof IProjectFormDefaults) => {
        const submitted = state.values?.[key];
        return typeof submitted === "string" ? submitted : String(defaults[key]);
    };
    const technologies = (Array.isArray(state.values?.technologies) ? state.values.technologies : defaults.technologies).map(technology => String(technology).toLowerCase());
    const visible = state.values ? state.values.visible === "on" : defaults.visible;
    const picture = preview || defaults.image;

    return (
        <form action={ formAction } key={ state.values ? JSON.stringify(state.values) : "initial" }>
            <input name="id" type="hidden" value={ defaults.id } />

            <div className="space-y-6 pb-10">
                <LanguageFields
                    initial={{
                        en: { description: value("description_en"), title: value("title_en") },
                        fr: { description: value("description_fr"), title: value("title_fr") },
                    }}
                />

                <Field
                    hint="Invisible sur le site, mais l'assistant peut le répéter à n'importe quel visiteur. En français : votre rôle, les difficultés, les choix techniques, le déploiement."
                    id="details"
                    label="Détails pour l'assistant"
                >
                    <Textarea className="max-h-64" defaultValue={ value("details") } id="details" maxLength={ 5000 } name="details" rows={ 4 } />
                </Field>

                <div className="gap-3 grid sm:grid-cols-2">
                    <Field id="livePreviewLink" label="Lien du site">
                        <Input defaultValue={ value("livePreviewLink") } id="livePreviewLink" name="livePreviewLink" placeholder="https://..." type="url" />
                    </Field>
                    <Field id="sourceCodeLink" label="Lien du code">
                        <Input defaultValue={ value("sourceCodeLink") } id="sourceCodeLink" name="sourceCodeLink" placeholder="https://github.com/..." type="url" />
                    </Field>
                </div>

                <fieldset>
                    <legend className="mb-2 font-medium text-sm">Technologies</legend>
                    <div className="gap-3 grid grid-cols-2 sm:grid-cols-4">
                        {TECHNOLOGIES.map(technology => (
                            <Label className="font-normal cursor-pointer" key={ technology.key }>
                                <Checkbox defaultChecked={ technologies.includes(technology.key) } name="technologies" value={ technology.key } />
                                {technology.label}
                            </Label>
                        ))}
                    </div>
                </fieldset>

                <div className="space-y-2">
                    <span className="font-medium text-sm">Image</span>
                    {picture && (
                        <div className="relative border rounded-md w-full max-w-xs aspect-[2.2/1] overflow-hidden">
                            <Image alt="" className="object-cover" fill sizes="320px" src={ picture } unoptimized={ Boolean(preview) } />
                        </div>
                    )}
                    <Input
                        accept="image/png,image/jpeg,image/webp"
                        aria-label="Image"
                        name="image"
                        onChange={ event => setPreview(event.target.files?.[0] ? URL.createObjectURL(event.target.files[0]) : "") }
                        type="file"
                    />
                    <p className="opacity-70 text-xs">PNG, JPEG ou WebP, 5 Mo maximum.</p>
                    {defaults.image && (
                        <Label className="font-normal">
                            <Checkbox name="removeImage" />
                            Retirer l&apos;image actuelle
                        </Label>
                    )}
                </div>

                <Label>
                    <Switch defaultChecked={ visible } name="visible" />
                    Afficher sur le site
                </Label>
            </div>

            <DialogFooter className={ FORM_FOOTER_CLASS }>
                {state.error && <p className="self-center mr-auto text-red-500 text-sm" role="alert">{state.error}</p>}
                <DialogClose asChild>
                    <Button type="button" variant="outline">Annuler</Button>
                </DialogClose>
                <Button disabled={ pending } type="submit">{pending ? "Enregistrement..." : "Enregistrer"}</Button>
            </DialogFooter>
        </form>
    );
};

export const ProjectDialog = ({ children, project = EMPTY_PROJECT }: { children: React.ReactNode; project?: IProjectFormDefaults }) => {
    const [ open, setOpen ] = useState(false);

    return (
        <Dialog onOpenChange={ setOpen } open={ open }>
            <DialogTrigger asChild>{children}</DialogTrigger>
            {/* A click beside the window does not close it: a long text would be lost. */}
            <DialogContent className={ FORM_DIALOG_CLASS } onInteractOutside={ event => event.preventDefault() }>
                <DialogHeader>
                    <DialogTitle>{project.id ? `Modifier « ${ project.title_fr } »` : "Nouveau projet"}</DialogTitle>
                    <DialogDescription>Le titre et la description sont affichés dans la langue du visiteur.</DialogDescription>
                </DialogHeader>
                <ProjectForm defaults={ project } onSaved={ () => setOpen(false) } />
            </DialogContent>
        </Dialog>
    );
};
