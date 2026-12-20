import { EquipmentClient } from "@/components/EquipmentClient";
import { getSelectedGymId, listMachines, listZones } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function EquipmentPage() {
  const gymId = await getSelectedGymId();
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div>
        <h1 className="display" style={{ fontSize: 48, margin: 0 }}>
          Equipment
        </h1>
        <p style={{ margin: "6px 0 0", color: "var(--muted)" }}>
          Inventory by zone, operational status, and live QR report links.
        </p>
      </div>
      <EquipmentClient
        gymId={gymId}
        machines={listMachines(gymId)}
        zones={listZones(gymId)}
      />
    </div>
  );
}
