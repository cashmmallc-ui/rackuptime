"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { cadenceLabel } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import type { MachineWithMeta, PmCadence, PmTaskWithMeta, Zone } from "@/lib/types";

export function PmClient({
  gymId,
  tasks,
  machines,
  zones,
}: {
  gymId: string;
  tasks: PmTaskWithMeta[];
  machines: MachineWithMeta[];
  zones: Zone[];
}) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [cadence, setCadence] = useState<PmCadence>("weekly");
  const [machineId, setMachineId] = useState("");
  const [zoneId, setZoneId] = useState("");
  const [busyId, setBusyId] = useState("");

  async function complete(id: string) {
    setBusyId(id);
    await fetch(`/api/pm/${id}/complete`, { method: "POST" });
    setBusyId("");
    router.refresh();
  }

  async function addTask(event: React.FormEvent) {
    event.preventDefault();
    await fetch("/api/pm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        gymId,
        title,
        cadence,
        machineId: machineId || null,
        zoneId: zoneId || null,
      }),
    });
    setTitle("");
    router.refresh();
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <form className="panel" style={{ padding: 16, display: "grid", gap: 12 }} onSubmit={addTask}>
        <strong>Add a recurring checklist</strong>
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr auto", gap: 8 }} className="pm-form">
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Weekly cable fraying inspection"
            required
            style={{ border: "1px solid var(--line)", borderRadius: 12, padding: "10px 12px" }}
          />
          <select
            value={cadence}
            onChange={(event) => setCadence(event.target.value as PmCadence)}
            style={{ border: "1px solid var(--line)", borderRadius: 12, padding: "10px 12px" }}
          >
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
            <option value="quarterly">Quarterly</option>
          </select>
          <select
            value={machineId}
            onChange={(event) => setMachineId(event.target.value)}
            style={{ border: "1px solid var(--line)", borderRadius: 12, padding: "10px 12px" }}
          >
            <option value="">Any / zone-level</option>
            {machines.map((machine) => (
              <option key={machine.id} value={machine.id}>
                {machine.name}
              </option>
            ))}
          </select>
          <select
            value={zoneId}
            onChange={(event) => setZoneId(event.target.value)}
            style={{ border: "1px solid var(--line)", borderRadius: 12, padding: "10px 12px" }}
          >
            <option value="">No zone</option>
            {zones.map((zone) => (
              <option key={zone.id} value={zone.id}>
                {zone.name}
              </option>
            ))}
          </select>
          <button className="btn btn-primary">Add</button>
        </div>
      </form>

      <div className="panel" style={{ overflowX: "auto" }}>
        <table className="table">
          <thead>
            <tr>
              <th>Checklist</th>
              <th>Cadence</th>
              <th>Next due</th>
              <th>Last done</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {tasks.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ color: "var(--muted)" }}>
                  No preventive checklists yet. Add a weekly, monthly, or quarterly task above.
                </td>
              </tr>
            ) : null}
            {tasks.map((task) => (
              <tr key={task.id}>
                <td>
                  <strong>{task.title}</strong>
                  <div style={{ color: "var(--muted)", fontSize: 13 }}>
                    {task.machineName ?? "Zone task"} · {task.zoneName ?? "Unassigned"}
                    {task.assetTag ? ` · ${task.assetTag}` : ""}
                  </div>
                </td>
                <td>{cadenceLabel(task.cadence)}</td>
                <td className={task.overdue ? "overdue" : ""}>
                  {task.overdue ? "Overdue · " : ""}
                  {formatDate(task.nextDue)}
                </td>
                <td>{formatDate(task.lastCompleted)}</td>
                <td>
                  <button
                    className="btn btn-lime"
                    disabled={busyId === task.id}
                    onClick={() => complete(task.id)}
                  >
                    Mark completed
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <style>{`
        @media (max-width: 900px) {
          .pm-form { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
