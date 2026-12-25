# Setting up a new pharmacy client

About 20 minutes. You need: a GitHub account, a Vercel account and a Neon account (all have free tiers), and the
pharmacy's documents (drug licence certificate(s), pharmacist registration certificate(s) and photos, and a stock
export from their billing software).

## 1. Collect from the pharmacy

- [ ] Firm name exactly as on the licence (and in Hindi, optional)
- [ ] Every drug licence: number, type (Form 20/21…), holder name, premises address, issuing authority, issue and expiry dates
- [ ] Each appointed pharmacist: full name, qualification, registration number, council, and a clear front-facing photo
- [ ] Phone, WhatsApp number, email, opening hours, Google Maps location
- [ ] Retail store or hospital pharmacy? Should prices be shown (none / MRP / MRP + PTR)?
- [ ] Domain name (e.g. `yourpharmacy.in`)
- [ ] A stock export (Excel or CSV) from their billing software
- [ ] Written consent to publish the above

## 2. Create the database (Neon)

1. In Neon, create a project named after the pharmacy (region: **Singapore / ap-southeast-1**, the closest to India).
2. Copy two connection strings: the **pooled** one becomes `DATABASE_URL`, the **direct** one becomes `DIRECT_URL`.

## 3. Deploy (Vercel)

1. In Vercel: **Add New → Project →** import this repository. Use a separate Vercel project for each client.
2. Add these environment variables:

   | Name | Value |
   | --- | --- |
   | `DATABASE_URL` | Neon pooled URL |
   | `DIRECT_URL` | Neon direct URL |
   | `AUTH_SECRET` | a long random string (`openssl rand -hex 32`) |
   | `CRON_SECRET` | another random string |
   | `RESEND_API_KEY` | optional, for reminder emails |
   | `ALERT_FROM_EMAIL` | optional, e.g. `Pharmacy Website <alerts@yourdomain.com>` |

3. Click **Deploy**. The build runs the database migrations automatically.

## 4. Create the owner login

On your computer, in this project folder:

```bash
DATABASE_URL="<neon direct url>" DIRECT_URL="<neon direct url>" \
SEED_ADMIN_EMAIL="owner@pharmacy.in" SEED_ADMIN_PASSWORD="a-strong-password" \
PHARMACY_NAME="Pharmacy Name" npm run db:setup-client
```

This creates an empty pharmacy profile and the owner login. It does **not** add demo data.
(**Never** run `npm run db:seed` against a client database: it wipes everything.)

## 5. Fill in the admin panel

Open `https://<project>.vercel.app/admin`, sign in, and work down the **Compliance checklist** on the dashboard until
everything is green:

1. **Pharmacy profile**: name, address, phone, WhatsApp, hours, map embed link, pharmacy type, price display,
   logo, brand colour, live website address, alert emails, grievance officer, and your developer credit.
2. **Licences**: add each licence and mark one as primary.
3. **Pharmacists**: add each pharmacist with their photo.
4. **Import & publish stock**: upload the stock export, check the column matching, fix or skip error rows, then **Publish**.
5. **Users & roles**: create logins for the pharmacist and staff.

## 6. Domain and QR poster

1. Vercel → Project → **Settings → Domains** → add the pharmacy's domain and follow the DNS steps. HTTPS is automatic.
2. Update **Pharmacy profile → Live website address** to `https://the-domain`.
3. Open **QR counter poster**, print it on A4 (or save as PDF), and put it at the counter.

## 7. Weekly routine (for the pharmacy)

Every week: billing software → export the stock report → Admin → **Import & publish stock** → Publish.
If they miss a week, the owner gets a reminder email (when Resend is configured), and the dashboard turns red.

## Updating all clients

When you improve the template, push to the main branch. Every client's Vercel project redeploys automatically, and
database migrations run on deploy.
