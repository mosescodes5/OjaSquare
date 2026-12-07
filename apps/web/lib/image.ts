export const MAX_EDGE = 1280;
export const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

/** Scale down to fit within max pixels on the longest edge; never scale up. */
export function fitWithin(w: number, h: number, max = MAX_EDGE) {
  const s = Math.min(1, max / Math.max(w, h));
  return { width: Math.round(w * s), height: Math.round(h * s) };
}

/** Resize and re-encode as JPEG to save customers' mobile data. */
export async function compressImage(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const { width, height } = fitWithin(bmp.width, bmp.height);
  const canvas = document.createElement("canvas");
  canvas.width = width; canvas.height = height;
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, width, height);
  return new Promise((res, rej) =>
    canvas.toBlob((b) => (b ? res(b) : rej(new Error("Could not process the image"))), "image/jpeg", 0.8));
}
