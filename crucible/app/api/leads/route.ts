import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { sendLeadNotification } from "@/lib/email";

const createLeadSchema = z.object({
  businessId: z.string().min(1),
  name: z.string().min(1).max(100),
  email: z.string().email(),
  phone: z.string().max(20).optional(),
  message: z.string().min(1).max(2000),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = createLeadSchema.parse(body);

    const business = await db.business.findUnique({
      where: { id: data.businessId, published: true },
    });
    if (!business) {
      return NextResponse.json({ error: "Business not found" }, { status: 404 });
    }

    const lead = await db.lead.create({ data });

    // Notify business owner via email (non-blocking)
    if (business.email) {
      sendLeadNotification({
        businessEmail: business.email,
        businessName: business.name,
        lead: {
          name: lead.name,
          email: lead.email,
          phone: lead.phone,
          message: lead.message,
        },
      }).catch((err) => console.error("[sendLeadNotification]", err));
    }

    return NextResponse.json({ success: true, id: lead.id }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.errors }, { status: 422 });
    }
    console.error("[POST /api/leads]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
