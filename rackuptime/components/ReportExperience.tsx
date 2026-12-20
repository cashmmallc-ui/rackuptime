"use client";

import { useState } from "react";
import { MachineStatusBadge } from "@/components/Badges";
import { ReportForm } from "@/components/ReportForm";
import type { MachineWithMeta } from "@/lib/types";

export function ReportExperience({ machine }: { machine: MachineWithMeta }) {
  const [current, setCurrent] = useState(machine);

  return (
    <div className="report-shell">
      <div className="report-hero">
        <div className="report-card">
          <div style={{ letterSpacing: "0.12em", fontSize: 12, fontWeight: 800 }}>
            RACKUPTIME SCAN TO REPORT
          </div>
          <h1 className="display" style={{ fontSize: 42, margin: "8px 0 4px" }}>
            {current.name}
          </h1>
          <div>
            {current.gymName} · {current.zoneName}
          </div>
        </div>
      </div>
      <div className="report-card" style={{ display: "grid", gap: 14 }}>
        <div
          className="panel"
          style={{
            padding: 16,
            display: "flex",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <div>
            <div style={{ color: "var(--muted)", fontSize: 12, fontWeight: 800 }}>
              ASSET TAG
            </div>
            <strong>{current.assetTag}</strong>
          </div>
          <MachineStatusBadge status={current.status} />
        </div>
        <ReportForm machine={current} onSubmitted={setCurrent} />
      </div>
    </div>
  );
}
