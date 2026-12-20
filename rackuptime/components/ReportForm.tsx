"use client";

import { useState } from "react";
import { ISSUE_CATEGORIES, REPORTER_ROLES, SEVERITIES } from "@/lib/constants";
import type { MachineWithMeta, Severity } from "@/lib/types";

export function ReportForm({
  machine,
  onSubmitted,
}: {
  machine: MachineWithMeta;
  onSubmitted?: (machine: MachineWithMeta) => void;
}) {
  const [category, setCategory] = useState("");
  const [severity, setSeverity] = useState<Severity | "">("");
  const [description, setDescription] = useState("");
  const [reporterName, setReporterName] = useState("");
  const [reporterRole, setReporterRole] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!category || !severity) {
      setError("Choose an issue and severity.");
      return;
    }
    setSaving(true);
    setError("");
    const form = new FormData();
    form.set("machineId", machine.id);
    form.set("category", category);
    form.set("severity", severity);
    form.set("description", description);
    form.set("reporterName", reporterName);
    form.set("reporterRole", reporterRole);
    if (photo) form.set("photo", photo);
    const response = await fetch("/api/reports", { method: "POST", body: form });
    const data = await response.json();
    setSaving(false);
    if (!response.ok) {
      setError(data.error ?? "Could not submit report");
      return;
    }
    if (data.machine) onSubmitted?.(data.machine);
    setDone(true);
  }

  if (done) {
    return (
      <div className="panel" style={{ padding: 22 }}>
        <h2 className="display" style={{ fontSize: 36, marginTop: 0 }}>
          Report received
        </h2>
        <p>
          Thanks. The {machine.gymName} maintenance team can see this ticket on the
          floor dashboard now.
        </p>
        <p style={{ color: "var(--muted)", marginBottom: 0 }}>
          If the machine is unsafe, leave it tagged and use another station.
        </p>
      </div>
    );
  }

  return (
    <form className="panel" style={{ padding: 18, display: "grid", gap: 16 }} onSubmit={submit}>
      {machine.openTickets > 0 ? (
        <div
          style={{
            background: "#f8e7c4",
            color: "#8a5a08",
            borderRadius: 14,
            padding: 12,
            fontWeight: 700,
          }}
        >
          This issue is already reported. You can still send a new report if something
          changed or looks worse.
        </div>
      ) : null}

      <div>
        <div style={{ fontWeight: 800, marginBottom: 8 }}>What is wrong?</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {ISSUE_CATEGORIES.map((item) => (
            <button
              type="button"
              key={item}
              className={`chip ${category === item ? "active" : ""}`}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div style={{ fontWeight: 800, marginBottom: 8 }}>How serious is it?</div>
        <div style={{ display: "grid", gap: 8 }}>
          {SEVERITIES.map((item) => (
            <button
              type="button"
              key={item.value}
              className={`chip ${severity === item.value ? "active" : ""}`}
              style={{ borderRadius: 14, textAlign: "left" }}
              onClick={() => setSeverity(item.value)}
            >
              <strong>{item.label}</strong>
              <div style={{ fontWeight: 500, opacity: 0.8 }}>{item.hint}</div>
            </button>
          ))}
        </div>
      </div>

      <label className="field">
        <span>Short description</span>
        <textarea
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="What did you notice?"
        />
      </label>

      <label className="field">
        <span>Optional photo</span>
        <input
          type="file"
          accept="image/*"
          capture="environment"
          onChange={(event) => setPhoto(event.target.files?.[0] ?? null)}
        />
      </label>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <label className="field">
          <span>Your name (optional)</span>
          <input
            value={reporterName}
            onChange={(event) => setReporterName(event.target.value)}
          />
        </label>
        <label className="field">
          <span>Role</span>
          <select
            value={reporterRole}
            onChange={(event) => setReporterRole(event.target.value)}
          >
            <option value="">Prefer not to say</option>
            {REPORTER_ROLES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {error ? <div style={{ color: "var(--red)", fontWeight: 700 }}>{error}</div> : null}

      <button className="btn btn-primary" disabled={saving} style={{ minHeight: 48 }}>
        {saving ? "Sending…" : "Submit report"}
      </button>
    </form>
  );
}
