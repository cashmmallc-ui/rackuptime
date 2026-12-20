"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { PriorityBadge, WorkOrderStatusBadge } from "@/components/Badges";
import { WORK_ORDER_STATUSES } from "@/lib/constants";
import { formatAge } from "@/lib/format";
import type { WorkOrderStatus, WorkOrderWithMeta } from "@/lib/types";

export function WorkOrdersClient({ orders }: { orders: WorkOrderWithMeta[] }) {
  const [status, setStatus] = useState<"all" | WorkOrderStatus>("all");
  const filtered = useMemo(
    () => (status === "all" ? orders : orders.filter((order) => order.status === status)),
    [orders, status],
  );

  const columns = WORK_ORDER_STATUSES.map((item) => ({
    ...item,
    orders: orders.filter((order) => order.status === item.value),
  }));

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button
          className={`chip ${status === "all" ? "active" : ""}`}
          onClick={() => setStatus("all")}
        >
          All
        </button>
        {WORK_ORDER_STATUSES.map((item) => (
          <button
            key={item.value}
            className={`chip ${status === item.value ? "active" : ""}`}
            onClick={() => setStatus(item.value)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="board" style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 12 }}>
        {columns.map((column) => (
          <section key={column.value} className="panel" style={{ padding: 12, minHeight: 240 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
              <strong>{column.label}</strong>
              <span style={{ color: "var(--muted)" }}>{column.orders.length}</span>
            </div>
            <div style={{ display: "grid", gap: 10 }}>
              {column.orders.map((order) => (
                <Link
                  key={order.id}
                  href={`/work-orders/${order.id}`}
                  className="panel"
                  style={{ padding: 12, display: "grid", gap: 8 }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                    <strong>{order.category}</strong>
                    <PriorityBadge priority={order.priority} />
                  </div>
                  <div>
                    {order.machineName}
                    <div style={{ color: "var(--muted)", fontSize: 13 }}>
                      {order.zoneName} · {order.assetTag}
                    </div>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ color: "var(--muted)", fontSize: 13 }}>
                      {formatAge(order.createdAt)} ago
                    </span>
                    {order.photoPath ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        className="thumb"
                        src={`/api/uploads/${order.photoPath}`}
                        alt="Issue photo"
                      />
                    ) : null}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="panel" style={{ overflowX: "auto" }}>
        <table className="table">
          <thead>
            <tr>
              <th>Issue</th>
              <th>Machine</th>
              <th>Status</th>
              <th>Priority</th>
              <th>Age</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((order) => (
              <tr key={order.id}>
                <td>
                  <Link href={`/work-orders/${order.id}`} style={{ fontWeight: 800 }}>
                    {order.category}
                  </Link>
                  {order.photoPath ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      className="thumb"
                      src={`/api/uploads/${order.photoPath}`}
                      alt=""
                      style={{ display: "block", marginTop: 6 }}
                    />
                  ) : null}
                </td>
                <td>
                  {order.machineName}
                  <div style={{ color: "var(--muted)", fontSize: 13 }}>{order.zoneName}</div>
                </td>
                <td>
                  <WorkOrderStatusBadge status={order.status} />
                </td>
                <td>
                  <PriorityBadge priority={order.priority} />
                </td>
                <td>{formatAge(order.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <style>{`
        @media (max-width: 1100px) {
          .board { grid-template-columns: 1fr 1fr !important; }
        }
        @media (max-width: 700px) {
          .board { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
