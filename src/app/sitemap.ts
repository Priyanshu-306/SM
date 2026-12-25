import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const s = await prisma.settings.findUnique({ where: { id: 1 } });
  const base = (s?.siteUrl || "http://localhost:3000").replace(/\/$/, "");
  const paths = ["", "/license", "/pharmacists", "/medicines", "/medicines/history", "/contact", "/privacy", "/terms", "/grievance"];
  if (s?.mode === "HOSPITAL") paths.push("/price-disclosure");
  return paths.map((p) => ({ url: base + p, lastModified: s?.updatedAt ?? new Date(), changeFrequency: p === "/medicines" ? "weekly" : "monthly" }));
}
