# E.H. Auto Repair

Static HTML/CSS/JS site for [eh-autorepair.com](https://eh-autorepair.com), converted from the Next.js app for GitHub Pages. The current design includes responsive service and contact sections, plus nine multi-image project galleries.

## Stack

- HTML, CSS, JavaScript (no build step)
- Hosted on GitHub Pages from `main` branch root
- Site images are stored in `assets/`; project gallery photos are in `assets/projects/`.
- Booking requests are handled by a Cloudflare Worker and emailed through Resend.

## Local preview

```bash
npx --yes http-server . -p 8080
```

Open `http://localhost:8080`. This is for previewing the page; the live booking form should be tested on the deployed website after setup.

The booking form uses a Cloudflare Worker and Resend; GitHub Pages remains the static-site host. See [BOOKING_SETUP.md](./BOOKING_SETUP.md) for the setup steps.

## Custom domain

`CNAME` is set to `eh-autorepair.com`.

## QR code

`assets/eh-autorepair-qr.png` — links directly to `https://eh-autorepair.com` with logo in the center.
