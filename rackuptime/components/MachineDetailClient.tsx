"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { MachineStatusBadge, WorkOrderStatusBadge } from "@/components/Badges";
import { MachinePhotoPlaceholder } from "@/components/MachineThumb";
import { QrSvg } from "@/components/QrSvg";
import { machinePhotoUrl } from "@/lib/machine-photo";
import { MACHINE_STATUSES } from "@/lib/constants";
import { formatDateTime } from "@/lib/format";
import type { MachineStatus, MachineWithMeta, WorkOrderWithMeta, Zone } from "@/lib/types";

export function MachineDetailClient({
  machine,
  zones,
  history,
  qrSvg,
  reportUrl,
}: {
  machine: MachineWithMeta;
  zones: Zone[];
  history: WorkOrderWithMeta[];
  qrSvg: string;
  reportUrl: string;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const photoInput = useRef<HTMLInputElement>(null);
  const photoUrl = machinePhotoUrl(machine.photoPath);

  async function uploadPhoto(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setPhotoBusy(true);
    setPhotoError("");
    try {
      const body = new FormData();
      body.append("photo", file);
      const response = await fetch(`/api/machines/${machine.id}/photo`, { method: "POST", body });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setPhotoError(data.error ?? "Could not upload photo");
        return;
      }
      router.refresh();
    } catch {
      setPhotoError("Could not upload photo");
    } finally {
      setPhotoBusy(false);
    }
  }

  async function removePhoto() {
    if (!window.confirm("Remove this machine photo?")) return;
    setPhotoBusy(true);
    setPhotoError("");
    try {
      const response = await fetch(`/api/machines/${machine.id}/photo`, { method: "DELETE" });
      if (!response.ok) {
        setPhotoError("Could not remove photo");
        return;
      }
      router.refresh();
    } finally {
      setPhotoBusy(false);
    }
  }
  const [form, setForm] = useState({
    name: machine.name,
    assetTag: machine.assetTag,
    zoneId: machine.zoneId,
    manufacturer: machine.manufacturer,
    model: machine.model,
    serial: machine.serial,
    status: machine.status,
    notes: machine.notes,
  });

  async function save(event: React.FormEvent) {
    event.preventDefault();
    await fetch(`/api/machines/${machine.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setEditing(false);
    router.refresh();
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <div>
          <Link href="/equipment" style={{ color: "var(--muted)", fontWeight: 700 }}>
            ← Equipment
          </Link>
          <h1 className="display" style={{ fontSize: 48, margin: "6px 0 0" }}>
            {machine.name}
          </h1>
          <div style={{ color: "var(--muted)" }}>
            {machine.gymName} · {machine.zoneName} · {machine.assetTag}
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "start" }}>
          <MachineStatusBadge status={machine.status} />
          <button className="btn btn-ghost" onClick={() => setShowQr(true)}>
            QR sticker
          </button>
          <Link href={`/report/${machine.id}`} className="btn btn-lime">
            Preview member scan page
          </Link>
          <button className="btn btn-primary" onClick={() => setEditing(true)}>
            Edit
          </button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: 16 }} className="machine-split">
        <section className="panel" style={{ padding: 16 }}>
          <QrSvg svg={qrSvg} label={`QR code for ${machine.name}`} />
          <p style={{ fontSize: 13, wordBreak: "break-all", color: "var(--muted)" }}>{reportUrl}</p>
          <p style={{ marginBottom: 0 }}>Scan to report an issue. No login required.</p>
        </section>
        <section className="panel" style={{ padding: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <h2 className="display" style={{ margin: 0, fontSize: 28 }}>
              Machine photo
            </h2>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button
                type="button"
                className="btn btn-primary"
                disabled={photoBusy}
                onClick={() => photoInput.current?.click()}
              >
                {photoBusy ? "Uploading…" : photoUrl ? "Replace photo" : "Upload / Take photo"}
              </button>
              {photoUrl ? (
                <button type="button" className="btn btn-ghost" disabled={photoBusy} onClick={removePhoto}>
                  Remove
                </button>
              ) : null}
            </div>
          </div>
          {/* No capture attribute: on iPhone this lets you choose Take Photo or Photo Library. */}
          <input
            ref={photoInput}
            type="file"
            accept="image/*"
            onChange={uploadPhoto}
            style={{ display: "none" }}
          />
          <div className={photoUrl ? "machine-photo-frame" : "machine-photo-frame machine-photo-empty"} style={{ marginTop: 12 }}>
            {photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photoUrl} alt={`Photo of ${machine.name}`} />
            ) : (
              <>
                <MachinePhotoPlaceholder size={56} />
                <span>No photo yet. Add one so staff and members can spot this machine.</span>
              </>
            )}
          </div>
          {photoError ? <div style={{ color: "var(--red)", marginTop: 8 }}>{photoError}</div> : null}

          <h2 className="display" style={{ marginTop: 18, fontSize: 28 }}>
            Asset details
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div>
              <div style={{ color: "var(--muted)", fontSize: 12, fontWeight: 800 }}>MANUFACTURER</div>
              {machine.manufacturer || "—"}
            </div>
            <div>
              <div style={{ color: "var(--muted)", fontSize: 12, fontWeight: 800 }}>MODEL</div>
              {machine.model || "—"}
            </div>
            <div>
              <div style={{ color: "var(--muted)", fontSize: 12, fontWeight: 800 }}>SERIAL</div>
              {machine.serial || "—"}
            </div>
            <div>
              <div style={{ color: "var(--muted)", fontSize: 12, fontWeight: 800 }}>CATEGORY</div>
              {machine.category}
            </div>
          </div>
          {machine.notes ? <p>{machine.notes}</p> : null}
        </section>
      </div>

      <section className="panel" style={{ overflowX: "auto" }}>
        <div style={{ padding: "16px 16px 0" }}>
          <h2 className="display" style={{ margin: 0, fontSize: 28 }}>
            Maintenance history
          </h2>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>Issue</th>
              <th>Status</th>
              <th>Reported</th>
              <th>Photo</th>
            </tr>
          </thead>
          <tbody>
            {history.map((order) => (
              <tr key={order.id}>
                <td>
                  <Link href={`/work-orders/${order.id}`} style={{ fontWeight: 800 }}>
                    {order.category}
                  </Link>
                  <div style={{ color: "var(--muted)", fontSize: 13 }}>{order.description}</div>
                </td>
                <td>
                  <WorkOrderStatusBadge status={order.status} />
                </td>
                <td>{formatDateTime(order.createdAt)}</td>
                <td>
                  {order.photoPath ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="thumb" src={`/api/uploads/${order.photoPath}`} alt="Issue photo" />
                  ) : (
                    "—"
                  )}
                </td>
              </tr>
            ))}
            {history.length === 0 ? (
              <tr>
                <td colSpan={4} style={{ color: "var(--muted)" }}>
                  No tickets yet for this machine.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </section>

      {editing ? (
        <div className="modal-backdrop" onClick={() => setEditing(false)}>
          <form className="modal" onClick={(event) => event.stopPropagation()} onSubmit={save}>
            <h2 className="display" style={{ marginTop: 0, fontSize: 32 }}>
              Edit machine
            </h2>
            <div style={{ display: "grid", gap: 12 }}>
              <label className="field">
                <span>Name</span>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </label>
              <label className="field">
                <span>Asset tag</span>
                <input
                  value={form.assetTag}
                  onChange={(e) => setForm({ ...form, assetTag: e.target.value })}
                />
              </label>
              <label className="field">
                <span>Zone</span>
                <select
                  value={form.zoneId}
                  onChange={(e) => setForm({ ...form, zoneId: e.target.value })}
                >
                  {zones.map((zone) => (
                    <option key={zone.id} value={zone.id}>
                      {zone.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Status</span>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value as MachineStatus })
                  }
                >
                  {MACHINE_STATUSES.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Notes</span>
                <textarea
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
              </label>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                <button type="button" className="btn btn-ghost" onClick={() => setEditing(false)}>
                  Cancel
                </button>
                <button className="btn btn-primary">Save</button>
              </div>
            </div>
          </form>
        </div>
      ) : null}

      {showQr ? (
        <div className="modal-backdrop" onClick={() => setShowQr(false)}>
          <div className="modal" onClick={(event) => event.stopPropagation()}>
            <div className="sticker">
              <QrSvg svg={qrSvg} label={`QR code for ${machine.name}`} />
              <div>
                <div style={{ fontWeight: 800 }}>{machine.gymName}</div>
                <div className="display" style={{ fontSize: 28, lineHeight: 1 }}>
                  {machine.name}
                </div>
                <div>
                  {machine.assetTag} · {machine.zoneName}
                </div>
                <strong>Scan to report an issue</strong>
                <div className="sticker-brand">Powered by RackUptime</div>
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 14 }}>
              <button className="btn btn-ghost" onClick={() => setShowQr(false)}>
                Close
              </button>
              <button className="btn btn-primary" onClick={() => window.print()}>
                Print sticker
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <style>{`
        @media (max-width: 800px) {
          .machine-split { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
