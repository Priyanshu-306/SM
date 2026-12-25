// New client setup: creates the settings row and the first OWNER login. Adds NO demo data.
// Usage: SEED_ADMIN_EMAIL=... SEED_ADMIN_PASSWORD=... PHARMACY_NAME="..." npm run db:setup-client
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.SEED_ADMIN_EMAIL?.toLowerCase().trim();
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!email || !password || password.length < 8) throw new Error("Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD (min 8 chars).");

  const existing = await prisma.settings.findUnique({ where: { id: 1 } });
  if (!existing) {
    await prisma.settings.create({
      data: {
        id: 1,
        pharmacyName: process.env.PHARMACY_NAME || "Your Pharmacy Name",
        phone: process.env.PHARMACY_PHONE || "0000000000",
        address: "Update the licensed premises address in Admin → Pharmacy Profile",
        openingHours: {},
      },
    });
    console.log("Created settings row.");
  } else {
    console.log("Settings already exist – left unchanged.");
  }

  const user = await prisma.user.upsert({
    where: { email },
    update: { passwordHash: await bcrypt.hash(password, 10), role: "OWNER", isActive: true },
    create: { email, name: process.env.SEED_ADMIN_NAME || "Owner", passwordHash: await bcrypt.hash(password, 10), role: "OWNER" },
  });
  console.log(`Owner login ready: ${user.email}`);
}

main().finally(() => prisma.$disconnect());
