import { NextResponse } from "next/server";
import { GYM_COOKIE } from "@/lib/constants";
import { getGym } from "@/lib/queries";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = (await request.json()) as { gymId?: string };
  if (!body.gymId || !getGym(body.gymId)) {
    return NextResponse.json({ error: "Unknown gym" }, { status: 400 });
  }
  const response = NextResponse.json({ ok: true, gymId: body.gymId });
  response.cookies.set(GYM_COOKIE, body.gymId, {
    path: "/",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 365,
  });
  return response;
}
