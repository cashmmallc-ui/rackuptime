import Link from "next/link";
import { MachineStatusBadge, PriorityBadge, WorkOrderStatusBadge } from "@/components/Badges";
import { formatAge, formatHours, formatMoney } from "@/lib/format";
import {
  getDashboardKpis,
  getGym,
  getSelectedGymId,
  listMachines,
  listPmTasks,
  listWorkOrders,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const gymId = await getSelectedGymId();
  const gym = getGym(gymId);
  const kpis = getDashboardKpis(gymId);
  const machines = listMachines(gymId);
  const workOrders = listWorkOrders({ gymId, status: "active" }).slice(0, 6);
  const pmTasks = listPmTasks(gymId);
  const overdue = pmTasks.filter((task) => task.overdue);
  const attention = machines.filter((machine) => machine.status !== "operational");

  return (
    <div style={{ display: "grid", gap: 18 }}>
      <div className="demo-banner no-print">
        <div>
          <strong>Live demo floor.</strong> Open a machine, preview the member scan
          page, or print QR stickers and scan one with your phone.
        </div>
        <Link href="/stickers" className="btn btn-lime">
          Print QR stickers
        </Link>
      </div>

      <div>
        <h1 className="display" style={{ fontSize: 48, margin: 0 }}>
          {gym?.name ?? "Dashboard"}
        </h1>
        <p style={{ margin: "6px 0 0", color: "var(--muted)" }}>
          Open tickets, down machines, and upcoming floor checks for this location.
        </p>
      </div>

      <div className="kpi-grid">
        <div className="panel kpi">
          <div className="label">Open work orders</div>
          <div className="value display">{kpis.openWorkOrders}</div>
        </div>
        <div className="panel kpi">
          <div className="label">Out-of-order machines</div>
          <div className="value display">{kpis.outOfOrderMachines}</div>
        </div>
        <div className="panel kpi">
          <div className="label">Fixed (30d)</div>
          <div className="value display">{kpis.fixed30d}</div>
        </div>
        <div className="panel kpi">
          <div className="label">Cost / avg fix time</div>
          <div className="value display" style={{ fontSize: 28 }}>
            {formatMoney(kpis.estimatedCost30d)}
          </div>
          <div style={{ color: "var(--muted)", marginTop: 6 }}>
            Avg {formatHours(kpis.avgFixHours)}
          </div>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.4fr 1fr",
          gap: 16,
        }}
        className="dashboard-split"
      >
        <section className="panel" style={{ padding: 8 }}>
          <div style={{ padding: "12px 12px 4px", display: "flex", justifyContent: "space-between" }}>
            <h2 className="display" style={{ margin: 0, fontSize: 28 }}>
              Active tickets
            </h2>
            <Link href="/work-orders" style={{ fontWeight: 700 }}>
              View board
            </Link>
          </div>
          <table className="table">
            <thead>
              <tr>
                <th>Ticket</th>
                <th>Machine</th>
                <th>Priority</th>
                <th>Age</th>
              </tr>
            </thead>
            <tbody>
              {workOrders.map((order) => (
                <tr key={order.id}>
                  <td>
                    <Link href={`/work-orders/${order.id}`} style={{ fontWeight: 800 }}>
                      {order.category}
                    </Link>
                    <div style={{ marginTop: 4 }}>
                      <WorkOrderStatusBadge status={order.status} />
                    </div>
                  </td>
                  <td>
                    {order.machineName}
                    <div style={{ color: "var(--muted)", fontSize: 13 }}>
                      {order.zoneName}
                    </div>
                  </td>
                  <td>
                    <PriorityBadge priority={order.priority} />
                  </td>
                  <td>{formatAge(order.createdAt)}</td>
                </tr>
              ))}
              {workOrders.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ color: "var(--muted)" }}>
                    No open tickets at this gym.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </section>

        <section className="panel" style={{ padding: 16, display: "grid", gap: 16 }}>
          <div>
            <h2 className="display" style={{ margin: 0, fontSize: 28 }}>
              Floor attention
            </h2>
            <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
              {attention.map((machine) => (
                <Link
                  key={machine.id}
                  href={`/equipment/${machine.id}`}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 8,
                    padding: "10px 0",
                    borderBottom: "1px solid var(--line)",
                  }}
                >
                  <div>
                    <strong>{machine.name}</strong>
                    <div style={{ color: "var(--muted)", fontSize: 13 }}>
                      {machine.zoneName} · {machine.assetTag}
                    </div>
                  </div>
                  <MachineStatusBadge status={machine.status} />
                </Link>
              ))}
              {attention.length === 0 ? (
                <div style={{ color: "var(--muted)" }}>Every machine is operational.</div>
              ) : null}
            </div>
          </div>
          <div>
            <h2 className="display" style={{ margin: 0, fontSize: 28 }}>
              PM due
            </h2>
            <div style={{ display: "grid", gap: 8, marginTop: 12 }}>
              {pmTasks.slice(0, 4).map((task) => (
                <div key={task.id}>
                  <strong>{task.title}</strong>
                  <div className={task.overdue ? "overdue" : ""} style={{ fontSize: 13 }}>
                    {task.overdue ? "Overdue" : "Due"} · {task.machineName ?? task.zoneName}
                  </div>
                </div>
              ))}
              {overdue.length > 0 ? (
                <Link href="/pm" style={{ fontWeight: 800 }}>
                  {overdue.length} overdue checklist{overdue.length === 1 ? "" : "s"}
                </Link>
              ) : (
                <Link href="/pm" style={{ fontWeight: 800 }}>
                  Open preventive schedule
                </Link>
              )}
            </div>
          </div>
        </section>
      </div>
      <style>{`
        @media (max-width: 980px) {
          .dashboard-split { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
