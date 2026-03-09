import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { generateSlug } from "@/lib/utils";

const createBusinessSchema = z.object({
  name: z.string().min(1).max(100),
  type: z.string().min(1).max(50),
  description: z.string().max(500).optional(),
  phone: z.string().max(20).optional(),
  email: z.string().email().optional(),
  address: z.string().max(200).optional(),
  city: z.string().max(100).optional(),
  state: z.string().max(50).optional(),
  zip: z.string().max(20).optional(),
  theme: z.string().default("default"),
  template: z.string().default("general"),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const existing = await db.business.findUnique({
      where: { userId: session.user.id },
    });
    if (existing) {
      return NextResponse.json(
        { error: "You already have a business" },
        { status: 409 }
      );
    }

    const body = await req.json();
    const data = createBusinessSchema.parse(body);
    const slug = await generateSlug(data.name);

    const business = await db.business.create({
      data: {
        ...data,
        slug,
        userId: session.user.id,
      },
    });

    return NextResponse.json(business, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.errors }, { status: 422 });
    }
    console.error("[POST /api/business]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const business = await db.business.findUnique({
      where: { userId: session.user.id },
      include: {
        services: true,
        hours: { orderBy: { dayOfWeek: "asc" } },
        socialLinks: true,
      },
    });

    if (!business) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    return NextResponse.json(business);
  } catch (err) {
    console.error("[GET /api/business]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
