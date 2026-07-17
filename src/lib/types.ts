export type ConsultStatus =
  | "pending_fee"
  | "fee_paid"
  | "confirmed"
  | "completed"
  | "cancelled";

/** How time-sensitive the matter looks. */
export type Urgency = "deadline" | "soon" | "standard";

export type Intake = {
  /** Detected practice area, e.g. "Family law". */
  area: string;
  urgency: Urgency;
  /** One-line, attorney-facing summary of the matter. */
  summary: string;
  /** Whether the matter fits the firm's stated practice areas. */
  inScope: boolean;
  scopeNote: string;
  /** Conflict-check callouts (e.g. opposing party to clear). */
  conflictFlags: string[];
  /** A couple of questions worth asking on the call. */
  suggestedQuestions: string[];
  source: "ai" | "rules";
};

export type Attorney = {
  slug: string;
  firm: string;
  attorneyName: string;
  city: string;
  neighborhood: string;
  headline: string;
  bio: string;
  tags: string[];
  /** Practice areas the firm actually takes. */
  practiceAreas: string[];
  /** The consult fee that books the slot. */
  consultFeeCents: number;
  feePolicy: string;
  phone: string;
  email: string;
  salesHook: string;
};

export type Consult = {
  id: string;
  attorneySlug: string;
  clientName: string;
  clientPhone: string;
  clientEmail: string;
  matterType: string;
  description: string;
  /** Opposing party / other side, for the conflict check. */
  opposingParty: string;
  preferredTime: string;
  status: ConsultStatus;
  consultFeeCents: number;
  intake: Intake;
  stripeSessionId?: string;
  createdAt: string;
};
