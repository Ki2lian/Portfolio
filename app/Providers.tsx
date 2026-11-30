"use client";

import { ThemeProvider } from "next-themes";
import { PropsWithChildren, useState } from "react";

interface IProvidersProps extends PropsWithChildren {
    // The nonce of the request (see proxy.ts): the theme adds a script to the page, which must carry it.
    nonce?: string;
}

const Providers = ({ children, nonce }: IProvidersProps) => {
    // Kept as the first render got it. The theme's script is only rendered by the server; each refresh of the page (a change
    // of language) brings a new nonce, which would render that script again in the browser, and React refuses a script there.
    const [ initialNonce ] = useState(nonce);

    return (
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem nonce={ initialNonce }>
            {children}
        </ThemeProvider>
    );
};

export default Providers;
