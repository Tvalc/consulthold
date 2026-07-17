import type { Attorney } from "./types";

/**
 * Seed attorneys for demos. "product-demo" is a neutral fictional firm for cold
 * pitches; the named ones mirror small Seattle firms on Tony's outreach list so
 * you can walk in and demo their own consult-booking page on a phone.
 */
export const DEMO_ATTORNEYS: Attorney[] = [
  {
    slug: "bender-law",
    firm: "Bender Law PLLC",
    attorneyName: "Intake",
    city: "Seattle",
    neighborhood: "Downtown Seattle",
    headline: "Turn a missed call into a paid, pre-qualified consult.",
    bio: "Small Seattle firm. This link replaces the Calendly-plus-PayPal scramble: the prospect books, pays the consult fee, and the matter is qualified by AI before the call — so you walk in prepped and the tire-kickers filter themselves out.",
    tags: ["Small firm", "Consult fee", "AI intake", "Conflict check"],
    practiceAreas: [
      "Business / contracts",
      "Employment",
      "Real estate",
      "Estate planning",
    ],
    consultFeeCents: 15000,
    feePolicy:
      "The consultation fee books your slot and is credited toward your engagement if you retain the firm. Reschedule with 24 hours notice.",
    phone: "(206) 555-0170",
    email: "demo@consulthold.app",
    salesHook:
      "Biggest list, cleanest pitch — 48% of firms are unreachable by phone; this is the front-door fix.",
  },
  {
    slug: "carroll-group",
    firm: "Carroll Law Group PLLC",
    attorneyName: "Intake",
    city: "Seattle",
    neighborhood: "Bellevue",
    headline: "Stop qualifying strangers for free.",
    bio: "Boutique family-and-estate practice. Paid consults are already normal here — this link collects the fee up front, runs conflict flags on the other side, and hands you an AI matter summary so no consult is a cold read.",
    tags: ["Family & estate", "Paid consults", "Conflict flags"],
    practiceAreas: [
      "Family law",
      "Divorce",
      "Estate planning",
      "Probate",
    ],
    consultFeeCents: 20000,
    feePolicy:
      "Consultation fee confirms your appointment and applies to your matter if you hire the firm. Family-law consults are confidential.",
    phone: "(425) 555-0133",
    email: "demo@consulthold.app",
    salesHook:
      "Family law lives on paid consults — show the conflict-check flag on the opposing party.",
  },
  {
    slug: "product-demo",
    firm: "Meridian Legal",
    attorneyName: "Demo Intake",
    city: "Seattle",
    neighborhood: "Seattle",
    headline: "Generic product demo — paid consult booking for any small firm.",
    bio: "Neutral fictional firm for cold pitches when you're not walking into a named practice. Use this to show the product without leaning on a real firm's brand.",
    tags: ["Product demo", "Any practice area", "Paid consult"],
    practiceAreas: [
      "Business / contracts",
      "Family law",
      "Estate planning",
      "Employment",
      "Personal injury",
      "Real estate",
    ],
    consultFeeCents: 15000,
    feePolicy:
      "Demo policy: the consultation fee books the slot and credits toward the engagement.",
    phone: "(206) 555-0100",
    email: "demo@consulthold.app",
    salesHook: "Use when you need a neutral demo, not a named firm.",
  },
];

export function getAttorney(slug: string): Attorney | undefined {
  return DEMO_ATTORNEYS.find((a) => a.slug === slug);
}

/** Matter-type options for the booking dropdown. */
export const MATTER_TYPES = [
  "Business / contracts",
  "Employment",
  "Family law",
  "Divorce",
  "Estate planning / wills",
  "Probate",
  "Real estate",
  "Personal injury",
  "Criminal / DUI",
  "Landlord / tenant",
  "Immigration",
  "Something else",
];

export function formatMoney(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(cents / 100);
}
