# Booking setup guide

This site is hosted by GitHub Pages. GitHub Pages only serves static files, so it cannot run the booking API by itself. The booking form now sends requests to a small Cloudflare Worker, which sends email through Resend. Cloudflare runs the Worker when a request arrives; there is no server for you to keep running.

You need:

- A free Cloudflare account
- A free Resend account and a verified `eh-autorepair.com` sending domain
- A free Cloudflare Turnstile widget
- Node.js installed on the computer where you deploy the Worker
- Access to this repository and its `work/port-local-changes` branch

If Node.js is not installed, download and install the current LTS version from [nodejs.org](https://nodejs.org/), then close and reopen PowerShell before continuing.

Do not paste API keys or Turnstile secret keys into GitHub, this guide, or a chat. Enter them only when Wrangler prompts for them.

## Part 1: Create the Turnstile spam-protection keys

Turnstile helps stop automated spam submissions. The site key is public and goes in the website configuration. The secret key stays private in Cloudflare.

1. Sign in to the [Cloudflare dashboard](https://dash.cloudflare.com/).
2. Open **Turnstile** and choose **Add widget**.
3. Give the widget a name such as `E.H. Auto Repair booking`.
4. Choose the **Managed** widget type.
5. Add these allowed hostnames:
   - `eh-autorepair.com`
   - `www.eh-autorepair.com`
6. Save the widget.
7. Keep the page open. You will need its **Site key** and **Secret key** in later steps.

## Part 2: Check Resend email setup

The Worker sends one email to the shop and one confirmation email to the customer for each successful booking.

1. Sign in to [Resend](https://resend.com/).
2. Open **Domains** and check whether `eh-autorepair.com` is verified.
3. If it is not verified, add the DNS records Resend displays. These records verify email sending; do not remove or replace the existing website records used by GitHub Pages.
4. Open **API Keys** and create or reuse an API key with permission to send email.
5. Make sure the address `noreply@eh-autorepair.com` is allowed as a sender for the verified domain.

If you already have a working Resend key from the old booking API, you can reuse it. Do not put that key into `booking-config.js`; that file is public.

## Part 3: Deploy the Cloudflare Worker

The Worker files are in the repository's `worker` folder. This step publishes the API but does not publish or move the website.

1. Open **PowerShell**.
2. Go to the `worker` folder. If the repository is in the usual location on this computer, paste:

   ```powershell
   cd "C:\Users\arev\Desktop\E.H. auto\my-app\worker"
   ```

   If you cloned the repository somewhere else, replace that path with the folder where you saved it, followed by `\worker`.
3. Sign Wrangler in to Cloudflare:

   ```powershell
   npx wrangler login
   ```

   A browser window will open. Sign in to the Cloudflare account that owns the Turnstile widget and approve access. If `npx` asks permission to download Wrangler, answer `y`.
4. Add the Resend API key. Wrangler will prompt you to enter it securely:

   ```powershell
   npx wrangler secret put RESEND_API_KEY
   ```

5. Add the Turnstile **Secret key** (not the Site key):

   ```powershell
   npx wrangler secret put TURNSTILE_SECRET_KEY
   ```

6. Enter the shop email address that should receive booking notifications:

   ```powershell
   npx wrangler secret put COMPANY_ADMIN_EMAIL
   ```

7. Publish the Worker:

   ```powershell
   npx wrangler deploy
   ```

8. Wrangler prints a URL ending in `.workers.dev`. Copy it. The booking API address is that URL with `/api/booking` added. For example:

   ```text
   https://eh-autorepair-booking.example-account.workers.dev/api/booking
   ```

   Use the URL Wrangler actually prints; `example-account` above is only an example.

## Part 4: Save the public settings you will need

The website's public configuration contains no passwords or secret keys.

Write down these two values for the next part:

- The full Worker API address from Part 3, ending in `/api/booking`
- The Turnstile **Site key** from Part 1

## Part 5: Connect the site and publish it

The redesign and Worker code are committed on the `work/port-local-changes` branch on your computer. The form will deliberately say online booking is not configured until you fill in the two public values below.

1. In VS Code, look at the branch name in the lower-left corner. It should say `work/port-local-changes`. Do not switch to `main`.
2. Click the **Source Control** icon on the left side of VS Code.
3. If VS Code asks you to sign in to GitHub, follow the sign-in link, approve it in the browser, then return to VS Code.
4. In Source Control, click **Publish Branch**. If that button is not shown, open the `...` menu and choose **Push**. Approve any GitHub authorization prompt. This uploads the work branch; it does not change `main`.
5. On GitHub, open the repository and select the `work/port-local-changes` branch from the branch menu.
6. Open `booking-config.js` and choose **Edit this file** (the pencil icon).
7. Replace the two empty values with your Worker API address and Turnstile Site key. The file should look like this, using your real values:

   ```js
   window.EH_BOOKING_CONFIG = {
     apiUrl: "https://YOUR-WORKER-URL.workers.dev/api/booking",
     turnstileSiteKey: "YOUR-PUBLIC-TURNSTILE-SITE-KEY",
   };
   ```

8. Do not put the Resend API key or Turnstile Secret key here. Those belong only in Cloudflare Worker secrets.
9. Commit the edit directly to `work/port-local-changes`.
10. Create a pull request from `work/port-local-changes` into `main`.
11. Review the pull request and merge it.
12. Wait for GitHub Pages to publish the update. You do not need to move the website or change its GitHub Pages DNS records.

## Part 6: Test the live booking form

1. Visit `https://eh-autorepair.com` after GitHub Pages finishes publishing.
2. Go to **Contact** and submit a test request using your own email address and a valid phone number.
3. Complete the Turnstile check.
4. Confirm that the page says the request was received, the shop receives a notification, and your test email receives a confirmation.
5. Check the spam/junk folder if an email is missing.

Do not test with a real customer's personal information. Local previews can check the page design, but the live form is restricted to the two real website hostnames.

The original local work is also preserved on the separate `backup/local-work-2026-11-29` branch in the local repository.

## Free-plan limits and troubleshooting

- Cloudflare Workers Free allows up to 100,000 Worker requests per day.
- Resend Free allows up to 3,000 emails per month and 100 per day. As each booking sends two emails, the email limit is about 50 bookings per day.
- Turnstile's Free plan has unlimited challenges.
- These limits are controlled by the providers and can change. If a limit is reached, new booking emails may fail until the limit resets.
- If the form says booking is not configured, check `booking-config.js` and make sure both values are filled in.
- If the form says spam protection failed, check the Site key in `booking-config.js` and the Secret key stored in Wrangler. Both must belong to the same Turnstile widget.
- If the form reports a sending problem, check the Worker logs in Cloudflare and the email event log in Resend.
- The Worker accepts requests only from the two website hostnames configured in `worker/wrangler.toml`. If you later change the website domain, update `ALLOWED_ORIGINS` and redeploy the Worker.
