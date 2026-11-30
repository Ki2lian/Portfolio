import { existsSync } from "fs";
import path from "path";

import { isUploadPath, uploadExists } from "@/lib/uploads";

export const isLocalImageValid = (imagePath: string) => {
    // An upload lives in the volume, a file of public/ is part of the build.
    if (isUploadPath(imagePath)) return uploadExists(path.basename(imagePath));

    const fullPath = path.join(process.cwd(), "public", imagePath);

    return existsSync(fullPath);
};
