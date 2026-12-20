import { NextResponse } from "next/server";
import { createPmTask, getGym, listPmTasks } from "@/lib/queries";
import type { PmCadence } from "@/lib/types";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const gymId = new URL(request.url).searchParams.get("gymId") ?? undefined;
  return NextResponse.json({ tasks: listPmTasks(gymId) });
}

export async function POST(request: Request) {
  const body = (await request.json()) as {
    gymId?: string;
    machineId?: string | null;
    zoneId?: string | null;
    title?: string;
    cadence?: PmCadence;
    nextDue?: string;
  };
  if (!body.gymId || !getGym(body.gymId) || !body.title?.trim() || !body.cadence) {
    return NextResponse.json(
      { error: "Gym, title, and cadence are required" },
      { status: 400 },
    );
  }
  const task = createPmTask({
    gymId: body.gymId,
    machineId: body.machineId,
    zoneId: body.zoneId,
    title: body.title,
    cadence: body.cadence,
    nextDue: body.nextDue,
  });
  return NextResponse.json({ task });
}
