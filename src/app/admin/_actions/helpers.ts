import "server-only";
import { prisma } from "@/lib/db";

export const str = (f: FormData, k: string) => {
  const v = f.get(k);
  return typeof v === "string" && v.trim() ? v.trim() : null;
};
export const dateOrNull = (f: FormData, k: string) => {
  const v = str(f, k);
  if (!v) return null;
  const d = new Date(v);
  return Number.isNaN(+d) ? null : d;
};
export const numOrNull = (f: FormData, k: string) => {
  const v = str(f, k);
  if (v === null) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

const ALLOWED = ["image/jpeg", "image/png", "image/webp"];
export async function saveUpload(file: FormDataEntryValue | null): Promise<string | null> {
  if (!file || typeof file === "string" || file.size === 0) return null;
  if (!ALLOWED.includes(file.type)) throw new Error("Photo must be a JPG, PNG or WebP image.");
  if (file.size > 2 * 1024 * 1024) throw new Error("Photo must be smaller than 2 MB.");
  const data = Buffer.from(await file.arrayBuffer());
  // Verify magic bytes, not just the browser-provided type.
  const sig = data.subarray(0, 12).toString("hex");
  const ok = sig.startsWith("ffd8ff") || sig.startsWith("89504e47") || (sig.startsWith("52494646") && data.subarray(8, 12).toString() === "WEBP");
  if (!ok) throw new Error("The file does not look like a valid image.");
  const m = await prisma.media.create({ data: { mimeType: file.type, data, size: data.length } });
  return m.id;
}

export async function deleteMedia(id?: string | null) {
  if (id) await prisma.media.delete({ where: { id } }).catch(() => {});
}

export const errMsg = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong");
