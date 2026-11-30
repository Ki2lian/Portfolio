/* eslint-disable @stylistic/spaced-comment, no-inline-comments -- Turbopack reads these comments: the upload folder is chosen at runtime (UPLOAD_DIR), not part of the build. */
import { randomUUID } from "node:crypto";
import { access, mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

import { API_ROUTES } from "@/routes";

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

// Only formats a browser shows as a plain picture: an SVG can carry a script.
const IMAGE_TYPES = {
    jpg: "image/jpeg",
    png: "image/png",
    webp: "image/webp",
} as const;

type TImageExtension = keyof typeof IMAGE_TYPES;

const UPLOAD_NAME = /^[\da-f-]{36}\.(?:jpg|png|webp)$/u;

export const getUploadDir = () => path.resolve(/*turbopackIgnore: true*/ process.env.UPLOAD_DIR || "./data/uploads");

// What the file really is, from its first bytes (the name and the type a browser sends are the sender's word).
const sniffExtension = (bytes: Uint8Array): null | TImageExtension => {
    const startsWith = (signature: number[], offset = 0) => signature.every((byte, idx) => bytes[offset + idx] === byte);

    if (startsWith([ 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a ])) return "png";
    if (startsWith([ 0xff, 0xd8, 0xff ])) return "jpg";
    if (startsWith([ 0x52, 0x49, 0x46, 0x46 ]) && startsWith([ 0x57, 0x45, 0x42, 0x50 ], 8)) return "webp";

    return null;
};

export const isUploadPath = (image: string) => image.startsWith(`${ API_ROUTES.UPLOADS }/`);

export const isUploadName = (name: string) => UPLOAD_NAME.test(name);

export const getContentType = (name: string) => IMAGE_TYPES[path.extname(name).slice(1) as TImageExtension];

export const uploadExists = async (name: string) => isUploadName(name) && await access(path.join(/*turbopackIgnore: true*/ getUploadDir(), name)).then(() => true, () => false);

// Saves an uploaded picture and returns the address the site serves it from. Throws an Error whose message can be shown.
export const saveUpload = async (file: File) => {
    if (file.size > MAX_UPLOAD_BYTES) throw new Error("L'image dépasse 5 Mo.");

    const bytes = new Uint8Array(await file.arrayBuffer());
    const extension = sniffExtension(bytes);
    if (!extension) throw new Error("Format d'image non pris en charge (PNG, JPEG ou WebP).");

    const name = `${ randomUUID() }.${ extension }`;
    await mkdir(/*turbopackIgnore: true*/ getUploadDir(), { recursive: true });
    await writeFile(path.join(/*turbopackIgnore: true*/ getUploadDir(), name), bytes);

    return `${ API_ROUTES.UPLOADS }/${ name }`;
};

export const readUpload = (name: string) => readFile(path.join(/*turbopackIgnore: true*/ getUploadDir(), name));

// Removes the file behind an upload's address; an address that is not an upload (a file of public/) is left alone.
export const deleteUpload = async (image: null | string | undefined) => {
    if (!image || !isUploadPath(image)) return;

    const name = path.basename(image);
    if (!isUploadName(name)) return;

    await unlink(path.join(/*turbopackIgnore: true*/ getUploadDir(), name)).catch(() => undefined);
};
