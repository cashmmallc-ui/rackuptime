import { NextResponse } from "next/server";
import {
  getDashboardKpis,
  getSelectedGymId,
  listMachines,
  listPmTasks,
  listWorkOrders,
} from "@/lib/queries";

export const runtime = "nodejs";

export async function GET() {
  const gymId = await getSelectedGymId();
  return NextResponse.json({
    gymId,
    kpis: getDashboardKpis(gymId),
    machines: listMachines(gymId),
    workOrders: listWorkOrders({ gymId, status: "active" }),
    pmTasks: listPmTasks(gymId),
  });
}
