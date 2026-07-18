"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Attorney, Consult } from "@/lib/types";
import { formatMoney, MATTER_TYPES } from "@/lib/attorneys";
import { saveConsult } from "@/lib/demoStore";

export function BookingForm({ attorney }: { attorney: Attorney }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const form = new FormData(e.currentTarget);
    const payload = {
      attorneySlug: attorney.slug,
      clientName: String(form.get("clientName") ?? ""),
      clientPhone: String(form.get("clientPhone") ?? ""),
      clientEmail: String(form.get("clientEmail") ?? ""),
      matterType: String(form.get("matterType") ?? ""),
      description: String(form.get("description") ?? ""),
      opposingParty: String(form.get("opposingParty") ?? ""),
      preferredTime: String(form.get("preferredTime") ?? ""),
    };

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        url?: string;
        error?: string;
        demo?: boolean;
        record?: Consult;
      };
      if (!res.ok || !data.url) {
        setError(data.error ?? "Something went wrong");
        setLoading(false);
        return;
      }
      if (data.demo) {
        if (data.record) saveConsult(data.record);
        router.push(data.url);
        return;
      }
      window.location.href = data.url;
    } catch {
      setError("Network error — try again");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="booking-form">
      <div className="form-grid">
        <label>
          <span>Your name</span>
          <input name="clientName" required autoComplete="name" />
        </label>
        <label>
          <span>Phone</span>
          <input name="clientPhone" type="tel" required autoComplete="tel" />
        </label>
        <label>
          <span>Email</span>
          <input name="clientEmail" type="email" required autoComplete="email" />
        </label>
        <label>
          <span>What&apos;s it about?</span>
          <select name="matterType" required defaultValue="">
            <option value="" disabled>
              Select a matter type
            </option>
            {MATTER_TYPES.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="full">
        <span>Tell us about your situation</span>
        <textarea
          name="description"
          required
          rows={5}
          placeholder="A few sentences — what happened, what you're hoping for, and any dates or deadlines. This is reviewed by the attorney, not published."
        />
      </label>

      <div className="form-grid">
        <label>
          <span>Other party / other side (optional)</span>
          <input
            name="opposingParty"
            placeholder="Name of the person or company"
          />
        </label>
        <label>
          <span>Preferred time</span>
          <input
            name="preferredTime"
            required
            placeholder="e.g. weekday afternoons this week"
          />
        </label>
      </div>

      {error ? <p className="form-error">{error}</p> : null}

      <button type="submit" className="btn-primary" disabled={loading}>
        {loading
          ? "Booking your consult…"
          : `Pay ${formatMoney(attorney.consultFeeCents)} to book the consult`}
      </button>
      <p className="form-note">
        {formatMoney(attorney.consultFeeCents)} consultation fee · credited toward
        your engagement if you retain the firm.
      </p>
      <div className="policy-box">{attorney.feePolicy}</div>
    </form>
  );
}
