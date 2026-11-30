/* eslint-disable @stylistic/spaced-comment, no-inline-comments -- Turbopack reads this comment: public/ is already part of the image (see Dockerfile). */
import { access } from "fs/promises";
import path from "path";

import { isUploadPath, uploadExists } from "@/lib/uploads";

const exists = (file: string) => access(file).then(() => true, () => false);

export const isLocalImageValid = (imagePath: string) => {
    // An upload lives in the volume, a file of public/ is part of the build.
    if (isUploadPath(imagePath)) return uploadExists(path.basename(imagePath));

    return exists(path.join(/*turbopackIgnore: true*/ process.cwd(), "public", imagePath));
};
