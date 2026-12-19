# CaterPro Client

Frontend for **CaterPro**, a catering service management platform built with Next.js (App Router), React, and Tailwind CSS. The client serves customers, catering managers, and administrators through role-aware dashboards and a public package catalog.

## Live site

_Not deployed yet — add the production URL here once the client and API are deployed._

The matching API lives in `../caterpro-server`.

## Features

- **Home page:** hero, How It Works, Popular Categories, Why Choose CaterPro, Testimonials, and partner call-to-action sections with reveal animations.
- **Catalog:** browse and filter published catering packages, view package details, interactive image gallery, dish images, menu items, reviews, and booking form.
- **Customer dashboard:** overview, packages browser, booking history and detail (package snapshot, manager contact, payment status), pay-after-completion via SSLCommerz, review submission, transactions, profile editing.
- **Manager dashboard:** summaries, booking inbox with status workflow, package management (create/edit/publish/menu items), payments and transactions, events, business profile.
- **Admin dashboard:** platform summaries, customers and managers directories with role management, categories, packages, bookings (search/filter and admin cancellation), transactions.
- **Shared:** Better Auth email/password + optional Google sign-in, JWT bearer calls to the API, in-app notification bell, Sonner toasts, loading skeletons, empty states, error boundaries, custom 404 and unauthorized pages, responsive layout.
- **AI assistant:** optional Gemini-backed package recommendations requested through the server API (no API keys in the browser).

## npm packages

- **Framework/UI:** `next` 16.5.3, `react` 19.3.1, `react-dom` 19.3.1, `tailwindcss` 4, `tw-animate-css`, `lucide-react`, `framer-motion`, `@base-ui/react`, `shadcn`, `class-variance-authority`, `cn`
- **Forms/validation:** `react-hook-form`, `@hookform/resolvers`, `zod`
- **Auth/network/feedback:** `better-auth`, `axios`, `sonner`
- **Tooling:** `typescript`, `eslint`, `eslint-config-next`, `@tailwindcss/turbopack`, `babel-plugin-react-compiler`

## Local development

1. Start the API from `../caterpro-server` (see its README; port `5000` by default).
2. Install and configure the client:

   ```bash
   npm install
   cp .env.example .env.local
   ```

   `.env.local` values:

   ```env
   CATERPRO_API_URL=http://localhost:5000
   NEXT_PUBLIC_AUTH_BASE_URL=http://localhost:5000
   NEXT_PUBLIC_GOOGLE_AUTH_ENABLED=false
   ```

   - `NEXT_PUBLIC_AUTH_BASE_URL` is the API origin used by the Better Auth browser client and authenticated requests.
   - `CATERPRO_API_URL` is the server-side API origin used for SSR catalog fetching.
   - Set `NEXT_PUBLIC_GOOGLE_AUTH_ENABLED=true` only when Google OAuth credentials are configured on the server.
3. Run the dev server:

   ```bash
   npm run dev
   ```

Open `http://localhost:3000`.

Demo accounts can be created by running `npm run seed` in `../caterpro-server` (see the server README for details). Do not put MongoDB, SSLCommerz, Gemini, or auth secrets in client environment variables; only `NEXT_PUBLIC_*` values are exposed to the browser.

## Checks

```bash
npm run lint
npm run build
```

## Deployment

Deploy to Vercel (or any Next.js host) with:

- `NEXT_PUBLIC_AUTH_BASE_URL=https://<api-domain>`
- `CATERPRO_API_URL=https://<api-domain>`
- `NEXT_PUBLIC_GOOGLE_AUTH_ENABLED=true` only if Google OAuth is configured on the API
- Server `CLIENT_URL` must include the deployed client origin
- Both origins must be HTTPS so production `SameSite=None; Secure` auth cookies work

After deploying, add the live client URL and API URL to this README and the root README. Online payment requires server-side SSLCommerz credentials; AI recommendations require a server-side Gemini key (otherwise the API returns a catalog-grounded fallback).
