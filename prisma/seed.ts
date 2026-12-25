// Demo seed: fictional "Sample Medicos, Lucknow". Safe to show prospects.
// WARNING: wipes all data in the target database. Never run against a live client DB.
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { demoMedicines, DEMO_HOURS, avatarSvg } from "./demo-data";

const prisma = new PrismaClient();
const ADDRESS = "Shop No. 12, Sample Plaza, Demo Marg, Hazratganj, Lucknow, Uttar Pradesh – 226001";

async function main() {
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_DEMO_SEED !== "1") {
    throw new Error("Refusing to wipe a production database. Set ALLOW_DEMO_SEED=1 if this really is a demo DB.");
  }
  await prisma.$transaction([
    prisma.customerRequest.deleteMany(), prisma.searchLog.deleteMany(), prisma.stockPublication.deleteMany(),
    prisma.medicine.deleteMany(), prisma.pharmacist.deleteMany(), prisma.license.deleteMany(), prisma.media.deleteMany(),
    prisma.auditLog.deleteMany(), prisma.user.deleteMany(), prisma.settings.deleteMany(),
  ]);

  await prisma.settings.create({
    data: {
      id: 1,
      pharmacyName: "Sample Medicos",
      pharmacyNameHi: "सैंपल मेडिकोज़",
      tagline: "Genuine medicines. Registered pharmacists. Transparent information.",
      taglineHi: "असली दवाइयाँ। पंजीकृत फार्मासिस्ट। पारदर्शी जानकारी।",
      mode: "HOSPITAL",
      priceDisplay: "MRP_PTR",
      themeColor: "#0f766e",
      phone: "9000000000",
      whatsapp: "9000000000",
      email: "contact@samplemedicos.example",
      address: ADDRESS,
      addressHi: "दुकान नं. 12, सैंपल प्लाज़ा, डेमो मार्ग, हज़रतगंज, लखनऊ, उत्तर प्रदेश – 226001",
      city: "Lucknow",
      pincode: "226001",
      mapEmbedUrl: "https://www.google.com/maps?q=Hazratganj,Lucknow&output=embed",
      latitude: 26.8506,
      longitude: 80.9462,
      openingHours: DEMO_HOURS,
      siteUrl: "http://localhost:3000",
      developerCredit: "",
      grievanceOfficer: "Demo Owner",
      grievanceEmail: "grievance@samplemedicos.example",
      grievancePhone: "9000000000",
      alertEmails: "owner@example.com",
    },
  });

  const issue = new Date("2025-01-02");
  const expiry = new Date("2030-01-01");
  const authority = "Food Safety and Drug Administration, Uttar Pradesh – Office of the Assistant Commissioner (Drugs), Lucknow Division";
  await prisma.license.createMany({
    data: [
      { number: "DEMO-20-UP-0000001", type: "Drugs & Cosmetics License (Form 20)", holderName: "Demo Owner", premisesAddress: ADDRESS, issuingAuthority: authority, issueDate: issue, expiryDate: expiry, isPrimary: true, sortOrder: 0 },
      { number: "DEMO-21-UP-0000002", type: "Drugs & Cosmetics License (Form 21)", holderName: "Demo Owner", premisesAddress: ADDRESS, issuingAuthority: authority, issueDate: issue, expiryDate: expiry, sortOrder: 1 },
    ],
  });

  const pharmacists = [
    { name: "Mr. Demo Pharmacist", initials: "DP", hue: 170, reg: "DEMO/REG/000101" },
    { name: "Ms. Sample Chemist", initials: "SC", hue: 210, reg: "DEMO/REG/000202" },
  ];
  for (const [i, p] of pharmacists.entries()) {
    const svg = Buffer.from(avatarSvg(p.initials, p.hue));
    const media = await prisma.media.create({ data: { mimeType: "image/svg+xml", data: svg, size: svg.length } });
    await prisma.pharmacist.create({
      data: { name: p.name, qualification: i === 0 ? "B. Pharm" : "D. Pharm", registrationNumber: p.reg, photoMediaId: media.id, appointedFrom: new Date("2025-01-02"), sortOrder: i },
    });
  }

  const meds = demoMedicines();
  await prisma.medicine.createMany({ data: meds });

  const snapshotRows = meds.map((m) => ({ name: m.name, genericName: m.genericName, quantity: m.quantity, mrp: m.mrp }));
  const now = Date.now();
  for (let w = 3; w >= 0; w--) {
    await prisma.stockPublication.create({
      data: {
        publishedAt: new Date(now - w * 7 * 86_400_000 - 3_600_000),
        publishedBy: "Demo Owner",
        source: w % 2 ? "EXCEL" : "CSV",
        itemCount: snapshotRows.length - w * 3,
        snapshot: snapshotRows.slice(0, snapshotRows.length - w * 3),
      },
    });
  }
  await prisma.settings.update({ where: { id: 1 }, data: { stockUpdatedAt: new Date(now - 3_600_000) } });

  const pw = process.env.SEED_ADMIN_PASSWORD || "ChangeMe@123";
  await prisma.user.createMany({
    data: [
      { name: "Demo Owner", email: (process.env.SEED_ADMIN_EMAIL || "owner@example.com").toLowerCase(), passwordHash: await bcrypt.hash(pw, 10), role: "OWNER" },
      { name: "Demo Pharmacist", email: "pharmacist@example.com", passwordHash: await bcrypt.hash(pw, 10), role: "PHARMACIST" },
      { name: "Demo Staff", email: "staff@example.com", passwordHash: await bcrypt.hash(pw, 10), role: "STAFF" },
    ],
  });

  const missing = ["Dolo 650", "Insulin pen needles", "Montair LC kid", "Becosules", "Shelcal 500", "ORS orange"];
  await prisma.searchLog.createMany({
    data: Array.from({ length: 40 }, (_, k) => ({ query: missing[k % missing.length].toLowerCase(), resultCount: 0, createdAt: new Date(now - k * 3_600_000 * 5) })),
  });

  const first = await prisma.medicine.findFirst({ where: { quantity: 0 } });
  await prisma.customerRequest.createMany({
    data: [
      { kind: "RESERVE", name: "Demo Customer", phone: "9000000001", medicineName: meds[3].name, message: "Will pick up in the evening" },
      { kind: "NOTIFY", name: "Sample Patient", phone: "9000000002", medicineId: first?.id, medicineName: first?.name },
      { kind: "CONTACT", name: "Test Visitor", phone: "9000000003", message: "Do you deliver to Gomti Nagar?" },
    ],
  });

  await prisma.auditLog.create({ data: { userName: "System", action: "seed", entity: "Database", summary: "Demo data loaded" } });
  console.log(`Seeded Sample Medicos: ${meds.length} medicines. Login: ${process.env.SEED_ADMIN_EMAIL || "owner@example.com"} / ${pw}`);
}

main().finally(() => prisma.$disconnect());
