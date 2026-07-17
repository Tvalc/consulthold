import type { Attorney, Intake, Urgency } from "./types";

/**
 * Reads the prospect's described matter and returns an attorney-facing intake:
 * detected practice area, urgency, a one-line summary, a scope check against the
 * firm's practice areas, conflict-check flags, and a couple of questions to ask.
 *
 * Runs on a rules engine with zero configuration, so the app demos with no API
 * key. If OPENAI_API_KEY is set, it upgrades to the model and falls back to
 * rules on any error — the demo never breaks.
 */

const AREA_PATTERNS: { re: RegExp; area: string }[] = [
  { re: /divorce|custody|child support|alimony|prenup|parenting plan|family/i, area: "Family law" },
  { re: /will|trust|estate|probate|inherit|power of attorney|guardianship/i, area: "Estate planning" },
  { re: /contract|business|llc|partnership|vendor|breach|non-?compete|operating agreement/i, area: "Business / contracts" },
  { re: /fired|wrongful|terminat|discriminat|harassment|wage|overtime|employ|severance/i, area: "Employment" },
  { re: /injur|accident|crash|collision|slip|fall|negligence|malpractice/i, area: "Personal injury" },
  { re: /\bdui\b|arrest|charge|criminal|police|felony|misdemeanor|assault/i, area: "Criminal / DUI" },
  { re: /landlord|tenant|evict|lease|security deposit|rent/i, area: "Landlord / tenant" },
  { re: /immigr|visa|green card|asylum|citizenship|deport/i, area: "Immigration" },
  { re: /real estate|property line|easement|closing|title|boundary/i, area: "Real estate" },
  { re: /bankrupt|debt|creditor|foreclos|chapter (7|11|13)/i, area: "Bankruptcy" },
];

const DEADLINE_PATTERNS: { re: RegExp; flag: string }[] = [
  { re: /served|summons|subpoena/i, flag: "Client was served — a response deadline is likely running" },
  { re: /court date|hearing|trial date|arraign/i, flag: "Court date mentioned — confirm the date first thing" },
  { re: /statute of limitation|deadline|respond by|due by|days to/i, flag: "A hard deadline is referenced — verify it before anything else" },
  { re: /arrested|in (jail|custody)/i, flag: "Custody/arrest mentioned — time-critical" },
  { re: /eviction notice|pay or vacate|notice to quit/i, flag: "Eviction notice — short statutory clock" },
];

const SOON_PATTERNS: RegExp[] = [
  /\bsoon\b|urgent|as soon as|time.?sensitive|this week|right away|asap/i,
];

const QUESTIONS: Record<string, string[]> = {
  "Family law": [
    "Are there minor children, and is there a current parenting plan?",
    "Has anything been filed or served yet?",
  ],
  "Estate planning": [
    "Any existing will or trust, and roughly the size of the estate?",
    "Is this planning ahead, or is a probate already open?",
  ],
  "Business / contracts": [
    "Is there a signed agreement, and who are the parties?",
    "Is this a dispute, or drafting/review before signing?",
  ],
  Employment: [
    "Are you still employed there, and is anything in writing?",
    "Any deadlines from an agency (EEOC / L&I) already running?",
  ],
  "Personal injury": [
    "When did it happen, and have you spoken to any insurer?",
    "Any medical treatment so far?",
  ],
  "Criminal / DUI": [
    "What are the charges and the next court date?",
    "Have you spoken to police or made any statement?",
  ],
  "Landlord / tenant": [
    "What does the notice say, and what's the date on it?",
    "Is rent currently paid or in dispute?",
  ],
  "Real estate": [
    "Is there a signed purchase agreement or a recorded document?",
    "Who else is a party to this?",
  ],
};

function detectArea(matterType: string, description: string): string {
  const text = `${matterType} ${description}`;
  for (const { re, area } of AREA_PATTERNS) {
    if (re.test(text)) return area;
  }
  return matterType || "General";
}

function firstWord(s: string): string {
  return s.toLowerCase().replace(/[^a-z ]/g, "").split(/\s+/)[0] ?? "";
}

