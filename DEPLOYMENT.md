# Real Service Center — Vercel Production Deployment Guide

This guide documents the Vercel serverless deployment setup for the Real Service Center TOTO spare parts catalog, enquiry portal, admin moderation dashboard, and Gemini AI assistant.

---

## 1. Architecture Overview

- **Frontend (Static CDN):** React 19 + Vite 6 + Tailwind CSS v4 compiled into `dist/` via `npm run build:client`. All 513 genuine TOTO catalog products and all product images (`public/assets/aistudio/` and `public/products/`) are served from Vercel's edge CDN on the same origin as `/api/*`.
- **Backend API (Vercel Serverless Function):** `api/index.ts` exports a handler that delegates every `/api/*` request to the existing Express application exported from `server.ts` **without** calling `app.listen()`.
- **Local Development:** `npm run dev` still runs `tsx server.ts` directly, launching Express + Vite middleware mode on `http://localhost:3000`.
- **Database:** MongoDB Atlas (`realservicecenter`) via Mongoose with global connection caching (`globalThis.__realServiceCenterMongooseCache`), serverless pool sizing (`maxPoolSize: 5`, `minPoolSize: 0`), and automatic TTL indexes for sessions and login rate limits.
- **Collections Preserved:** `enquiries`, `reviews`, `counters`, `admin_accounts`, `admin_sessions`, plus the new TTL-backed `admin_login_rate_limits` collection created automatically on first failed login attempt.

---

## 2. Local Development Commands

```bash
# Install dependencies
npm install

# Run local Express + Vite dev server on http://localhost:3000
npm run dev

# TypeScript type-check (no emit)
npm run lint

# Build frontend only (exact command used by Vercel)
npm run build:client

# Build full local production bundle (frontend + dist/server.cjs)
npm run build

# Run local compiled production server
npm start
```

> **Security note:** Vercel intentionally runs `npm run build:client` (NOT `npm run build`) so `dist/server.cjs` and `dist/server.cjs.map` are never uploaded to Vercel's public static CDN output directory.

---

## 3. Vercel Deployment Configuration (`vercel.json`)

- **Framework Preset:** `vite`
- **Build Command:** `npm run build:client`
- **Output Directory:** `dist`
- **Serverless Function:** `api/index.ts` (`maxDuration: 30`, `memory: 1024`)
- **Rewrites:**
  - `/api/(.*)` → `/api/index`
  - All non-API, non-asset routes → `/index.html` (SPA deep links & browser refreshes)

All frontend `fetch()` calls use relative paths (`/api/...`), so frontend and backend share the exact same deployed origin with no hardcoded `localhost` URLs and no wildcard CORS headers.

---

## 4. Required Environment Variables

Configure these in **Vercel Project Settings → Environment Variables** (never commit `.env` or paste real secrets into Git):

| Variable | Required | Scope | Purpose |
|---|---|---|---|
| `MONGODB_URI` | **Yes** | Server-only (Production & Preview) | MongoDB Atlas SRV connection string for database `realservicecenter`. Never prefix with `VITE_`. |
| `GEMINI_API_KEY` | Optional (Recommended) | Server-only (Production & Preview) | Google Gemini API key for `/api/assistant/chat` and `/api/assistant/identify-photo`. Falls back to the catalog rule engine if unset or timed out (25s guard). |
| `ADMIN_USERNAME` | Optional | Server-only | Overrides the MongoDB admin username when `ADMIN_PASSWORD` is also set (defaults to `admin`). |
| `ADMIN_PASSWORD` | Optional | Server-only | When set, overrides any database-stored admin account and disables the one-time setup endpoint (`403`). |

Keep `.env` excluded from Git (already enforced by `.gitignore` via `.env*` with `!.env.example`).

---

## 5. MongoDB Atlas Network Access

Because Vercel serverless functions execute from dynamic outbound IP addresses:

1. In **MongoDB Atlas → Network Access**, allow outbound connections from Vercel (either `0.0.0.0/0` with a strong database user password and TLS enforced, or a static egress IP / VPC peering add-on if available on your plan).
2. Ensure your Atlas database user has least-privilege read/write access limited to the `realservicecenter` database (`readWrite@realservicecenter`).
3. Do **not** drop, reset, or rename existing collections.

---

## 6. Connecting GitHub to Vercel (When Ready)

1. Push your reviewed repository to GitHub (confirm `.env` is **not** staged with `git status`).
2. In Vercel, click **Add New → Project** and import your GitHub repository.
3. Vercel will automatically read `vercel.json` (`framework: vite`, `buildCommand: npm run build:client`, `outputDirectory: dist`).
4. Add the environment variables from Section 4 in Vercel Project Settings before triggering the first production deploy.
5. After deployment completes, verify:
   - `GET https://<your-domain>/api/health/db` returns `verified: true` for `realservicecenter`.
   - `GET https://<your-domain>/api/catalog/validation-report` returns `513` valid products.
   - Protected routes such as `GET https://<your-domain>/api/enquiries` return HTTP `401`.
   - Admin sign-in, moderation, logout, and SPA refresh routes work on the live HTTPS domain.

---

## 7. Production Security Considerations & Known Limitations

- **Brute-force protection:** Login rate limiting (`5` failed attempts per `15` minutes per IP and username) is now persisted in MongoDB (`admin_login_rate_limits`) with a TTL auto-cleanup index, so limits survive cold starts and apply across concurrent Vercel instances.
- **Session security:** Admin bearer tokens are 32-byte `base64url` random secrets kept strictly in React memory (`useState`, never `localStorage`/`sessionStorage`). Only SHA-256 hashes are persisted in `admin_sessions` with 8-hour expiration.
- **Security headers:** Express sets `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, disables `X-Powered-By`, and trusts the first proxy hop (`trust proxy: 1`). `X-Frame-Options` is intentionally omitted to avoid breaking iframe preview environments.
- **Serverless payload size limit:** Vercel serverless functions enforce a **4.5 MB** maximum request body size on Hobby/Pro plans. Large base64-encoded photo attachments sent to `POST /api/enquiries` or `POST /api/assistant/identify-photo` exceeding ~3 MB raw (4.5 MB base64) will be rejected by Vercel before reaching Express. If high-resolution photo uploads are required in production, migrate uploads to external object storage (e.g., Vercel Blob, Cloudinary, or AWS S3) in a future phase.
- **In-memory session persistence on refresh:** Refreshing the browser tab clears React memory and prompts the admin to sign in again (intentional XSS/storage-theft mitigation).
- **Gemini execution timeout:** Gemini API calls are wrapped in a 25-second timeout (`GEMINI_TIMEOUT_MS`) inside the 30-second Vercel function limit so slow upstream responses fall back gracefully to the catalog diagnostic engine rather than causing a 504 error.
- **Static bundle note:** `public/assets/aistudio/` and `public/products/` total ~66 MB in `dist/`. Vercel serves these from CDN; no local filesystem writes occur at runtime.
- **Pre-existing `EnquiryModal.tsx` note (identified in prior diagnostic):** If a user opens the quotation modal with zero parts selected (`items.length === 0`), the Submit Quotation Request button remains disabled with no inline hint. This was left unchanged per Phase 3 scope.
