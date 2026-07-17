# ConsultHold

**The consult fee books the slot.** A paid-consult booking link for small law firms: it collects the consultation fee up front, qualifies the matter with AI, and flags the conflict check — so the attorney walks into every consult already prepped, and tire-kickers filter themselves out.

The joint-top Build Board pick (score 8): the biggest reachable list (41 Seattle firms) and the best-sourced pain — Clio's 2024 secret-shop found 48% of firms unreachable by phone, only 20% returning a missed call, and the first lawyer who answers usually wins the client.

## Run it

```
npm install
npm run dev
```

Open **http://localhost:3200**. Runs in **demo mode** with zero config — no keys needed.

- Booking page: `/b/product-demo` (also `/b/bender-law`, `/b/carroll-group`)
- Attorney intake dashboard: `/dashboard/product-demo`
- Seattle GTM plan: `/seattle`

## The loop

1. Prospect opens the booking link, describes the matter, names the other side (optional), pays the consult fee to book.
2. AI intake qualifies it → detected **practice area**, **deadline / time-sensitive / standard** urgency, a **conflict-check flag** on the opposing party, an **in-scope** check against the firm's practice areas, and a couple of questions to ask.
3. The client sees a friendly "your attorney will review this" confirmation; the attorney dashboard pins deadline matters to the top with the fee already collected and the matter summarized.

## Going real (optional)

Copy `.env.example` → `.env.local`:

- `STRIPE_SECRET_KEY` — takes a real consult fee via Stripe Checkout. Without it, checkout is skipped (demo mode).
- `OPENAI_API_KEY` (+ optional `OPENAI_MODEL`) — sharper matter intake via the model. Without it, a built-in rules engine does the job and still demos. The intake prompt is triage-only and instructed not to give legal advice.

## Structure

`src/lib` — `types`, `store` (file locally / memory on serverless), `stripe` (demo-mode fallback), `validation`, `attorneys` (seed firms + matter types), `intake` (rules + optional AI). `src/app` — `b/[slug]` booking, `booking/[id]/success`, `dashboard/[slug]`, `api/checkout`. Built on Next.js 16 + Tailwind v4, modeled on InkHold.
