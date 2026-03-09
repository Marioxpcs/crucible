import Stripe from "stripe";

const mockStripe = {
  checkout: {
    sessions: {
      create: async (params: unknown) => {
        console.log("[STRIPE MOCK] Would create checkout session:", JSON.stringify(params, null, 2));
        return { id: "mock-session-id", url: "http://localhost:3000/mock-checkout" };
      },
    },
  },
  billingPortal: {
    sessions: {
      create: async (params: unknown) => {
        console.log("[STRIPE MOCK] Would create portal session:", JSON.stringify(params, null, 2));
        return { url: "http://localhost:3000/mock-portal" };
      },
    },
  },
  webhooks: {
    constructEvent: (_payload: unknown, _sig: unknown, _secret: unknown) => {
      console.log("[STRIPE MOCK] constructEvent called — no STRIPE_SECRET_KEY configured");
      throw new Error("Stripe is not configured. Set STRIPE_SECRET_KEY to process webhooks.");
    },
  },
};

export const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: "2026-02-25.clover",
      typescript: true,
    })
  : (mockStripe as unknown as Stripe);

export async function createCheckoutSession({
  userId,
  email,
  priceId,
  successUrl,
  cancelUrl,
}: {
  userId: string;
  email: string;
  priceId: string;
  successUrl: string;
  cancelUrl: string;
}) {
  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    payment_method_types: ["card"],
    customer_email: email,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: successUrl,
    cancel_url: cancelUrl,
    metadata: { userId },
    subscription_data: {
      metadata: { userId },
    },
  });

  return session;
}

export async function createCustomerPortalSession({
  customerId,
  returnUrl,
}: {
  customerId: string;
  returnUrl: string;
}) {
  const session = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: returnUrl,
  });

  return session;
}

export function constructWebhookEvent(payload: string | Buffer, signature: string) {
  if (!process.env.STRIPE_WEBHOOK_SECRET) {
    throw new Error("STRIPE_WEBHOOK_SECRET is not configured.");
  }
  return stripe.webhooks.constructEvent(payload, signature, process.env.STRIPE_WEBHOOK_SECRET);
}
