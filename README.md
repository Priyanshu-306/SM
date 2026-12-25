# PharmaSite: compliance-ready pharmacy website template

A reusable, mobile-first website and admin panel for retail and hospital pharmacies in Uttar Pradesh.
It is built around the **reported UP FSDA pharmacy website directions (order dated 1 Oct 2026, effective 1 Nov 2026)**.
Each pharmacy client gets **its own copy** (its own Vercel project and its own database).

> **Important:** this software helps a pharmacy *prepare* for the reported disclosure requirements. It does not
> guarantee compliance. Each pharmacy should confirm the current official requirements with its district drug
> inspector. The site is a **disclosure** website, not an online medicine store: customers can enquire or reserve
> for pickup, but there is no online payment or delivery.

## What the public website shows

| Requirement (reported) | Where |
| --- | --- |
| Pharmacy / firm name, drug licence no., licence holder, premises address | `/license`, footer on every page, home trust card |
| Appointed pharmacist name, registration no., **photograph** | `/pharmacists`, footer, home |
| **Weekly** medicine stock information | `/medicines` (search, filters, "updated on" timestamp) and `/medicines/history` (public archive of every weekly publication) |
| Website address + **QR code** at the counter | Admin → *QR counter poster* (printable A4/A5, Hindi + English) |
| Hospital pharmacies: Manufacturer, Brand, Generic, **PTR**, **PTC** | `/price-disclosure` (+ CSV download). Turned on by setting the pharmacy type to *Hospital* |

Extras: Hindi/English toggle · opening hours with an "Open now" badge · Google Map · sticky Call / WhatsApp / Directions bar
on mobile · "Ask on WhatsApp", "Reserve for pickup" and "Notify me when back in stock" buttons · in-stock alternatives with the same salt ·
privacy, terms and grievance pages · schema.org `Pharmacy` data, sitemap and robots.

## Admin panel (`/admin`)

- **Dashboard**: compliance checklist (red/green per required item), stock age warning, licence-expiry countdown,
  "searched but not found" demand insights, latest customer requests.
- **Import & publish stock**: upload an Excel/CSV stock report from any billing software (Marg, GoFrugal, Busy, Tally…)
  or pull from a Google Sheet → automatic column matching → validation preview with errors highlighted → **Publish**.
  Every publication is time-stamped and archived publicly.
- **Medicines**: search, quick quantity edits, add/edit/delete, "publish current list" after manual changes.
- **Licences**, **Pharmacists** (with photo upload), **Pharmacy profile** (all public details, theme colour, logo,
  pharmacy type, price display, hours, map, Google Sheet link, developer credit).
- **Customer requests**: reservations, notify-me and contact messages, with one-tap WhatsApp replies. Customers waiting for a medicine that is back in stock are highlighted.
- **Users & roles**: Owner / Pharmacist / Staff. **Audit log** of every change (who, what, when, before/after).
- **Daily reminder email** (Vercel Cron + Resend) when stock is more than 7 days old, a licence is expiring, or required info is missing.

| Role | Can do |
| --- | --- |
| Owner | Everything, including profile, users and audit log |
| Pharmacist | Licences, pharmacists, import/publish stock, delete medicines |
| Staff | Medicines (edit and quantities), customer requests, QR poster |

## Tech stack

Next.js 15 (App Router, Server Actions) · TypeScript · Tailwind CSS v4 · PostgreSQL + Prisma · Zod · jose (signed
session cookie) + bcrypt · ExcelJS + Papa Parse · qrcode · Playwright. Photos and logos are stored in the database,
so no extra storage service is needed.

## Run locally

```bash
cp .env.example .env          # fill DATABASE_URL, DIRECT_URL, AUTH_SECRET, CRON_SECRET
npm install
npx prisma migrate dev        # create tables
npm run db:seed               # fictional demo pharmacy "Sample Medicos, Lucknow" (WIPES the database)
npm run dev                   # http://localhost:3000  ·  admin: http://localhost:3000/admin
```

Demo logins (password = `SEED_ADMIN_PASSWORD`, default `ChangeMe@123`): `owner@example.com`, `pharmacist@example.com`, `staff@example.com`.

Sample stock files for trying the import: `samples/sample-stock-billing-export.xlsx` and `samples/sample-stock.csv`
(regenerate with `npm run sample:stock`).

## Tests

```bash
npm run build:local && npm run test:e2e   # 18 Playwright tests, desktop + mobile (re-seeds the DB first)
npm run lint && npm run typecheck
```

## New client?

Follow **[docs/NEW-CLIENT.md](docs/NEW-CLIENT.md)**: about 20 minutes per pharmacy.

## Demo data

All demo names, licence numbers, registration numbers and brands are **fictional**. Never publish a real pharmacy's
details without its written consent.
