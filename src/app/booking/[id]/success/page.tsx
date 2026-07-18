"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { getAttorney, formatMoney } from "@/lib/attorneys";
import { getConsult } from "@/lib/demoStore";
import type { Consult } from "@/lib/types";

export default function SuccessPage() {
  const params = useParams<{ id: string }>();
  const [consult, setConsult] = useState<Consult | null | undefined>(undefined);

  useEffect(() => {
    setConsult(getConsult(params.id) ?? null);
  }, [params.id]);

  if (consult === undefined) {
    return (
      <div className="page-shell">
        <p className="muted">Loading…</p>
      </div>
    );
  }

  if (consult === null) {
    return (
      <div className="page-shell">
        <p className="page-kicker">Consult booked</p>
        <h1 className="page-title">You&apos;re on the calendar.</h1>
        <p className="page-sub">
          This demo consult was booked in another browser or session, so its
          details aren&apos;t cached here. In the live product this lives on the
          server so it opens anywhere.
        </p>
        <p className="muted" style={{ fontSize: "0.85rem" }}>
          <Link href="/">← Back home</Link>
        </p>
      </div>
    );
  }

  const attorney = getAttorney(consult.attorneySlug);

  return (
    <div className="page-shell">
      <p className="page-kicker">Consult booked</p>
      <h1 className="page-title">You&apos;re on the calendar.</h1>
      <p className="page-sub">
        {attorney?.firm} received your {formatMoney(consult.consultFeeCents)}{" "}
        consultation fee. It&apos;s credited toward your engagement if you retain
        the firm.
      </p>

      <div className="info-card">
        <strong>What the attorney will review before your call</strong>
        <p style={{ margin: "0.6rem 0 0" }}>{consult.intake.summary}</p>
        <p className="muted" style={{ margin: "0.75rem 0 0", fontSize: "0.85rem" }}>
          Preferred time: {consult.preferredTime}. You&apos;ll get a confirmation
          text (SMS is stubbed in this MVP). Your matter details are shared only
          with the attorney.
        </p>
      </div>

      <div className="status-banner">
        Because the fee is paid and your matter is already summarized, your
        attorney walks into the consult prepped — no repeating your story from
        scratch.
      </div>

      {attorney ? (
        <p className="muted" style={{ fontSize: "0.85rem" }}>
          <Link href={`/dashboard/${attorney.slug}`}>
            Attorney? Open the intake view →
          </Link>
        </p>
      ) : null}
    </div>
  );
}
