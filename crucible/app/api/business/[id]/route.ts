import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

const updateBusinessSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  type: z.string().min(1).max(50).optional(),
  description: z.string().max(500).optional().nullable(),
  phone: z.string().max(20).optional().nullable(),
  email: z.string().email().optional().nullable(),
  address: z.string().max(200).optional().nullable(),
  city: z.string().max(100).optional().nullable(),
  state: z.string().max(50).optional().nullable(),
  zip: z.string().max(20).optional().nullable(),
  logoUrl: z.string().url().optional().nullable(),
  photos: z.array(z.string().url()).optional(),
  theme: z.string().optional(),
  template: z.string().optional(),
  published: z.boolean().optional(),
  customDomain: z.string().optional().nullable(),
});

async function getAuthorizedBusiness(userId: string, id: string) {
  const business = await db.business.findUnique({ where: { id } });
  if (!business) return null;
  if (business.userId !== userId) return null;
  return business;
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const business = await getAuthorizedBusiness(session.user.id, id);
    if (!business) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const body = await req.json();
    const data = updateBusinessSchema.parse(body);

    const updated = await db.business.update({
      where: { id },
      data,
    });

    return NextResponse.json(updated);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.errors }, { status: 422 });
    }
    console.error("[PATCH /api/business/:id]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const business = await getAuthorizedBusiness(session.user.id, id);
    if (!business) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    await db.business.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[DELETE /api/business/:id]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
