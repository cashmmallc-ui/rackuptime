"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { MachineStatusBadge } from "@/components/Badges";
import { MachineThumb } from "@/components/MachineThumb";
import { MACHINE_CATEGORIES, MACHINE_STATUSES } from "@/lib/constants";
import type { MachineStatus, MachineWithMeta, Zone } from "@/lib/types";

export function EquipmentClient({
  gymId,
  machines,
  zones,
}: {
  gymId: string;
  machines: MachineWithMeta[];
  zones: Zone[];
}) {
  const router = useRouter();
  const [zoneId, setZoneId] = useState("all");
  const [status, setStatus] = useState<"all" | MachineStatus>("all");
  const [query, setQuery] = useState("");
  const [adding, setAdding] = useState(false);
  const [zoneName, setZoneName] = useState("");

  const filtered = useMemo(() => {
    return machines.filter((machine) => {
      if (zoneId !== "all" && machine.zoneId !== zoneId) return false;
      if (status !== "all" && machine.status !== status) return false;
      const haystack = `${machine.name} ${machine.assetTag} ${machine.zoneName}`.toLowerCase();
      return haystack.includes(query.toLowerCase());
    });
  }, [machines, zoneId, status, query]);

  async function addZone(event: React.FormEvent) {
    event.preventDefault();
    if (!zoneName.trim()) return;
    await fetch("/api/zones", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ gymId, name: zoneName }),
    });
    setZoneName("");
    router.refresh();
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div className="panel" style={{ padding: 16, display: "grid", gap: 12 }}>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <input
            placeholder="Search machines or asset tags"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            style={{
              flex: 1,
              minWidth: 220,
              border: "1px solid var(--line)",
              borderRadius: 12,
              padding: "10px 12px",
            }}
          />
          <select
            value={zoneId}
            onChange={(event) => setZoneId(event.target.value)}
            style={{ border: "1px solid var(--line)", borderRadius: 12, padding: "10px 12px" }}
          >
            <option value="all">All zones</option>
            {zones.map((zone) => (
              <option key={zone.id} value={zone.id}>
                {zone.name}
              </option>
            ))}
          </select>
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value as "all" | MachineStatus)}
            style={{ border: "1px solid var(--line)", borderRadius: 12, padding: "10px 12px" }}
          >
            <option value="all">All statuses</option>
            {MACHINE_STATUSES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
          <button className="btn btn-primary" onClick={() => setAdding(true)}>
            Add machine
          </button>
        </div>
        <form onSubmit={addZone} style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input
            value={zoneName}
            onChange={(event) => setZoneName(event.target.value)}
            placeholder="Add a zone, e.g. Recovery"
            style={{
              border: "1px solid var(--line)",
              borderRadius: 12,
              padding: "10px 12px",
              minWidth: 220,
            }}
          />
          <button className="btn btn-ghost">Add zone</button>
        </form>
      </div>

      <div className="panel" style={{ overflowX: "auto" }}>
        <table className="table">
          <thead>
            <tr>
              <th>Machine</th>
              <th>Zone</th>
              <th>Status</th>
              <th>Tickets</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((machine) => (
              <tr key={machine.id}>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <Link href={`/equipment/${machine.id}`} aria-label={`Open ${machine.name}`} style={{ flex: "0 0 auto", lineHeight: 0 }}>
                      <MachineThumb photoPath={machine.photoPath} name={machine.name} size={44} />
                    </Link>
                    <div>
                      <Link href={`/equipment/${machine.id}`} style={{ fontWeight: 800 }}>
                        {machine.name}
                      </Link>
                      <div style={{ color: "var(--muted)", fontSize: 13 }}>
                        {machine.assetTag} · {machine.manufacturer} {machine.model}
                      </div>
                    </div>
                  </div>
                </td>
                <td>{machine.zoneName}</td>
                <td>
                  <MachineStatusBadge status={machine.status} />
                </td>
                <td>{machine.openTickets}</td>
                <td>
                  <Link href={`/report/${machine.id}`} className="btn btn-ghost">
                    Preview scan page
                  </Link>
                </td>
              </tr>
            ))}
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ color: "var(--muted)" }}>
                  No machines match those filters.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      {adding ? (
        <AddMachineModal
          gymId={gymId}
          zones={zones}
          onClose={() => setAdding(false)}
          onCreated={() => {
            setAdding(false);
            router.refresh();
          }}
        />
      ) : null}
    </div>
  );
}

function AddMachineModal({
  gymId,
  zones,
  onClose,
  onCreated,
}: {
  gymId: string;
  zones: Zone[];
  onClose: () => void;
  onCreated: () => void;
}) {
  const [name, setName] = useState("");
  const [assetTag, setAssetTag] = useState("");
  const [zoneId, setZoneId] = useState(zones[0]?.id ?? "");
  const [category, setCategory] = useState("Strength");
  const [manufacturer, setManufacturer] = useState("");
  const [model, setModel] = useState("");
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const response = await fetch("/api/machines", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        gymId,
        zoneId,
        name,
        assetTag,
        category,
        manufacturer,
        model,
      }),
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error ?? "Could not add machine");
      return;
    }
    onCreated();
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form className="modal" onClick={(event) => event.stopPropagation()} onSubmit={submit}>
        <h2 className="display" style={{ fontSize: 32, marginTop: 0 }}>
          Add machine
        </h2>
        <div style={{ display: "grid", gap: 12 }}>
          <label className="field">
            <span>Name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} required />
          </label>
          <label className="field">
            <span>Asset tag</span>
            <input value={assetTag} onChange={(e) => setAssetTag(e.target.value)} required />
          </label>
          <label className="field">
            <span>Zone</span>
            <select value={zoneId} onChange={(e) => setZoneId(e.target.value)}>
              {zones.map((zone) => (
                <option key={zone.id} value={zone.id}>
                  {zone.name}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Category</span>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              {MACHINE_CATEGORIES.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Manufacturer</span>
            <input value={manufacturer} onChange={(e) => setManufacturer(e.target.value)} />
          </label>
          <label className="field">
            <span>Model</span>
            <input value={model} onChange={(e) => setModel(e.target.value)} />
          </label>
          {error ? <div style={{ color: "var(--red)" }}>{error}</div> : null}
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button className="btn btn-primary">Save machine</button>
          </div>
        </div>
      </form>
    </div>
  );
}
