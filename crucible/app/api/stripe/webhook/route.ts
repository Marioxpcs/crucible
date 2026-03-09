import { NextRequest, NextResponse } from "next/server";
import type Stripe from "stripe";
import { constructWebhookEvent } from "@/lib/stripe";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    const payload = await req.text();
    event = constructWebhookEvent(payload, signature);
  } catch (err) {
    console.error("[stripe/webhook] Invalid signature:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        if (session.mode !== "subscription") break;

        const userId = session.metadata?.userId;
        const subscriptionId = session.subscription as string;
        const customerId = session.customer as string;

        if (!userId || !subscriptionId || !customerId) break;

        const sub = await import("@/lib/stripe").then((m) =>
          m.stripe.subscriptions.retrieve(subscriptionId)
        );

        await db.subscription.upsert({
          where: { userId },
          update: {
            stripeCustomerId: customerId,
            stripeSubId: subscriptionId,
            stripePriceId: sub.items.data[0]?.price.id ?? "",
            plan: "pro",
            status: sub.status,
            currentPeriodEnd: sub.current_period_end
            ? new Date(sub.current_period_end * 1000)
            : undefined,
          },
          create: {
            userId,
            stripeCustomerId: customerId,
            stripeSubId: subscriptionId,
            stripePriceId: sub.items.data[0]?.price.id ?? "",
            plan: "pro",
            status: sub.status,
            currentPeriodEnd: sub.current_period_end
            ? new Date(sub.current_period_end * 1000)
            : undefined,
          },
        });
        break;
      }

      case "customer.subscription.updated": {
        const sub = event.data.object as Stripe.Subscription;

        await db.subscription.updateMany({
          where: { stripeSubId: sub.id },
          data: {
            status: sub.status,
            stripePriceId: sub.items.data[0]?.price.id ?? "",
            currentPeriodEnd: sub.current_period_end
            ? new Date(sub.current_period_end * 1000)
            : undefined,
          },
        });
        break;
      }

      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;

        await db.subscription.updateMany({
          where: { stripeSubId: sub.id },
          data: {
            status: "canceled",
            plan: "free",
          },
        });
        break;
      }

      default:
        // Unhandled event type — ignore
        break;
    }
  } catch (err) {
    console.error(`[stripe/webhook] Error handling ${event.type}:`, err);
    return NextResponse.json({ error: "Webhook handler failed" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}

// Stripe requires the raw body for signature verification
export const config = {
  api: { bodyParser: false },
};
