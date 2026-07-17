import Link from "next/link";
import { DEMO_ATTORNEYS, formatMoney } from "@/lib/attorneys";

export default function Home() {
  return (
    <>
      <section className="hero">
        <p className="hero-kicker">Paid-consult booking for small law firms</p>
        <h1>The consult fee books the slot.</h1>
        <p>
          A booking link that collects the consultation fee up front, qualifies
          the matter with AI, and flags the conflict check — so you walk into
          every consult already prepped, and the tire-kickers filter themselves
          out.
        </p>
        <div className="hero-cta">
          <Link href="/b/product-demo" className="btn-primary">
            See a booking page
          </Link>
          <Link href="/dashboard/product-demo" className="btn-ghost">
            See the intake view
          </Link>
        </div>
      </section>

      <section className="section" id="how">
        <h2>How it works</h2>
        <p className="lede">
          The money-and-intake layer a solo or small firm actually uses — sits
          beside your practice-management tool and feeds it clean matters.
        </p>
        <div className="how">
          <div className="how-step">
            <span className="n">01</span>
            <h3>Share the link</h3>
            <p>Google Business profile, bio, or the auto-reply to a missed call.</p>
          </div>
          <div className="how-step">
            <span className="n">02</span>
            <h3>Fee books the slot</h3>
            <p>The consult fee is paid to book — credited to the engagement.</p>
          </div>
          <div className="how-step">
            <span className="n">03</span>
            <h3>AI qualifies it</h3>
            <p>Practice area, deadlines, and a conflict-check flag on the other side.</p>
          </div>
          <div className="how-step">
            <span className="n">04</span>
            <h3>You walk in prepped</h3>
            <p>A paid, pre-qualified consult with the matter summarized.</p>
          </div>
        </div>
      </section>

      <section className="section" id="demo">
        <h2>Demo firms</h2>
        <p className="lede">
          Open one on your phone and walk it into the office. The named ones
          mirror real Seattle firms; use <code>product-demo</code> for a neutral
          pitch.
        </p>
        <div className="shop-list">
          {DEMO_ATTORNEYS.map((a) => (
            <Link key={a.slug} href={`/b/${a.slug}`} className="shop-link">
              <h3>{a.firm}</h3>
              <p className="meta">
                {a.neighborhood} · {formatMoney(a.consultFeeCents)} consult fee
              </p>
              <p>{a.headline}</p>
              <p className="slug-hint">
                /b/{a.slug} · intake: /dashboard/{a.slug}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
