import { chat, embed, isConfigured } from "@/lib/assistant/cloudflare";
import { handleQuestion } from "@/lib/assistant/handler";
import { createLimiter } from "@/lib/assistant/limiter";
import { loadChunks } from "@/lib/assistant/store";
import { prisma } from "@/lib/db";

// One for the life of the server: the site runs as a single process.
const limit = createLimiter({ perDay: 200, perHour: 10 });

export const POST = (request: Request) => handleQuestion(request, {
    configured: isConfigured(),
    limit,
    loadChunks: () => loadChunks(prisma),
    models: { chat, embed },
});
