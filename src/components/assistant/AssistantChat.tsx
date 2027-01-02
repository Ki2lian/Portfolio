"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { LuMessageCircle, LuSendHorizontal, LuX } from "react-icons/lu";

import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { MAX_QUESTION_LENGTH } from "@/lib/assistant/limits";
import { cn } from "@/lib/utils";
import { API_ROUTES } from "@/routes";

const SUGGESTIONS = [ "games", "stack", "experience" ] as const;

interface IExchange {
    error?: string;
    question: string;
    reply?: { sources: { title: string; url?: string }[]; text: string };
}

const bubbleClass = "rounded-2xl px-4 py-2 text-sm whitespace-pre-wrap break-words";

// The button at the bottom right of the site and the panel it opens. The conversation lives here: closing the panel keeps
// it, leaving the page forgets it.
export const AssistantChat = () => {
    const t = useTranslations("assistant");
    const locale = useLocale();
    const [ exchanges, setExchanges ] = useState<IExchange[]>([]);
    const [ question, setQuestion ] = useState("");
    const [ pending, setPending ] = useState(false);
    const end = useRef<HTMLDivElement>(null);
    const field = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        end.current?.scrollIntoView({ block: "end" });
    }, [ exchanges ]);

    const ask = async (text: string) => {
        const asked = text.trim();
        if (!asked || pending) return;

        setPending(true);
        setQuestion("");
        setExchanges(current => [ ...current, { question: asked } ]);

        let outcome: Pick<IExchange, "error" | "reply">;
        try {
            const response = await fetch(API_ROUTES.ASSISTANT, {
                body: JSON.stringify({ locale, question: asked }),
                headers: { "Content-Type": "application/json" },
                method: "POST",
            });
            if (response.ok) outcome = { reply: await response.json() };
            else if (response.status === 429) outcome = { error: t((await response.json()).reason === "day" ? "limit_day" : "limit_visitor") };
            else outcome = { error: t("error") };
        } catch {
            outcome = { error: t("error") };
        }

        setExchanges(current => current.map((exchange, index) => index === current.length - 1 ? { ...exchange, ...outcome } : exchange));
        setPending(false);
    };

    return (
        <Sheet>
            <SheetTrigger asChild>
                <Button className="right-4 bottom-4 z-40 fixed shadow-lg" size="lg">
                    <LuMessageCircle />
                    {t("open")}
                </Button>
            </SheetTrigger>
            <SheetContent
                className="gap-0 w-full sm:max-w-md"
                onOpenAutoFocus={ event => {
                    // Ready to type with a mouse; on a touch screen the keyboard would hide the suggestions.
                    if (!window.matchMedia("(pointer: fine)").matches) return;

                    event.preventDefault();
                    field.current?.focus();
                } }
                showCloseButton={ false }
            >
                <SheetHeader className="pr-14 border-b">
                    <SheetTitle>{t("title")}</SheetTitle>
                    <SheetDescription>{t("description")}</SheetDescription>
                    <SheetClose asChild>
                        <Button aria-label={ t("close") } className="top-3 right-3 absolute" size="icon" variant="ghost">
                            <LuX />
                        </Button>
                    </SheetClose>
                </SheetHeader>

                <div aria-live="polite" className="flex-1 space-y-4 p-4 overflow-y-auto">
                    {!exchanges.length && (
                        <div className="flex flex-col items-start gap-2">
                            {SUGGESTIONS.map(suggestion => (
                                <Button className="h-auto text-left whitespace-normal" key={ suggestion } onClick={ () => ask(t(`suggestions.${ suggestion }`)) } size="sm" variant="outline">
                                    {t(`suggestions.${ suggestion }`)}
                                </Button>
                            ))}
                        </div>
                    )}
                    {exchanges.map((exchange, index) => (
                        <div className="space-y-2" key={ index }>
                            <p className={ cn(bubbleClass, "bg-primary w-fit max-w-[85%] text-primary-foreground ml-auto") }>
                                {exchange.question}
                            </p>
                            <div className={ cn(bubbleClass, "bg-card border w-fit max-w-[85%]") }>
                                {exchange.reply?.text ?? exchange.error ?? <span className="animate-pulse">{t("thinking")}</span>}
                            </div>
                            {Boolean(exchange.reply?.sources.length) && (
                                <p className="opacity-70 text-xs">
                                    {t("sources")}
                                    {" "}
                                    {exchange.reply?.sources.map((source, position) => (
                                        <span key={ source.url ?? source.title }>
                                            {position > 0 && ", "}
                                            {source.url
                                                ? <a className="underline" href={ source.url } rel="noopener noreferrer" target="_blank">{source.title}</a>
                                                : source.title}
                                        </span>
                                    ))}
                                </p>
                            )}
                        </div>
                    ))}
                    <div ref={ end } />
                </div>

                <form
                    className="space-y-2 p-4 border-t"
                    onSubmit={ event => {
                        event.preventDefault();
                        void ask(question);
                    } }
                >
                    <div className="flex items-end gap-2">
                        <Textarea
                            aria-label={ t("label") }
                            className="max-h-32 resize-none"
                            maxLength={ MAX_QUESTION_LENGTH }
                            onChange={ event => setQuestion(event.target.value) }
                            onKeyDown={ event => {
                                // Enter sends, Shift + Enter goes to the next line.
                                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                                    event.preventDefault();
                                    void ask(question);
                                }
                            } }
                            placeholder={ t("placeholder") }
                            ref={ field }
                            rows={ 1 }
                            value={ question }
                        />
                        <Button aria-label={ t("send") } disabled={ pending || !question.trim() } size="icon" type="submit">
                            <LuSendHorizontal />
                        </Button>
                    </div>
                    <p className="opacity-60 text-xs">{t("notice")}</p>
                </form>
            </SheetContent>
        </Sheet>
    );
};
