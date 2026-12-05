import { useSyncExternalStore } from "react";

const MOBILE_BREAKPOINT = 768;
const MOBILE_QUERY = `(max-width: ${ MOBILE_BREAKPOINT - 1 }px)`;

const subscribe = (onChange: () => void) => {
    const mql = window.matchMedia(MOBILE_QUERY);
    mql.addEventListener("change", onChange);

    return () => mql.removeEventListener("change", onChange);
};

// False on the server and while hydrating (the page is the same on both), then the window's own width.
export const useIsMobile = () => useSyncExternalStore(subscribe, () => window.matchMedia(MOBILE_QUERY).matches, () => false);
