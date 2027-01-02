"use client";

import { useState } from "react";
import { flushSync } from "react-dom";
import { LuCheck, LuChevronDown, LuTriangleAlert } from "react-icons/lu";

import { Field } from "@/app/admin/_components/fields";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

// The languages of the site. The first one is shown under the fields of the others, to translate from.
export const LANGUAGES = [
    { code: "fr", label: "Français" },
    { code: "en", label: "Anglais" },
] as const;

export type ILanguage = typeof LANGUAGES[number]["code"];

export type ITexts = Record<ILanguage, { description: string; title: string }>;

const Status = ({ complete }: { complete: boolean }) => complete
    ? <LuCheck aria-label="Complet" className="text-green-500" />
    : <LuTriangleAlert aria-label="À remplir" className="text-amber-500" />;

// One language at a time, so that the window keeps its height however many there are. The fields of the others stay in
// the form, hidden.
export const LanguageFields = ({ initial }: { initial: ITexts }) => {
    const [ texts, setTexts ] = useState(initial);
    const [ active, setActive ] = useState<ILanguage>(LANGUAGES[0].code);

    const reference = LANGUAGES[0];
    const isComplete = (code: ILanguage) => Boolean(texts[code].title && texts[code].description);
    const completed = LANGUAGES.filter(language => isComplete(language.code)).length;

    const change = (code: ILanguage, field: "description" | "title", value: string) =>
        setTexts(current => ({ ...current, [code]: { ...current[code], [field]: value }}));

    // A hidden field cannot show the browser's message: its language is brought up first.
    const showIncomplete = () => {
        const missing = LANGUAGES.find(language => !isComplete(language.code));
        if (missing) flushSync(() => setActive(missing.code));
    };

    const hint = (field: "description" | "title") => active !== reference.code && texts[reference.code][field]
        ? `${ reference.label } : ${ texts[reference.code][field] }`
        : undefined;

    return (
        <fieldset className="space-y-3" onInvalidCapture={ showIncomplete }>
            <legend className="sr-only">Titre et description</legend>
            <div className="flex justify-between items-center gap-3">
                <p className="opacity-70 text-sm">{completed} / {LANGUAGES.length} langues complètes</p>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button aria-label="Langue des textes" size="sm" type="button" variant="outline">
                            <Status complete={ isComplete(active) } />
                            {LANGUAGES.find(language => language.code === active)?.label}
                            <LuChevronDown />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="max-h-64 overflow-y-auto">
                        <DropdownMenuRadioGroup onValueChange={ value => setActive(value as ILanguage) } value={ active }>
                            {LANGUAGES.map(language => (
                                <DropdownMenuRadioItem className="gap-2" key={ language.code } value={ language.code }>
                                    <Status complete={ isComplete(language.code) } />
                                    {language.label}
                                </DropdownMenuRadioItem>
                            ))}
                        </DropdownMenuRadioGroup>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
            {LANGUAGES.map(({ code }) => (
                <div className="space-y-3" hidden={ code !== active } key={ code } lang={ code }>
                    <Field hint={ hint("title") } id={ `title_${ code }` } label="Titre">
                        <Input
                            id={ `title_${ code }` }
                            maxLength={ 100 }
                            name={ `title_${ code }` }
                            onChange={ event => change(code, "title", event.target.value) }
                            required
                            value={ texts[code].title }
                        />
                    </Field>
                    <Field hint={ hint("description") } id={ `description_${ code }` } label="Description">
                        <Textarea
                            id={ `description_${ code }` }
                            maxLength={ 1000 }
                            name={ `description_${ code }` }
                            onChange={ event => change(code, "description", event.target.value) }
                            required
                            rows={ 4 }
                            value={ texts[code].description }
                        />
                    </Field>
                </div>
            ))}
        </fieldset>
    );
};
