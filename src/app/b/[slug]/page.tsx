import Link from "next/link";
import { notFound } from "next/navigation";
import { getAttorney, formatMoney } from "@/lib/attorneys";
import { stripeConfigured } from "@/lib/stripe";
import { BookingForm } from "@/components/BookingForm";

export default async function BookingPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ cancelled?: string }>;
}) {
  const { slug } = await params;
  const { cancelled } = await searchParams;
  const attorney = getAttorney(slug);
  if (!attorney) notFound();

  const demo = !stripeConfigured();

  return (
    <div className="page-shell">
      <p className="page-kicker">{attorney.neighborhood}</p>
      <h1 className="page-title">{attorney.firm}</h1>
      <p className="page-sub">{attorney.headline}</p>

      <div className="tag-row">
        {attorney.tags.map((t) => (
          <span key={t} className="tag">
            {t}
          </span>
        ))}
      </div>

      <div className="info-card">
        <p style={{ margin: "0 0 0.5rem" }}>{attorney.bio}</p>
        <p className="muted" style={{ margin: 0, fontSize: "0.85rem" }}>
          Practice areas: {attorney.practiceAreas.join(", ")}
        </p>
      </div>

      {cancelled ? (
        <div className="status-banner">
          Payment cancelled — no consult was booked. Fill this out again whenever
          you&apos;re ready.
        </div>
      ) : null}

      {demo ? (
        <div className="status-banner demo-banner">
          <strong>Demo mode.</strong> No Stripe keys set, so checkout is skipped
          and the consult books instantly — perfect for walking an attorney
          through the flow. Add a Stripe key to take a real{" "}
          {formatMoney(attorney.consultFeeCents)} fee.
        </div>
      ) : null}

      <BookingForm attorney={attorney} />

      <p className="muted" style={{ marginTop: "1.5rem", fontSize: "0.85rem" }}>
        Attorney?{" "}
        <Link href={`/dashboard/${attorney.slug}`}>See the intake view →</Link>
      </p>
    </div>
  );
}
