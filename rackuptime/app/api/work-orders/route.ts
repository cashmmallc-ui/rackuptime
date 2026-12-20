import { NextResponse } from "next/server";
import { listWorkOrders } from "@/lib/queries";
import type { WorkOrderStatus } from "@/lib/types";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const gymId = url.searchParams.get("gymId") ?? undefined;
  const machineId = url.searchParams.get("machineId") ?? undefined;
  const status = (url.searchParams.get("status") as WorkOrderStatus | "active" | null) ?? undefined;
  return NextResponse.json({
    workOrders: listWorkOrders({ gymId, machineId, status: status ?? undefined }),
  });
}
