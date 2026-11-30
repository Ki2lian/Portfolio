export const ROUTES = {
    HOME: "/",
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
