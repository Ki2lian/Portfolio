// Only the 404 page uses these fonts, for its animated digits: they are not preloaded (the browser fetches one when the page first uses it),
// so the other pages do not pay for them.
import { Inter, Lato, Merriweather, Montserrat, Oswald, Playfair_Display, Poppins, Raleway, Roboto, Ubuntu } from "next/font/google";

export const inter = Inter({ display: "swap", preload: false, subsets: [ "latin" ], weight: "400" });
export const roboto = Roboto({ display: "swap", preload: false, subsets: [ "latin" ], weight: "400" });
export const lato = Lato({ display: "swap", preload: false, subsets: [ "latin" ], weight: [ "100", "300", "400", "700", "900" ] });
export const montserrat = Montserrat({ display: "swap", preload: false, subsets: [ "latin" ] });
export const oswald = Oswald({ display: "swap", preload: false, subsets: [ "latin" ] });
export const poppins = Poppins({ display: "swap", preload: false, subsets: [ "latin" ], weight: [ "100", "200", "300", "400", "500", "600", "700", "800", "900" ] });
export const raleway = Raleway({ display: "swap", preload: false, subsets: [ "latin" ] });
export const merriweather = Merriweather({ display: "swap", preload: false, subsets: [ "latin" ] });
export const ubuntu = Ubuntu({ display: "swap", preload: false, subsets: [ "latin" ], weight: [ "300", "400", "500", "700" ] });
export const playfair = Playfair_Display({ display: "swap", preload: false, subsets: [ "latin" ] });
