import { NextResponse } from "next/server";
import { getMachine, getZone, updateMachine } from "@/lib/queries";
import type { MachineStatus } from "@/lib/types";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const machine = getMachine(id);
  if (!machine) {
    return NextResponse.json({ error: "Machine not found" }, { status: 404 });
  }
  return NextResponse.json({ machine });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const current = getMachine(id);
  if (!current) {
    return NextResponse.json({ error: "Machine not found" }, { status: 404 });
  }
  const body = (await request.json()) as {
    zoneId?: string;
    name?: string;
    assetTag?: string;
    category?: string;
    manufacturer?: string;
    model?: string;
    serial?: string;
    status?: MachineStatus;
    notes?: string;
  };
  if (body.zoneId && getZone(body.zoneId)?.gymId !== current.gymId) {
    return NextResponse.json({ error: "Zone must belong to this gym" }, { status: 400 });
  }
  const machine = updateMachine(id, body);
  return NextResponse.json({ machine });
}
