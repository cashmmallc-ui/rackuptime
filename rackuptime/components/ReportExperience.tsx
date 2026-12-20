"use client";

import { useState } from "react";
import { MachineStatusBadge } from "@/components/Badges";
import { ReportForm } from "@/components/ReportForm";
import { machinePhotoUrl } from "@/lib/machine-photo";
import type { MachineWithMeta } from "@/lib/types";

export function ReportExperience({ machine }: { machine: MachineWithMeta }) {
  const [current, setCurrent] = useState(machine);
  const photoUrl = machinePhotoUrl(current.photoPath);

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
          {photoUrl ? (
            <figure className="report-machine-photo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photoUrl} alt={`Photo of ${current.name}`} />
              <figcaption>Check this photo matches the machine you are at.</figcaption>
            </figure>
          ) : null}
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
