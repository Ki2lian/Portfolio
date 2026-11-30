import { getContentType, isUploadName, readUpload } from "@/lib/uploads";

export const dynamic = "force-dynamic";

const NOT_FOUND = 404;

interface IUploadRouteProps {
    params: Promise<{ name: string }>;
}

// Serves the pictures uploaded from the admin (they live in the volume, not in public/, which is fixed at build).
// Names are random and never reused, so a picture can be cached for good.
export const GET = async (_request: Request, { params }: IUploadRouteProps) => {
    const { name } = await params;
    if (!isUploadName(name)) return new Response(null, { status: NOT_FOUND });

    try {
        const file = await readUpload(name);

        return new Response(new Uint8Array(file), {
            headers: {
                "Cache-Control": "public, max-age=31536000, immutable",
                "Content-Security-Policy": "default-src 'none'; sandbox",
                "Content-Type": getContentType(name),
                "X-Content-Type-Options": "nosniff",
            },
        });
    } catch {
        return new Response(null, { status: NOT_FOUND });
    }
};
