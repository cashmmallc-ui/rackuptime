"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  ClipboardList,
  Dumbbell,
  LayoutDashboard,
  Plus,
  QrCode,
  Wrench,
} from "lucide-react";
import type { Gym } from "@/lib/types";

const NAV = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/equipment", label: "Equipment", icon: Dumbbell },
  { href: "/work-orders", label: "Work Orders", icon: Wrench },
  { href: "/pm", label: "Preventive", icon: ClipboardList },
  { href: "/stickers", label: "QR Stickers", icon: QrCode },
];

export function AppShell({
  gyms,
  gymId,
  children,
}: {
  gyms: Gym[];
  gymId: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const current = useMemo(
    () => gyms.find((gym) => gym.id === gymId) ?? gyms[0],
    [gyms, gymId],
  );

  async function switchGym(nextId: string) {
    await fetch("/api/session/gym", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ gymId: nextId }),
    });
    router.refresh();
  }

  return (
    <div className="shell">
      <aside className="sidebar no-print">
        <div className="brand">
          <div className="brand-mark">RU</div>
          <div>
            <div className="display" style={{ fontSize: 24, lineHeight: 1 }}>
              RackUptime
            </div>
            <small>rackuptime.com</small>
          </div>
        </div>
        <nav style={{ display: "grid", gap: 6 }}>
          {NAV.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-link ${active ? "active" : ""}`}
              >
                <Icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div style={{ marginTop: "auto", color: "var(--muted)", fontSize: 13 }}>
          Demo workspace. No login required — scan a QR code from any phone.
        </div>
      </aside>

      <div className="main">
        <div className="topbar no-print">
          <div>
            <div className="display" style={{ fontSize: 18, color: "var(--muted)" }}>
              Active location
            </div>
            <div style={{ fontWeight: 800, fontSize: 22 }}>
              {current?.name ?? "No gym yet"}
            </div>
            <div style={{ color: "var(--muted)", fontSize: 14 }}>
              {current ? `${current.address} · ${current.city}` : "Add a gym to get started"}
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <select
              value={gymId}
              onChange={(event) => switchGym(event.target.value)}
              style={{
                border: "1px solid var(--line)",
                borderRadius: 12,
                padding: "10px 12px",
                background: "var(--panel-2)",
                color: "var(--ink)",
                minWidth: 220,
              }}
            >
              {gyms.map((gym) => (
                <option key={gym.id} value={gym.id}>
                  {gym.name}
                </option>
              ))}
            </select>
            <button className="btn btn-lime" onClick={() => setAdding(true)}>
              <Plus size={16} />
              Add gym
            </button>
          </div>
        </div>
        {children}
      </div>

      <nav className="mobile-nav no-print">
        {NAV.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={active ? "active" : ""}
            >
              <Icon size={18} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {adding ? (
        <AddGymModal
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

function AddGymModal({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: () => void;
}) {
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const response = await fetch("/api/gyms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, city, address }),
    });
    const data = await response.json();
    setSaving(false);
    if (!response.ok) {
      setError(data.error ?? "Could not add gym");
      return;
    }
    onCreated();
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form className="modal" onClick={(event) => event.stopPropagation()} onSubmit={submit}>
        <h2 className="display" style={{ fontSize: 32, margin: "0 0 8px" }}>
          Add a gym
        </h2>
        <p style={{ color: "var(--muted)", marginTop: 0 }}>
          New locations start with the standard floor zones: Cable & Pulley, Free
          Weights, Cardio Deck, Turf & Functional, and Leg Room.
        </p>
        <div style={{ display: "grid", gap: 12 }}>
          <label className="field">
            <span>Gym name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} required />
          </label>
          <label className="field">
            <span>City</span>
            <input value={city} onChange={(e) => setCity(e.target.value)} />
          </label>
          <label className="field">
            <span>Address</span>
            <input value={address} onChange={(e) => setAddress(e.target.value)} />
          </label>
          {error ? <div style={{ color: "var(--red)" }}>{error}</div> : null}
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button className="btn btn-primary" disabled={saving}>
              {saving ? "Saving…" : "Create gym"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
