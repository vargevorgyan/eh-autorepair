# E.H. Auto Repair

The public website is plain HTML, CSS, and browser JavaScript in `public/`.
Next.js is retained to serve the booking API at `/api/booking`.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The root URL serves
`public/index.html`; styles, scripts, and images are also served from `public/`.

Booking requests are posted to `/api/booking` and require the existing Resend
environment variables to be configured on the server.