function checkScope(
  area: string,
  matterType: string,
  attorney: Attorney,
): { inScope: boolean; scopeNote: string } {
  const targets = [area, matterType].map(firstWord).filter(Boolean);
  const inScope = attorney.practiceAreas.some((pa) => {
    const paWord = firstWord(pa);
    return targets.some((t) => t === paWord || pa.toLowerCase().includes(area.toLowerCase()));
  });
  return {
    inScope,
    scopeNote: inScope
      ? `In ${attorney.firm}'s practice areas`
      : `Looks outside the firm's listed areas (${attorney.practiceAreas.join(", ")}) — confirm or refer`,
  };
}

function ruleIntake(
  matterType: string,
  description: string,
  opposingParty: string,
  attorney: Attorney,
): Intake {
  const area = detectArea(matterType, description);
  const { inScope, scopeNote } = checkScope(area, matterType, attorney);

  const conflictFlags: string[] = [];
  let urgency: Urgency = "standard";

  for (const { re, flag } of DEADLINE_PATTERNS) {
    if (re.test(description)) {
      urgency = "deadline";
      conflictFlags.push(flag);
    }
  }
  if (urgency !== "deadline" && SOON_PATTERNS.some((re) => re.test(description))) {
    urgency = "soon";
  }

  if (opposingParty.trim()) {
    conflictFlags.unshift(`Run a conflict check: "${opposingParty.trim()}"`);
  }
  if (!inScope) {
    conflictFlags.push(scopeNote);
  }

  const clipped =
    description.length > 130 ? `${description.slice(0, 127).trim()}…` : description;
  const summary = `${area}: ${clipped}`;

  return {
    area,
    urgency,
    summary,
    inScope,
    scopeNote,
    conflictFlags,
    suggestedQuestions: QUESTIONS[area] ?? [
      "What outcome are you hoping for?",
      "Are there any dates or deadlines involved?",
    ],
    source: "rules",
  };
}

async function aiIntake(
  matterType: string,
  description: string,
  opposingParty: string,
  attorney: Attorney,
): Promise<Intake | null> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return null;
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

  const prompt = `You are an intake specialist for a small law firm. A prospective client requested a paid consultation. Do NOT give legal advice; only triage the matter.
Firm practice areas: ${attorney.practiceAreas.join(", ")}
Matter type selected: ${matterType}
Client's description: ${description}
Opposing party / other side: ${opposingParty || "(not provided)"}

Return STRICT JSON only, no prose:
{"area":"detected practice area","urgency":"deadline|soon|standard","summary":"one attorney-facing line","inScope":true|false,"scopeNote":"short note on fit","conflictFlags":["conflict-check or deadline callouts"],"suggestedQuestions":["2-3 questions to ask on the call"]}
Rules: served/court date/statute deadline/arrest/eviction notice => "deadline". If an opposing party is named, the first conflictFlag must be to run a conflict check on that name. inScope is false if the matter is clearly outside the firm's listed practice areas.`;

  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0,
        response_format: { type: "json_object" },
        messages: [{ role: "user", content: prompt }],
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const raw = data?.choices?.[0]?.message?.content;
    if (!raw) return null;
    const p = JSON.parse(raw);
    const urgency: Urgency = ["deadline", "soon", "standard"].includes(p.urgency)
      ? p.urgency
      : "standard";
    return {
      area: String(p.area || matterType).slice(0, 60),
      urgency,
      summary: String(p.summary || `${matterType}: ${description}`).slice(0, 200),
      inScope: Boolean(p.inScope),
      scopeNote: String(p.scopeNote || "").slice(0, 160),
      conflictFlags: Array.isArray(p.conflictFlags)
        ? p.conflictFlags.slice(0, 5).map(String)
        : [],
      suggestedQuestions: Array.isArray(p.suggestedQuestions)
        ? p.suggestedQuestions.slice(0, 4).map(String)
        : [],
      source: "ai",
    };
  } catch {
    return null;
  }
}

export async function intakeMatter(
  matterType: string,
  description: string,
  opposingParty: string,
  attorney: Attorney,
): Promise<Intake> {
  const ai = await aiIntake(matterType, description, opposingParty, attorney);
  return ai ?? ruleIntake(matterType, description, opposingParty, attorney);
}

export function urgencyLabel(u: Urgency): string {
  return u === "deadline" ? "Deadline" : u === "soon" ? "Time-sensitive" : "Standard";
}
