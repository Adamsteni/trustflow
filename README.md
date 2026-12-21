# TrustFlow

TrustFlow is a polished, dark-mode escrow and payment management dashboard built as a front-end demonstration. It simulates sign-in/sign-up, deal creation, deal tracking, milestone progress, transaction review, notifications, and global search using mock/local data only.

> **Important:** TrustFlow is a simulated escrow application. It does **not** process real payments, connect to payment gateways, provide real authentication, or call external APIs. Accounts, sessions, deals, transactions, notifications, and milestone actions are demonstration data stored locally in the browser.

## Key Features

- **Mock sign-in and sign-up** with a client-side session, demo account shortcut, validation, and sign-out.
- **Dark fintech dashboard shell** with collapsible desktop sidebar and responsive mobile drawer.
- **Overview dashboard** with stat cards, recent transactions, recent deals, deal progress, and quick actions.
- **Create Deal** multi-step form with inline validation, review step, unique deal IDs, and simulated confirmation.
- **My Deals & Deal Management** with:
  - Summary cards (Total, Active, Pending, Completed).
  - Search, status/date filters, sorting, and empty states.
  - View details, edit, and cancel pending/awaiting-payment deals.
  - Current milestone display and tracking links.
- **Milestones & Deal Tracking** with:
  - Seven-stage timeline: Deal Created → Payment Awaited → Payment Confirmed → Work/Delivery → Buyer Confirmation → Funds Released → Deal Completed.
  - Sequenced simulated actions and automatic deal status updates.
  - Responsive timeline with per-milestone status, dates, and responsible participants.
- **Transactions** with search, status/date/amount filters, sorting, pagination, and detail modals.
- **Notifications** generated automatically by real app events (deal created/updated/cancelled, milestone confirmations/payments/releases), with unread count, filters, mark-read, mark-all-read, and clear actions.
- **Global Search** across deals, transactions, buyers, sellers, deal IDs, and transaction IDs, with grouped results and keyboard navigation.
- **Settings** page with locally saved profile, notification, and demo security preferences.
- **Local persistence** for deals (including milestones/updates), notifications, and settings via `localStorage`.

## Technology Stack

- Next.js 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS
- Lucide React
- ESLint

No backend, database, authentication provider, payment gateway, or external API is used.

## Screenshots

Screenshots can be added here after running the app locally:

- **Sign in:** `http://localhost:3000/sign-in`
- **Sign up:** `http://localhost:3000/sign-up`
- **Dashboard overview:** `http://localhost:3000/`
- **My Deals:** `http://localhost:3000/deals`
- **Create Deal:** `http://localhost:3000/deals/create`
- **Deal Tracking:** `http://localhost:3000/deals/tracking`
- **Transactions:** `http://localhost:3000/transactions`
- **Settings:** `http://localhost:3000/settings`

> Suggested screenshot workflow: run `npm run dev`, open each route at a desktop viewport (1440×900) and a mobile viewport (390×844), then save images under `public/screenshots/` and reference them here.

## Installation

```bash
git clone https://github.com/Adamsteni/trustflow.git
cd trustflow
npm install
```

## Development Setup

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). You will be redirected to the sign-in page. Use the **Use the demo account** shortcut, or enter:

```text
Email:    john@trustflow.app
Password: demo1234
```

You can also create a new mock account at `/sign-up`. Sign out from the bottom of the sidebar.

Available scripts:

```bash
npm run dev      # start development server
npm run lint     # run ESLint
npm run build    # create static export in out/
npx serve out    # preview the static export locally
npx tsc --noEmit # TypeScript type-check only
```

## Environment Variables

No environment variables or secrets are required for this simulated application. Do not commit `.env` files; `.env*` entries are already ignored in `.gitignore`.

## Project Structure

```text
src/
  app/
    (dashboard)/
      layout.tsx                 # providers + dashboard shell
      page.tsx                   # overview dashboard
      deals/
        page.tsx                 # My Deals + management
        create/page.tsx          # Create Deal flow
        tracking/page.tsx        # Milestones + deal tracking
      transactions/page.tsx      # transaction history
      settings/page.tsx          # local demo settings
    sign-in/page.tsx             # mock sign-in
    sign-up/page.tsx             # mock sign-up
    globals.css                  # dark theme tokens/base styles
    layout.tsx                   # root metadata/fonts
  components/
    auth/                        # auth shell/form + dashboard route guard
    dashboard/                   # stat cards, recent deals/transactions, quick actions
    deals/                       # deal details, edit modal, timeline
    layout/                      # sidebar, topbar, dashboard shell
    transactions/                # transaction history + details
    ui/                          # shared UI primitives (Badge)
  lib/
    deals-store.tsx              # shared deals state + notifications + localStorage
    mock-data.ts                 # mock deals/stats seed data
    milestones.ts                # milestone templates/order/transition logic
    notifications-store.tsx      # notifications state + localStorage
    transaction-data.ts          # mock transaction history
    utils.ts                     # formatting helpers
  types/
    index.ts                     # shared TypeScript types
```

## Data & Persistence

- Mock accounts are stored in `localStorage` (`trustflow-auth-accounts-v1`) with a non-cryptographic demo password hash. This is **not** secure authentication.
- The active demo session is stored in `localStorage` (`trustflow-auth-session-v1`) and gates dashboard routes client-side.
- Deals, milestones, deal edits, and cancellations are stored in React state and persisted to `localStorage` (`trustflow-deals-v1`).
- Notifications and their read/unread status are persisted to `localStorage` (`trustflow-notifications-v1`).
- Settings are persisted to `localStorage` (`trustflow-settings-v1`).
- Transactions are seeded mock data from `src/lib/transaction-data.ts`.
- LocalStorage reads/writes are guarded and hydrated client-side to avoid SSR/Next.js hydration issues.

## Deployment (GitHub Pages)

This project is configured as a fully static Next.js export for GitHub Pages:

1. Push to `master` (or run the **Deploy to GitHub Pages** workflow manually).
2. The workflow in `.github/workflows/deploy-pages.yml` runs `npm ci`, builds with `GITHUB_PAGES=true`, and publishes the `out/` folder.
3. In GitHub repo **Settings → Pages**, set **Source** to **GitHub Actions** (if not already configured).
4. The site will be available at `https://Adamsteni.github.io/trustflow/` (project pages path is derived from the repo name during CI).

Notes:
- `next.config.ts` uses `output: "export"`, `trailingSlash: true`, and a CI-only `basePath`/`assetPrefix` so links/assets work under `/trustflow/`.
- `cacheComponents` and `partialPrefetching` are disabled because they are not supported with static exports.
- No environment variables or secrets are required.

Verify locally before deploying:

```bash
npm install
npm run lint
npx tsc --noEmit
npm run build
```

> When using `output: "export"`, use a static file server for `out/` (for example `npx serve out`) instead of `npm start`.

## Future Improvements

- Add a real backend/database and authenticated multi-user workspaces.
- Connect real escrow/payment providers with webhooks and audit logs.
- Add dedicated detail routes for deals and transactions instead of query-param/modal views.
- Add role-based milestone permissions (buyer/seller/platform) and email/SMS notification delivery.
- Add charts/reporting, document uploads, and richer transaction-milestone relationships.
- Add automated unit/integration/e2e tests and CI.

## Disclaimer

TrustFlow is for demonstration/learning purposes only. It is not a financial product, does not hold funds, and should not be used for real escrow or payment processing.
