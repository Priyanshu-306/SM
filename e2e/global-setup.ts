import { execSync } from "node:child_process";

export default function globalSetup() {
  if (process.env.SKIP_SEED !== "1") execSync("npx tsx prisma/seed.ts", { stdio: "inherit" });
}
