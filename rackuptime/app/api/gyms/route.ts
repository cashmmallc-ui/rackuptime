import { NextResponse } from "next/server";
import { GYM_COOKIE } from "@/lib/constants";
import { createGym, listGyms } from "@/lib/queries";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({ gyms: listGyms() });
}

export async function POST(request: Request) {
  const body = (await request.json()) as {
    name?: string;
    city?: string;
    address?: string;
    zones?: string[];
  };
  if (!body.name?.trim()) {
    return NextResponse.json({ error: "Gym name is required" }, { status: 400 });
  }
  const gym = createGym({
    name: body.name,
    city: body.city,
    address: body.address,
    zones: body.zones,
  });
  const response = NextResponse.json({ gym });
  response.cookies.set(GYM_COOKIE, gym.id, {
    path: "/",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 365,
  });
  return response;
}
