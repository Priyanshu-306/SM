"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { DAYS, type OpeningHours } from "@/lib/hours";
import { deleteMedia, errMsg, numOrNull, saveUpload, str } from "./helpers";

const HEX = /^#[0-9a-f]{6}$/i;
const TIME = /^\d{2}:\d{2}$/;

export async function saveSettings(f: FormData) {
  const user = await requireRole("OWNER");
  const before = await prisma.settings.findUniqueOrThrow({ where: { id: 1 } });
  let logoMediaId = before.logoMediaId;
  try {
    const uploaded = await saveUpload(f.get("logo"));
    if (uploaded) { await deleteMedia(before.logoMediaId); logoMediaId = uploaded; }
    if (f.get("removeLogo") === "on") { await deleteMedia(before.logoMediaId); logoMediaId = null; }

    const hours: OpeningHours = {};
    for (const d of DAYS) {
      if (f.get(`${d}_closed`) === "on") { hours[d] = []; continue; }
      const slots = [1, 2]
        .map((n) => ({ open: str(f, `${d}_open${n}`) ?? "", close: str(f, `${d}_close${n}`) ?? "" }))
        .filter((s) => TIME.test(s.open) && TIME.test(s.close));
      hours[d] = slots;
    }
    const anyHours = DAYS.some((d) => (hours[d] ?? []).length > 0);

    const pharmacyName = str(f, "pharmacyName");
    const phone = str(f, "phone");
    const address = str(f, "address");
    if (!pharmacyName || !phone || !address) throw new Error("Pharmacy name, phone and address are required.");
    const siteUrl = str(f, "siteUrl");
    if (siteUrl && !/^https?:\/\/[^\s]+$/.test(siteUrl)) throw new Error("Website address must start with https://");
    const sheet = str(f, "googleSheetCsvUrl");
    if (sheet && !sheet.startsWith("https://docs.google.com/spreadsheets/")) throw new Error("Google Sheet link must be a docs.google.com/spreadsheets link.");
    const theme = str(f, "themeColor") ?? "#0f766e";

    const data = {
      pharmacyName, phone, address,
      pharmacyNameHi: str(f, "pharmacyNameHi"), tagline: str(f, "tagline"), taglineHi: str(f, "taglineHi"),
      mode: f.get("mode") === "HOSPITAL" ? ("HOSPITAL" as const) : ("RETAIL" as const),
      priceDisplay: (["NONE", "MRP", "MRP_PTR"].includes(String(f.get("priceDisplay"))) ? f.get("priceDisplay") : "MRP") as "NONE" | "MRP" | "MRP_PTR",
      themeColor: HEX.test(theme) ? theme : "#0f766e",
      logoMediaId,
      whatsapp: str(f, "whatsapp"), email: str(f, "email"), addressHi: str(f, "addressHi"),
      city: str(f, "city"), pincode: str(f, "pincode"),
      mapEmbedUrl: (() => { const m = str(f, "mapEmbedUrl"); return m && m.startsWith("https://www.google.com/maps") ? m : null; })(),
      latitude: numOrNull(f, "latitude"), longitude: numOrNull(f, "longitude"),
      openingHours: anyHours ? hours : {},
      siteUrl: siteUrl?.replace(/\/$/, "") ?? null,
      developerCredit: str(f, "developerCredit"), developerUrl: str(f, "developerUrl"),
      googleSheetCsvUrl: sheet, alertEmails: str(f, "alertEmails"),
      limitedStockAt: Math.max(0, Math.min(1000, numOrNull(f, "limitedStockAt") ?? 10)),
      disclaimer: str(f, "disclaimer"), disclaimerHi: str(f, "disclaimerHi"),
      grievanceOfficer: str(f, "grievanceOfficer"), grievanceEmail: str(f, "grievanceEmail"), grievancePhone: str(f, "grievancePhone"),
      profileUpdatedAt: new Date(),
    };
    const after = await prisma.settings.update({ where: { id: 1 }, data });
    await audit(user, "update", "Settings", { entityId: "1", summary: "Pharmacy profile updated", before, after });
  } catch (e) {
    redirect(`/admin/settings?error=${encodeURIComponent(errMsg(e))}`);
  }
  revalidatePath("/", "layout");
  redirect("/admin/settings?saved=1");
}
