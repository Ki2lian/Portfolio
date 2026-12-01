export const ROUTES = {
    ADMIN: "/admin",
    ADMIN_NEW_PROJECT: "/admin/projects/new",
    ADMIN_PROJECT: (id: string) => `/admin/projects/${ id }`,
    HOME: "/",
};

// Files of public/.
export const ASSETS = {
    APPLE_ICON: "/apple-icon.png",
    AVATAR: "/assets/images/home/avatar.svg",
    FAVICON: "/favicon.ico",
    ICON_192: "/web-app-manifest-192x192.png",
    ICON_256: "/icon1.png",
    ICON_512: "/web-app-manifest-512x512.png",
    ICON_SVG: "/icon0.svg",
    MANIFEST: "/manifest.json",
    // Official Phaser logo (planet), shrunk: it only exists as a picture, not as an SVG.
    PHASER_LOGO: "/assets/images/technologies/phaser.png",
};

export const API_ROUTES = {
    AUTH: {
        BASE: "/api/auth",
        // The only better-auth endpoints reachable from the web (relative to BASE): signing in with GitHub, its callback,
        // reading the session and signing out. Everything else is answered 404 (prefix match when ending with "/").
        WEB_PATHS: [ "/sign-in/social", "/callback/", "/get-session", "/sign-out", "/error", "/ok" ],
    },
    UPLOADS: "/api/uploads",
};

export const EXTERNAL_LINKS = {
    API: {
        LANYARD: "https://api.lanyard.rest/v1",
    },
    GITHUB: "https://github.com/Ki2lian/",
    MAIL_ME: "mailto:killian@ki2lian.fr",
    WEBSITE_BASE: "https://ki2lian.fr",
    X: "https://x.com/ki2lianm",
};
