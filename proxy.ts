import { NextRequest, NextResponse } from "next/server";

import { buildCsp } from "@/lib/csp";

// Named "proxy" since Next.js 16, which renamed the middleware file. For each page request: the content security policy with its
// nonce, which Next.js reads from the request to mark its own scripts (and the layout from x-nonce, to mark the theme's).
const proxy = (request: NextRequest) => {
    const nonce = btoa(crypto.randomUUID());
    const csp = buildCsp(nonce, process.env.NODE_ENV === "development");

    const headers = new Headers(request.headers);
    headers.set("content-security-policy", csp);
    headers.set("x-nonce", nonce);

    const response = NextResponse.next({ request: { headers }});
    response.headers.set("Content-Security-Policy", csp);

    return response;
};

export default proxy;

export const config = {
    matcher: [
        {
            missing: [
                { key: "next-router-prefetch", type: "header" },
                { key: "purpose", type: "header", value: "prefetch" },
            ],
            source: "/((?!api|_next|.*\\..*).*)",
        },
    ],
};
