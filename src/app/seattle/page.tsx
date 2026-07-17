import Link from "next/link";

export const metadata = {
  title: "ConsultHold — Seattle plan",
};

export default function SeattlePage() {
  return (
    <div className="page-shell">
      <p className="page-kicker">Go-to-market</p>
      <h1 className="page-title">Seattle plan</h1>
      <p className="page-sub">
        The biggest list on the board — 41 Seattle firms — and the best-sourced
        pain. This is the front-door fix.
      </p>

      <div className="plan-block">
        <h3>The offer</h3>
        <ul>
          <li>
            <strong>$29/mo</strong> solo attorney · <strong>$79/mo</strong>{" "}
            multi-attorney firm. Stripe fees passed through.
          </li>
          <li>First 10 Seattle firms free for 60 days to seed proof.</li>
          <li>Doubles as the live demo for the AI-enablement consulting sale.</li>
        </ul>
      </div>

      <div className="plan-block">
        <h3>The pitch (the stat does the work)</h3>
        <ul>
          <li>
            &ldquo;Clio&apos;s own study secret-shopped 500 firms: 48% were
            unreachable by phone, and only 20% returned the missed call. The
            first lawyer who answers usually wins the client.&rdquo;
          </li>
          <li>Open their booking page, submit a &ldquo;I was served&rdquo; matter, watch it flag the deadline and the conflict check.</li>
          <li>Show the intake view: fee already collected, matter already qualified.</li>
        </ul>
      </div>

      <div className="plan-block">
        <h3>Targets (from the outreach app)</h3>
        <ul>
          <li>Bender Law PLLC</li>
          <li>Carroll Law Group PLLC</li>
          <li>Solo and small firms still on Calendly-plus-PayPal</li>
          <li>Any firm that charges a consult fee (about half of them now do)</li>
        </ul>
      </div>

      <div className="plan-block">
        <h3>Why it lands</h3>
        <ul>
          <li>It works when the lawyer <em>isn&apos;t</em> there — near-zero behavior change, which beats small-firm inertia.</li>
          <li>Sits beside Clio, doesn&apos;t replace it. Feeds it clean, paid, pre-qualified matters.</li>
        </ul>
      </div>

      <p className="muted" style={{ fontSize: "0.85rem" }}>
        <Link href="/">← Back home</Link>
      </p>
    </div>
  );
}
