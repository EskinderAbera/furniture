# Furniture House: order management POC

A clickable proof of concept for the Furniture House order management system, built from the BRD and the UI/UX design brief. It has no backend: sample data loads on first visit and every change is saved in the browser's localStorage. Use **Reset demo** in the top bar to start over.

Built with React 19, Vite, Tailwind CSS 4, React Router (hash routing, so it works on GitHub Pages) and lucide icons.

## Run locally

```bash
npm install
npm run dev
```

## Deploy to GitHub Pages

1. Create an empty GitHub repository and push this folder to its `main` branch.
2. In the repository, go to **Settings → Pages → Build and deployment** and set **Source** to **GitHub Actions**.
3. Each push to `main` runs `.github/workflows/deploy.yml` and publishes to `https://<user>.github.io/<repo>/`.

Because of `base: './'` and the hash router, it works under any repository name.

## What's covered

| Brief priority | Screen | Status |
| --- | --- | --- |
| P0 | Catalogue, categories, search, sort, product detail, unavailable product | Done |
| P0 | Configurator: as-is / predefined / custom design, live door drawing, live price | Done |
| P0 | Measurements (max 2.16 m), customer KYC, separate order location, location pin | Done |
| P0 | Review, optional payment (later / booking / full), submit, order reference | Done |
| P0 | Seller dashboard, order list (table on desktop, cards on mobile), order detail, confirm / clarify | Done |
| P1 | Custom photo upload (1–20), design draft, customer approve / request changes | Done |
| P1 | Measurement scheduling and recording, customer confirmation | Done |
| P1 | Manufacturing stages, quality check, final payment, delivery tracking | Done |
| P1 | Installer queue and completion | Done |
| P2 | Admin: products, designs, colors, key types, pricing rules, transport zones, users, SMS templates, reports (CSV export), activity log | Done (simplified) |

Business rules implemented: quantity starts at 1, transport free from 6 units, quantity discount from 10, height capped at 2.16 m, customer and order addresses stored separately, installation priced separately, payment optional at submission, seller confirmation required, custom designs need customer approval, and manufacturing cannot start before measurement is confirmed. All 31 BRD order statuses are modelled in `src/lib/workflow.ts`.

## Suggested demo script (about 7 minutes)

1. **Home.** Click the color swatches and design names under the door. The drawing updates live.
2. **Configure a door.** Open *Design a door*, pick *Our designs → Half glass*, enter a height of 230 cm to show the validation, then 205.
3. **Options.** Choose Mahogany, Left-hand and Digital keypad. Raise the quantity to 6 to show free transport.
4. **Details.** Turn off *Same as my address* to show a separate order location, then share a location pin.
5. **Review and pay.** Pick the booking payment and submit. Point out the order reference and the next steps.
6. **Seller.** Use *View as → Seller*, open the new order and click *Start review*, then *Confirm order*. The order moves on to measurement.
7. **Hand-offs.** Switch to Measurement, then back to Seller, to show each role's queue and actions. On customer steps, *Simulate customer* stands in for the customer.
8. **Custom design approval.** As the customer, open *My orders → FH-2611-1041* and approve the design, or ask for changes.
9. **Admin.** Use *View as → Super admin → Pricing and transport*, change the glass fee or a zone fee, then reopen the configurator to see the new price.

## Not in the POC

Real authentication, a database, SMS/WhatsApp integration, a payment gateway, maps, file storage and multi-item carts. All of these are mocked in the browser.
