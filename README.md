# CrowdSec Detection Block Page

A lightweight static website informing visitors that their request has been blocked by CrowdSec detection. Designed to be hosted on GitHub and deployed automatically to Cloudflare Pages.

## Deploy to Cloudflare Pages via GitHub

1. Push this repository to GitHub.
2. In the Cloudflare Dashboard, open **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Select your repository and configure the build settings:
   - **Framework preset**: `None` (or `React (Vite)` if listed)
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
4. Click **Save and Deploy**.

Cloudflare Pages automatically detects `functions/[[path]].ts` and serves the block page with an **HTTP 403 Forbidden** status code for all page routes while allowing static CSS/JS assets under `/assets/` to load with `200 OK`.

## Optional URL Query Parameters

If your CrowdSec bouncer or Cloudflare rule redirects blocked traffic to this page, you can append optional query parameters to display additional context:

- `?ip=203.0.113.42` — Displays the blocked client IP address.
- `?ray=8f12ab34cd56ef78` (or `?id=...`) — Displays a reference or Cloudflare Ray ID.
- `?reason=crowdsecurity/http-probing` — Displays the triggered CrowdSec scenario.
