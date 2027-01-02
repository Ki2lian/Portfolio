import { z } from "zod";

import { answer, type IAnswerModels } from "./answer.ts";
import { type TLimiter } from "./limiter.ts";
import { MAX_QUESTION_LENGTH } from "./limits.ts";

// A visitor's question, from the request to the response. What it needs is given, so that it can be tested.

export { MAX_QUESTION_LENGTH };

const questionSchema = z.object({
    locale: z.enum([ "en", "fr" ]),
    question: z.string().trim().min(1).max(MAX_QUESTION_LENGTH),
});

interface IDependencies {
    configured: boolean;
    limit: TLimiter;
    loadChunks: () => Promise<Parameters<typeof answer>[2]>;
    models: IAnswerModels;
}

const refuse = (status: number) => new Response(null, { status });

export const handleQuestion = async (request: Request, { configured, limit, loadChunks, models }: IDependencies) => {
    if (!configured) return refuse(404);

    const body = questionSchema.safeParse(await request.json().catch(() => null));
    if (!body.success) return refuse(400);

    // nginx writes X-Real-IP itself. Other address headers can be written by the visitor when they reach the server without
    // Cloudflare. No header at all (development): everyone shares one count.
    const refusal = limit(request.headers.get("x-real-ip") ?? "unknown");
    if (refusal) return Response.json({ reason: refusal.reason }, { headers: { "Retry-After": String(refusal.retryAfter) }, status: 429 });

    try {
        const { locale, question } = body.data;

        return Response.json(await answer(question, locale, await loadChunks(), models), { headers: { "Cache-Control": "no-store" }});
    } catch (error) {
        // The question is not logged: the site keeps none of them.
        // eslint-disable-next-line no-console
        console.error("The assistant could not answer:", error);

        return refuse(503);
    }
};
