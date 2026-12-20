import { PmClient } from "@/components/PmClient";
import { getSelectedGymId, listMachines, listPmTasks, listZones } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function PmPage() {
  const gymId = await getSelectedGymId();
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div>
        <h1 className="display" style={{ fontSize: 48, margin: 0 }}>
          Preventive maintenance
        </h1>
        <p style={{ margin: "6px 0 0", color: "var(--muted)" }}>
          Recurring floor checks with due dates, overdue flags, and one-click completion.
        </p>
      </div>
      <PmClient
        gymId={gymId}
        tasks={listPmTasks(gymId)}
        machines={listMachines(gymId)}
        zones={listZones(gymId)}
      />
    </div>
  );
}
