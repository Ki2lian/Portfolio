import { useSyncExternalStore } from "react";

const subscribe = () => () => undefined;

// False while the page is rendered on the server and during hydration, true afterwards: for what only the browser can
// know (the theme, the width of the window). Reads no state in an effect, so no extra render.
export const useHasMounted = () => useSyncExternalStore(subscribe, () => true, () => false);
