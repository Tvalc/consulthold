import { NextResponse } from "next/server";
import { getAttorney } from "@/lib/attorneys";
import { createConsult, updateConsult } from "@/lib/store";
import { getStripe, stripeConfigured } from "@/lib/stripe";
import { intakeMatter } from "@/lib/intake";
import { consultFormSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = consultFormSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid form" },
        { status: 400 },
      );
    }

    const data = parsed.data;
    const attorney = getAttorney(data.attorneySlug);
    if (!attorney) {
      return NextResponse.json({ error: "Firm not found" }, { status: 404 });
    }

    // AI qualifies the matter before it's booked, so the intake view is ready.
    const intake = await intakeMatter(
      data.matterType,
      data.description,
      data.opposingParty ?? "",
      attorney,
    );

    const consult = await createConsult({
      attorneySlug: attorney.slug,
      clientName: data.clientName,
      clientPhone: data.clientPhone,
      clientEmail: data.clientEmail,
      matterType: data.matterType,
      description: data.description,
      opposingParty: data.opposingParty ?? "",
      preferredTime: data.preferredTime,
      consultFeeCents: attorney.consultFeeCents,
      intake,
    });

    const origin = new URL(request.url).origin;
    const successUrl = `${origin}/booking/${consult.id}/success?session_id={CHECKOUT_SESSION_ID}`;
    const cancelUrl = `${origin}/b/${attorney.slug}?cancelled=1`;

    if (!stripeConfigured()) {
      // Demo mode: skip Stripe. Return the full record so the browser can cache
      // it (localStorage). Serverless instances don't share memory, so the demo
      // consult persists client-side instead of on the server.
      return NextResponse.json({
        demo: true,
        record: { ...consult, status: "confirmed" as const },
        url: `${origin}/booking/${consult.id}/success`,
      });
    }

    const stripe = getStripe();
    if (!stripe) {
      return NextResponse.json(
        { error: "Stripe is not configured" },
        { status: 500 },
      );
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: data.clientEmail,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: attorney.consultFeeCents,
            product_data: {
              name: `Consultation — ${attorney.firm}`,
              description:
                "Books your consultation. Credited toward your engagement if you retain the firm.",
            },
          },
        },
      ],
      metadata: { consultId: consult.id, attorneySlug: attorney.slug },
      success_url: successUrl,
      cancel_url: cancelUrl,
    });

    await updateConsult(consult.id, { stripeSessionId: session.id });
    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Could not book the consult" },
      { status: 500 },
    );
  }
}
