const LANYARD_HOST = "api.lanyard.rest";

// The content security policy of a page, with the nonce made for that request (see proxy.ts): only the scripts Next.js and the
// theme add to the page carry it, anything else that gets into the markup cannot run.
// Styles keep 'unsafe-inline': Tailwind, Radix and the animations set style attributes.
export const buildCsp = (nonce: string, development: boolean) => [
    "default-src 'self'",
    `script-src 'self' 'nonce-${ nonce }' 'strict-dynamic'${ development ? " 'unsafe-eval'" : "" }`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "font-src 'self'",
    // The presence indicator reads Lanyard's WebSocket.
    `connect-src 'self' https://${ LANYARD_HOST } wss://${ LANYARD_HOST }${ development ? " ws://localhost:* wss://localhost:*" : "" }`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
].join("; ");
