import { NextResponse } from "next/server";
import { createZone, getGym, listZones } from "@/lib/queries";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const gymId = new URL(request.url).searchParams.get("gymId");
  if (!gymId) {
    return NextResponse.json({ error: "gymId is required" }, { status: 400 });
  }
  return NextResponse.json({ zones: listZones(gymId) });
}

export async function POST(request: Request) {
  const body = (await request.json()) as { gymId?: string; name?: string };
  if (!body.gymId || !getGym(body.gymId) || !body.name?.trim()) {
    return NextResponse.json(
      { error: "gymId and zone name are required" },
      { status: 400 },
    );
  }
  return NextResponse.json({ zone: createZone(body.gymId, body.name) });
}
