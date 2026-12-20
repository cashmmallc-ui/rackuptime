import { WorkOrdersClient } from "@/components/WorkOrdersClient";
import { getSelectedGymId, listWorkOrders } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function WorkOrdersPage() {
  const gymId = await getSelectedGymId();
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div>
        <h1 className="display" style={{ fontSize: 48, margin: 0 }}>
          Work orders
        </h1>
        <p style={{ margin: "6px 0 0", color: "var(--muted)" }}>
          Member and staff reports, from first scan through resolved repair.
        </p>
      </div>
      <WorkOrdersClient orders={listWorkOrders({ gymId })} />
    </div>
  );
}
