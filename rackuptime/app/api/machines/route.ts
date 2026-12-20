import { NextResponse } from "next/server";
import { createMachine, getGym, getZone, listMachines } from "@/lib/queries";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const gymId = new URL(request.url).searchParams.get("gymId") ?? undefined;
  return NextResponse.json({ machines: listMachines(gymId) });
}

export async function POST(request: Request) {
  const body = (await request.json()) as {
    gymId?: string;
    zoneId?: string;
    name?: string;
    assetTag?: string;
    category?: string;
    manufacturer?: string;
    model?: string;
    serial?: string;
    notes?: string;
  };
  if (!body.gymId || !getGym(body.gymId)) {
    return NextResponse.json({ error: "Valid gym is required" }, { status: 400 });
  }
  if (!body.zoneId || getZone(body.zoneId)?.gymId !== body.gymId) {
    return NextResponse.json({ error: "Valid zone is required" }, { status: 400 });
  }
  if (!body.name?.trim() || !body.assetTag?.trim()) {
    return NextResponse.json(
      { error: "Machine name and asset tag are required" },
      { status: 400 },
    );
  }
  const machine = createMachine({
    gymId: body.gymId,
    zoneId: body.zoneId,
    name: body.name,
    assetTag: body.assetTag,
    category: body.category,
    manufacturer: body.manufacturer,
    model: body.model,
    serial: body.serial,
    notes: body.notes,
  });
  return NextResponse.json({ machine });
}
