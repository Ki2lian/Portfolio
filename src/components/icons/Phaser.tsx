import Image from "next/image";

import { IIconProps } from "@/components/icons/interface";
import { ASSETS } from "@/routes";

const RATIO = 1.3;
// Size of the shipped picture (96 x 82): about three pixels per displayed pixel, so it stays sharp on dense screens.
const PICTURE_RATIO = 82 / 96;

// The official Phaser logo (the planet one). Phaser only publishes it as a picture (PNG) and not as an SVG, so it is
// shown as an image: its colours are its own, whatever the theme. The picture is already shrunk to the right size, so
// it is served as is (`unoptimized`): the image optimizer would compress it again into a blurry 32 px copy.
export const Phaser = ({ className, size }: IIconProps & { className?: string }) => (
    <Image
        alt=""
        className={ className }
        height={ Math.round((size || 24) * RATIO * PICTURE_RATIO) }
        src={ ASSETS.PHASER_LOGO }
        unoptimized
        width={ Math.round((size || 24) * RATIO) }
    />
);
