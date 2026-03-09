import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";

const trackSchema = z.object({
  businessId: z.string().min(1),
  path: z.string().min(1),
  referrer: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = trackSchema.parse(body);

    const userAgent = req.headers.get("user-agent") ?? undefined;

    await db.pageView.create({
      data: {
        businessId: data.businessId,
        path: data.path,
        referrer: data.referrer,
        userAgent,
      },
    });

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.errors }, { status: 422 });
    }
    console.error("[POST /api/analytics]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
