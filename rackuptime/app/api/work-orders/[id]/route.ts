import { NextResponse } from "next/server";
import { getWorkOrder, updateWorkOrder } from "@/lib/queries";
import type { WorkOrderStatus } from "@/lib/types";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const workOrder = getWorkOrder(id);
  if (!workOrder) {
    return NextResponse.json({ error: "Work order not found" }, { status: 404 });
  }
  return NextResponse.json({ workOrder });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const body = (await request.json()) as {
    status?: WorkOrderStatus;
    technicianNotes?: string;
    partsUsed?: string;
    repairCost?: number | null;
    priority?: "low" | "medium" | "high" | "critical";
  };
  const workOrder = updateWorkOrder(id, body);
  if (!workOrder) {
    return NextResponse.json({ error: "Work order not found" }, { status: 404 });
  }
  return NextResponse.json({ workOrder });
}
