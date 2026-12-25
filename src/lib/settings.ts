import { cache } from "react";
import { prisma } from "./db";

export const getSettings = cache(async () => {
  const s = await prisma.settings.findUnique({ where: { id: 1 } });
  if (!s) throw new Error("Settings missing – run `npm run db:seed` or `npm run db:setup-client`.");
  return s;
});

export const getPublicData = cache(async () => {
  const [settings, licenses, pharmacists] = await Promise.all([
    getSettings(),
    prisma.license.findMany({ orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }, { createdAt: "asc" }] }),
    prisma.pharmacist.findMany({ where: { isActive: true }, orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] }),
  ]);
  const primary = licenses.find((l) => l.isPrimary) ?? licenses[0] ?? null;
  const lastUpdated = [settings.profileUpdatedAt, ...licenses.map((l) => l.updatedAt), ...pharmacists.map((p) => p.updatedAt)]
    .filter(Boolean)
    .sort((a, b) => +b - +a)[0];
  return { settings, licenses, pharmacists, primary, lastUpdated };
});

export function mediaUrl(id?: string | null) {
  return id ? `/api/media/${id}` : null;
}
