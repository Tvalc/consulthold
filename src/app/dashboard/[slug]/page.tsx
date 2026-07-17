import Link from "next/link";
import { notFound } from "next/navigation";
import { getAttorney, formatMoney } from "@/lib/attorneys";
import { listConsultsByAttorney } from "@/lib/store";
import { urgencyLabel } from "@/lib/intake";
import type { Urgency } from "@/lib/types";

export const dynamic = "force-dynamic";

const URGENCY_RANK: Record<Urgency, number> = {
  deadline: 0,
  soon: 1,
  standard: 2,
};

function daysAgo(iso: string): string {
  const d = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  if (d <= 0) return "today";
  if (d === 1) return "yesterday";
  return `${d} days ago`;
}

export default async function DashboardPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const attorney = getAttorney(slug);
  if (!attorney) notFound();

  const consults = (await listConsultsByAttorney(slug)).sort((a, b) => {
    const r =
      URGENCY_RANK[a.intake.urgency] - URGENCY_RANK[b.intake.urgency];
    if (r !== 0) return r;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const booked = consults.filter(
    (c) => c.status === "fee_paid" || c.status === "confirmed",
  );
  const feeTotal = booked.reduce((s, c) => s + c.consultFeeCents, 0);
  const deadlines = consults.filter(
    (c) => c.intake.urgency === "deadline",
  ).length;

  return (
    <div className="page-shell wide">
      <p className="page-kicker">Intake · {attorney.firm}</p>
      <h1 className="page-title">Paid, pre-qualified consults</h1>
      <p className="page-sub">
        Every consult arrives with the fee already collected and the matter
        already qualified — practice area, deadlines, and a conflict-check flag.
        Deadline matters are pinned to the top.
      </p>

      <div className="dash-summary">
        <div className="stat">
          <b>{booked.length}</b>
          <span>Consults booked</span>
        </div>
        <div className="stat">
          <b>{formatMoney(feeTotal)}</b>
          <span>Fees collected</span>
        </div>
        <div className="stat">
          <b>{deadlines}</b>
          <span>Deadline matters</span>
        </div>
      </div>

      {consults.length === 0 ? (
        <div className="empty">
          <p>No consults booked yet.</p>
          <p className="muted" style={{ fontSize: "0.9rem" }}>
            Take one for a spin:{" "}
            <Link href={`/b/${attorney.slug}`}>open the booking page →</Link>
          </p>
        </div>
      ) : (
        consults.map((c) => (
          <article key={c.id} className={`job-card ${c.intake.urgency}`}>
            <div className="job-top">
              <span className="who">
                {c.clientName} · {c.intake.area}
              </span>
              <span className={`pill ${c.intake.urgency}`}>
                {urgencyLabel(c.intake.urgency)}
              </span>
            </div>
            <p className="job-meta">
              {c.matterType} · {c.clientPhone} · {c.clientEmail} ·{" "}
              {daysAgo(c.createdAt)} · wants: {c.preferredTime}
            </p>
            <p className="job-summary">{c.intake.summary}</p>
            <p style={{ margin: 0, fontSize: "0.85rem" }}>
              <span
                className={c.intake.inScope ? "scope-ok" : "scope-no"}
              >
                {c.intake.inScope ? "✓ In scope" : "⚠ Check scope"}
              </span>{" "}
              <span className="muted">— {c.intake.scopeNote}</span>
            </p>

            {c.intake.conflictFlags.length ? (
              <>
                <p className="subhead">Flags</p>
                <ul className="conflict">
                  {c.intake.conflictFlags.map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              </>
            ) : null}

            {c.intake.suggestedQuestions.length ? (
              <>
                <p className="subhead">Ask on the call</p>
                <ul>
                  {c.intake.suggestedQuestions.map((q, i) => (
                    <li key={i}>{q}</li>
                  ))}
                </ul>
              </>
            ) : null}

            <p className="muted" style={{ fontSize: "0.8rem", marginTop: "0.6rem" }}>
              {formatMoney(c.consultFeeCents)} collected ·{" "}
              {c.intake.source === "ai" ? "AI" : "rules"} intake
              {c.opposingParty ? ` · other side: ${c.opposingParty}` : ""}
            </p>
          </article>
        ))
      )}

      <p className="muted" style={{ marginTop: "1.5rem", fontSize: "0.85rem" }}>
        <Link href={`/b/${attorney.slug}`}>← Back to the booking page</Link>
      </p>
    </div>
  );
}
