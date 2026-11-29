# E.H. Auto Repair

Static HTML/CSS/JS site for [eh-autorepair.com](https://eh-autorepair.com), converted from the Next.js app for GitHub Pages. The current design includes responsive service and contact sections, plus nine multi-image project galleries.

## Stack

- HTML, CSS, JavaScript (no build step)
- Hosted on GitHub Pages from `main` branch root
- Site images are stored in `assets/`; project gallery photos are in `assets/projects/`.

## Local preview

```bash
python3 -m http.server 8080
```

Open `http://localhost:8080`.

The booking form posts to `/api/booking`. GitHub Pages does not run API routes, so live booking submissions require a compatible backend endpoint.

## Custom domain

`CNAME` is set to `eh-autorepair.com`.

## QR code

`assets/eh-autorepair-qr.png` — links directly to `https://eh-autorepair.com` with logo in the center.
