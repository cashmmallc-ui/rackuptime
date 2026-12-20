import { NextResponse } from "next/server";
import { completePmTask } from "@/lib/queries";

export const runtime = "nodejs";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  let notes = "";
  try {
    const body = (await request.json()) as { notes?: string };
    notes = body.notes ?? "";
  } catch {
    notes = "";
  }
  const task = completePmTask(id, notes);
  if (!task) {
    return NextResponse.json({ error: "PM task not found" }, { status: 404 });
  }
  return NextResponse.json({ task });
}
