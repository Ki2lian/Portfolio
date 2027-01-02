"use client";

import { useActionState, useState, useTransition } from "react";
import { LuPencil, LuPlus, LuRefreshCw } from "react-icons/lu";
import { toast } from "sonner";

import { DeleteButton, Field, FORM_DIALOG_CLASS, FORM_FOOTER_CLASS } from "@/app/admin/_components/fields";
import { deleteNote, INoteFormState, reindexAssistant, saveNote } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export interface INoteRow {
    content: string;
    id: string;
    title: string;
    updatedAt: string;
}

const MAX_LENGTH = 5000;

const SUGGESTIONS = [ "Expérience", "Formation", "Ce que je recherche", "Déploiement" ];

const NoteForm = ({ note, onSaved }: { note: Omit<INoteRow, "updatedAt">; onSaved: () => void }) => {
    const [ state, formAction, pending ] = useActionState<INoteFormState, FormData>(async (previous, formData) => {
        const next = await saveNote(previous, formData);
        if (!next.error) {
            toast.success("Note enregistrée. L'assistant la prend en compte dans quelques secondes.");
            onSaved();
        }
        return next;
    }, {});
    const [ length, setLength ] = useState(note.content.length);

    return (
        <form action={ formAction }>
            <input name="id" type="hidden" value={ note.id } />
            <div className="space-y-4 pb-10">
                <Field id="title" label="Sujet">
                    <Input defaultValue={ state.values?.title ?? note.title } id="title" maxLength={ 100 } name="title" required />
                </Field>
                <Field hint={ `${ length } / ${ MAX_LENGTH } caractères. Des phrases complètes et précises donnent de meilleures réponses.` } id="content" label="Ce que l'assistant doit savoir">
                    <Textarea
                        className="min-h-48"
                        defaultValue={ state.values?.content ?? note.content }
                        id="content"
                        maxLength={ MAX_LENGTH }
                        name="content"
                        onChange={ event => setLength(event.target.value.length) }
                        required
                        rows={ 10 }
                    />
                </Field>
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

const NoteDialog = ({ children, note }: { children: React.ReactNode; note: Omit<INoteRow, "updatedAt"> }) => {
    const [ open, setOpen ] = useState(false);

    return (
        <Dialog onOpenChange={ setOpen } open={ open }>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent className={ FORM_DIALOG_CLASS } onInteractOutside={ event => event.preventDefault() }>
                <DialogHeader>
                    <DialogTitle>{note.id ? "Modifier la note" : "Nouvelle note"}</DialogTitle>
                    <DialogDescription>
                        Invisible sur le site, mais l&apos;assistant peut le répéter à n&apos;importe quel visiteur : pas de mot de passe, d&apos;adresse IP ni de
                        détail de sécurité.
                    </DialogDescription>
                </DialogHeader>
                <NoteForm note={ note } onSaved={ () => setOpen(false) } />
            </DialogContent>
        </Dialog>
    );
};

export const NoteList = ({ notes, passages }: { notes: INoteRow[]; passages: number }) => {
    const [ pending, startTransition ] = useTransition();
    const missing = SUGGESTIONS.filter(title => !notes.some(note => note.title === title));

    const reindex = () => startTransition(async () => {
        const { message, ok } = await reindexAssistant();
        if (ok) toast.success(message);
        else toast.error(message);
    });

    return (
        <>
            <div className="flex flex-wrap justify-between items-end gap-4">
                <div>
                    <h1 className="font-semibold text-2xl">Assistant</h1>
                    <p className="opacity-70 text-sm">Il répond aux visiteurs à partir de vos projets visibles, de leurs README publics et de ces notes.</p>
                </div>
                <NoteDialog note={{ content: "", id: "", title: "" }}>
                    <Button><LuPlus />Nouvelle note</Button>
                </NoteDialog>
            </div>

            <div className="flex flex-wrap justify-between items-center gap-3 bg-card p-4 border rounded-lg">
                <div>
                    <p className="font-medium">{passages} passages en mémoire</p>
                    <p className="opacity-70 text-sm">Les projets et les notes sont pris en compte à l&apos;enregistrement. Après avoir modifié un README, réindexez.</p>
                </div>
                <Button disabled={ pending } onClick={ reindex } variant="outline">
                    <LuRefreshCw className={ pending ? "animate-spin" : "" } />
                    {pending ? "Indexation..." : "Réindexer"}
                </Button>
            </div>

            {notes.length === 0 && (
                <p className="p-8 border border-dashed rounded-lg text-center">Aucune note. Ajoutez ce que le site ne montre pas : parcours, technique, recherche en cours.</p>
            )}
            <ul className="space-y-3">
                {notes.map(note => (
                    <li className="flex items-start gap-3 bg-card p-4 border rounded-lg" key={ note.id }>
                        <div className="flex-1 min-w-0">
                            <p className="font-medium">{note.title}</p>
                            <p className="opacity-70 text-sm line-clamp-2 whitespace-pre-line">{note.content}</p>
                            <p className="opacity-50 mt-1 text-xs">Modifiée le {note.updatedAt}</p>
                        </div>
                        <NoteDialog key={ note.updatedAt + note.title } note={ note }>
                            <Button aria-label={ `Modifier ${ note.title }` } size="icon" title="Modifier" variant="ghost">
                                <LuPencil />
                            </Button>
                        </NoteDialog>
                        <DeleteButton name={ note.title } onDelete={ () => deleteNote(note.id) } />
                    </li>
                ))}
            </ul>

            {missing.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                    <span className="opacity-70 text-sm">Idées de notes :</span>
                    {missing.map(title => (
                        <NoteDialog key={ title } note={{ content: "", id: "", title }}>
                            <Button size="sm" variant="outline"><LuPlus />{title}</Button>
                        </NoteDialog>
                    ))}
                </div>
            )}
        </>
    );
};
