"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  MachineStatusBadge,
  PriorityBadge,
  SeverityBadge,
  WorkOrderStatusBadge,
} from "@/components/Badges";
import { WORK_ORDER_STATUSES } from "@/lib/constants";
import { formatDateTime, formatMoney } from "@/lib/format";
import type { WorkOrderStatus, WorkOrderWithMeta } from "@/lib/types";

export function WorkOrderDetailClient({
  order,
  history,
}: {
  order: WorkOrderWithMeta;
  history: WorkOrderWithMeta[];
}) {
  const router = useRouter();
  const [status, setStatus] = useState<WorkOrderStatus>(order.status);
  const [notes, setNotes] = useState(order.technicianNotes);
  const [parts, setParts] = useState(order.partsUsed);
  const [cost, setCost] = useState(order.repairCost?.toString() ?? "");
  const [saving, setSaving] = useState(false);

  async function save(nextStatus = status) {
    setSaving(true);
    await fetch(`/api/work-orders/${order.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: nextStatus,
        technicianNotes: notes,
        partsUsed: parts,
        repairCost: cost === "" ? null : Number(cost),
      }),
    });
    setSaving(false);
    router.refresh();
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div>
        <Link href="/work-orders" style={{ color: "var(--muted)", fontWeight: 700 }}>
          ← Work orders
        </Link>
        <h1 className="display" style={{ fontSize: 48, margin: "6px 0 0" }}>
          {order.category}
        </h1>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
          <WorkOrderStatusBadge status={order.status} />
          <PriorityBadge priority={order.priority} />
          <SeverityBadge severity={order.severity} />
          <MachineStatusBadge status={order.machineStatus} />
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr", gap: 16 }} className="ticket-split">
        <section className="panel" style={{ padding: 18, display: "grid", gap: 12 }}>
          <div>
            <div style={{ color: "var(--muted)", fontWeight: 800, fontSize: 12 }}>MACHINE</div>
            <Link href={`/equipment/${order.machineId}`} style={{ fontWeight: 800, fontSize: 20 }}>
              {order.machineName}
            </Link>
            <div style={{ color: "var(--muted)" }}>
              {order.gymName} · {order.zoneName} · {order.assetTag}
            </div>
          </div>
          <p style={{ margin: 0 }}>{order.description || "No description provided."}</p>
          <div style={{ color: "var(--muted)" }}>
            Reported {formatDateTime(order.createdAt)}
            {order.reporterName ? ` by ${order.reporterName}` : ""}
            {order.reporterRole ? ` (${order.reporterRole})` : ""}
          </div>
          {order.photoPath ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={`/api/uploads/${order.photoPath}`}
              alt="Reported issue"
              style={{ width: "100%", maxHeight: 420, objectFit: "cover", borderRadius: 16 }}
            />
          ) : (
            <div style={{ color: "var(--muted)" }}>No photo attached.</div>
          )}
        </section>

        <section className="panel" style={{ padding: 18, display: "grid", gap: 12 }}>
          <h2 className="display" style={{ margin: 0, fontSize: 28 }}>
            Technician update
          </h2>
          <label className="field">
            <span>Status</span>
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value as WorkOrderStatus)}
            >
              {WORK_ORDER_STATUSES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Technician notes</span>
            <textarea value={notes} onChange={(event) => setNotes(event.target.value)} />
          </label>
          <label className="field">
            <span>Parts used</span>
            <input value={parts} onChange={(event) => setParts(event.target.value)} />
          </label>
          <label className="field">
            <span>Repair cost</span>
            <input
              type="number"
              min="0"
              step="1"
              value={cost}
              onChange={(event) => setCost(event.target.value)}
            />
          </label>
          <div style={{ color: "var(--muted)" }}>
            Logged cost: {formatMoney(order.repairCost)}
          </div>
          <button className="btn btn-ghost" disabled={saving} onClick={() => save()}>
            Save update
          </button>
          <button
            className="btn btn-lime"
            disabled={saving}
            onClick={() => {
              setStatus("resolved");
              void save("resolved");
            }}
          >
            Mark resolved
          </button>
        </section>
      </div>

      <section className="panel" style={{ overflowX: "auto" }}>
        <div style={{ padding: "16px 16px 0" }}>
          <h2 className="display" style={{ margin: 0, fontSize: 28 }}>
            Machine history
          </h2>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>Issue</th>
              <th>Status</th>
              <th>Reported</th>
            </tr>
          </thead>
          <tbody>
            {history.map((item) => (
              <tr key={item.id}>
                <td>
                  <Link href={`/work-orders/${item.id}`} style={{ fontWeight: 800 }}>
                    {item.category}
                  </Link>
                </td>
                <td>
                  <WorkOrderStatusBadge status={item.status} />
                </td>
                <td>{formatDateTime(item.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <style>{`
        @media (max-width: 900px) {
          .ticket-split { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
