import { cookies } from "next/headers";
import { GYM_COOKIE, priorityFromSeverity } from "./constants";
import { getDb } from "./db";
import { daysFromNow } from "./format";
import { createId } from "./ids";
export { machinePhotoUrl } from "./machine-photo";
import type {
  DashboardKpis,
  Gym,
  Machine,
  MachineStatus,
  MachineWithMeta,
  PmTask,
  PmTaskWithMeta,
  Severity,
  WorkOrder,
  WorkOrderStatus,
  WorkOrderWithMeta,
  Zone,
} from "./types";

type GymRow = {
  id: string;
  name: string;
  city: string;
  address: string;
  created_at: string;
};
type ZoneRow = {
  id: string;
  gym_id: string;
  name: string;
  sort_order: number;
};
type MachineRow = {
  id: string;
  gym_id: string;
  zone_id: string;
  name: string;
  asset_tag: string;
  category: string;
  manufacturer: string;
  model: string;
  serial: string;
  status: MachineStatus;
  notes: string;
  photo_path?: string | null;
  created_at: string;
};
type WorkOrderRow = {
  id: string;
  machine_id: string;
  gym_id: string;
  category: string;
  severity: Severity;
  description: string;
  photo_path: string | null;
  reporter_name: string;
  reporter_role: string;
  status: WorkOrderStatus;
  priority: WorkOrder["priority"];
  technician_notes: string;
  parts_used: string;
  repair_cost: number | null;
  created_at: string;
  updated_at: string;
  resolved_at: string | null;
};
type PmRow = {
  id: string;
  gym_id: string;
  machine_id: string | null;
  zone_id: string | null;
  title: string;
  cadence: PmTask["cadence"];
  interval_days: number;
  next_due: string;
  last_completed: string | null;
};

function mapGym(row: GymRow): Gym {
  return {
    id: row.id,
    name: row.name,
    city: row.city,
    address: row.address,
    createdAt: row.created_at,
  };
}

function mapZone(row: ZoneRow): Zone {
  return {
    id: row.id,
    gymId: row.gym_id,
    name: row.name,
    sortOrder: row.sort_order,
  };
}

function mapMachine(row: MachineRow): Machine {
  return {
    id: row.id,
    gymId: row.gym_id,
    zoneId: row.zone_id,
    name: row.name,
    assetTag: row.asset_tag,
    category: row.category,
    manufacturer: row.manufacturer,
    model: row.model,
    serial: row.serial,
    status: row.status,
    notes: row.notes,
    photoPath: row.photo_path ?? null,
    createdAt: row.created_at,
  };
}

function mapWorkOrder(row: WorkOrderRow): WorkOrder {
  return {
    id: row.id,
    machineId: row.machine_id,
    gymId: row.gym_id,
    category: row.category,
    severity: row.severity,
    description: row.description,
    photoPath: row.photo_path,
    reporterName: row.reporter_name,
    reporterRole: (row.reporter_role as WorkOrder["reporterRole"]) || "",
    status: row.status,
    priority: row.priority,
    technicianNotes: row.technician_notes,
    partsUsed: row.parts_used,
    repairCost: row.repair_cost,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    resolvedAt: row.resolved_at,
  };
}

function mapPm(row: PmRow): PmTask {
  return {
    id: row.id,
    gymId: row.gym_id,
    machineId: row.machine_id,
    zoneId: row.zone_id,
    title: row.title,
    cadence: row.cadence,
    intervalDays: row.interval_days,
    nextDue: row.next_due,
    lastCompleted: row.last_completed,
  };
}

export function listGyms(): Gym[] {
  const rows = getDb()
    .prepare("SELECT * FROM gyms ORDER BY name ASC")
    .all() as GymRow[];
  return rows.map(mapGym);
}

export function getGym(id: string): Gym | null {
  const row = getDb().prepare("SELECT * FROM gyms WHERE id = ?").get(id) as
    | GymRow
    | undefined;
  return row ? mapGym(row) : null;
}

export async function getSelectedGymId(): Promise<string> {
  const gyms = listGyms();
  const cookieStore = await cookies();
  const selected = cookieStore.get(GYM_COOKIE)?.value;
  if (selected && gyms.some((gym) => gym.id === selected)) return selected;
  return gyms[0]?.id ?? "";
}

export function listZones(gymId: string): Zone[] {
  const rows = getDb()
    .prepare("SELECT * FROM zones WHERE gym_id = ? ORDER BY sort_order, name")
    .all(gymId) as ZoneRow[];
  return rows.map(mapZone);
}

export function getZone(id: string): Zone | null {
  const row = getDb().prepare("SELECT * FROM zones WHERE id = ?").get(id) as
    | ZoneRow
    | undefined;
  return row ? mapZone(row) : null;
}

export function listMachines(gymId?: string): MachineWithMeta[] {
  const sql = `
    SELECT m.*, g.name AS gym_name, z.name AS zone_name,
      (SELECT COUNT(*) FROM work_orders w WHERE w.machine_id = m.id AND w.status != 'resolved') AS open_tickets
    FROM machines m
    JOIN gyms g ON g.id = m.gym_id
    JOIN zones z ON z.id = m.zone_id
    ${gymId ? "WHERE m.gym_id = ?" : ""}
    ORDER BY z.sort_order, m.name
  `;
  const rows = (
    gymId ? getDb().prepare(sql).all(gymId) : getDb().prepare(sql).all()
  ) as Array<
    MachineRow & { gym_name: string; zone_name: string; open_tickets: number }
  >;
  return rows.map((row) => ({
    ...mapMachine(row),
    gymName: row.gym_name,
    zoneName: row.zone_name,
    openTickets: row.open_tickets,
  }));
}

export function getMachine(id: string): MachineWithMeta | null {
  const row = getDb()
    .prepare(
      `
      SELECT m.*, g.name AS gym_name, z.name AS zone_name,
        (SELECT COUNT(*) FROM work_orders w WHERE w.machine_id = m.id AND w.status != 'resolved') AS open_tickets
      FROM machines m
      JOIN gyms g ON g.id = m.gym_id
      JOIN zones z ON z.id = m.zone_id
      WHERE m.id = ?
    `,
    )
    .get(id) as
    | (MachineRow & { gym_name: string; zone_name: string; open_tickets: number })
    | undefined;
  if (!row) return null;
  return {
    ...mapMachine(row),
    gymName: row.gym_name,
    zoneName: row.zone_name,
    openTickets: row.open_tickets,
  };
}

export function listWorkOrders(filters?: {
  gymId?: string;
  machineId?: string;
  status?: WorkOrderStatus | "active";
}): WorkOrderWithMeta[] {
  const clauses: string[] = [];
  const params: unknown[] = [];
  if (filters?.gymId) {
    clauses.push("w.gym_id = ?");
    params.push(filters.gymId);
  }
  if (filters?.machineId) {
    clauses.push("w.machine_id = ?");
    params.push(filters.machineId);
  }
  if (filters?.status === "active") {
    clauses.push("w.status != 'resolved'");
  } else if (filters?.status) {
    clauses.push("w.status = ?");
    params.push(filters.status);
  }
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const rows = getDb()
    .prepare(
      `
      SELECT w.*, m.name AS machine_name, m.asset_tag, m.status AS machine_status,
        z.name AS zone_name, g.name AS gym_name
      FROM work_orders w
      JOIN machines m ON m.id = w.machine_id
      JOIN zones z ON z.id = m.zone_id
      JOIN gyms g ON g.id = w.gym_id
      ${where}
      ORDER BY
        CASE w.status
          WHEN 'open' THEN 0
          WHEN 'in_progress' THEN 1
          WHEN 'waiting_on_parts' THEN 2
          ELSE 3
        END,
        CASE w.priority
          WHEN 'critical' THEN 0
          WHEN 'high' THEN 1
          WHEN 'medium' THEN 2
          ELSE 3
        END,
        w.created_at DESC
    `,
    )
    .all(...params) as Array<
    WorkOrderRow & {
      machine_name: string;
      asset_tag: string;
      machine_status: MachineStatus;
      zone_name: string;
      gym_name: string;
    }
  >;
  return rows.map((row) => ({
    ...mapWorkOrder(row),
    machineName: row.machine_name,
    assetTag: row.asset_tag,
    zoneName: row.zone_name,
    gymName: row.gym_name,
    machineStatus: row.machine_status,
  }));
}

export function getWorkOrder(id: string): WorkOrderWithMeta | null {
  const row = getDb()
    .prepare(
      `
      SELECT w.*, m.name AS machine_name, m.asset_tag, m.status AS machine_status,
        z.name AS zone_name, g.name AS gym_name
      FROM work_orders w
      JOIN machines m ON m.id = w.machine_id
      JOIN zones z ON z.id = m.zone_id
      JOIN gyms g ON g.id = w.gym_id
      WHERE w.id = ?
    `,
    )
    .get(id) as
    | (WorkOrderRow & {
        machine_name: string;
        asset_tag: string;
        machine_status: MachineStatus;
        zone_name: string;
        gym_name: string;
      })
    | undefined;
  if (!row) return null;
  return {
    ...mapWorkOrder(row),
    machineName: row.machine_name,
    assetTag: row.asset_tag,
    zoneName: row.zone_name,
    gymName: row.gym_name,
    machineStatus: row.machine_status,
  };
}

export function listPmTasks(gymId?: string): PmTaskWithMeta[] {
  const sql = `
    SELECT p.*, g.name AS gym_name, m.name AS machine_name, m.asset_tag, z.name AS zone_name
    FROM pm_tasks p
    JOIN gyms g ON g.id = p.gym_id
    LEFT JOIN machines m ON m.id = p.machine_id
    LEFT JOIN zones z ON z.id = p.zone_id
    ${gymId ? "WHERE p.gym_id = ?" : ""}
    ORDER BY p.next_due ASC
  `;
  const rows = (
    gymId ? getDb().prepare(sql).all(gymId) : getDb().prepare(sql).all()
  ) as Array<
    PmRow & {
      gym_name: string;
      machine_name: string | null;
      asset_tag: string | null;
      zone_name: string | null;
    }
  >;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return rows.map((row) => {
    const due = new Date(row.next_due);
    due.setHours(0, 0, 0, 0);
    return {
      ...mapPm(row),
      gymName: row.gym_name,
      machineName: row.machine_name,
      zoneName: row.zone_name,
      assetTag: row.asset_tag,
      overdue: due.getTime() < today.getTime(),
    };
  });
}

export function getDashboardKpis(gymId: string): DashboardKpis {
  const db = getDb();
  const openWorkOrders = (
    db
      .prepare(
        "SELECT COUNT(*) AS count FROM work_orders WHERE gym_id = ? AND status != 'resolved'",
      )
      .get(gymId) as { count: number }
  ).count;
  const outOfOrderMachines = (
    db
      .prepare(
        "SELECT COUNT(*) AS count FROM machines WHERE gym_id = ? AND status = 'out_of_order'",
      )
      .get(gymId) as { count: number }
  ).count;
  const since = new Date(Date.now() - 30 * 24 * 3600_000).toISOString();
  const resolved = db
    .prepare(
      `
      SELECT repair_cost, created_at, resolved_at
      FROM work_orders
      WHERE gym_id = ? AND status = 'resolved' AND resolved_at >= ?
    `,
    )
    .all(gymId, since) as Array<{
    repair_cost: number | null;
    created_at: string;
    resolved_at: string;
  }>;
  const estimatedCost30d = resolved.reduce(
    (sum, row) => sum + (row.repair_cost ?? 0),
    0,
  );
  const durations = resolved
    .map((row) => {
      const hours =
        (new Date(row.resolved_at).getTime() -
          new Date(row.created_at).getTime()) /
        3600_000;
      return hours;
    })
    .filter((hours) => hours >= 0);
  const avgFixHours =
    durations.length === 0
      ? null
      : durations.reduce((sum, hours) => sum + hours, 0) / durations.length;

  return {
    openWorkOrders,
    outOfOrderMachines,
    fixed30d: resolved.length,
    estimatedCost30d,
    avgFixHours,
  };
}

export function createGym(input: {
  name: string;
  city?: string;
  address?: string;
  zones?: string[];
}): Gym {
  const db = getDb();
  const id = createId("gym");
  const createdAt = new Date().toISOString();
  db.prepare(
    "INSERT INTO gyms (id, name, city, address, created_at) VALUES (?, ?, ?, ?, ?)",
  ).run(id, input.name.trim(), input.city?.trim() ?? "", input.address?.trim() ?? "", createdAt);

  const zones =
    input.zones && input.zones.length > 0
      ? input.zones
      : [
          "Cable & Pulley",
          "Free Weights",
          "Cardio Deck",
          "Turf & Functional",
          "Leg Room",
        ];
  const insertZone = db.prepare(
    "INSERT INTO zones (id, gym_id, name, sort_order) VALUES (?, ?, ?, ?)",
  );
  zones.forEach((name, index) => {
    insertZone.run(createId("zn"), id, name.trim(), index);
  });
  const createdZones = listZones(id);
  const cable = createdZones.find((zone) => zone.name === "Cable & Pulley");
  const cardio = createdZones.find((zone) => zone.name === "Cardio Deck");
  const legs = createdZones.find((zone) => zone.name === "Leg Room");
  if (cable) {
    createPmTask({
      gymId: id,
      zoneId: cable.id,
      title: "Weekly cable fraying inspection",
      cadence: "weekly",
      nextDue: daysFromNow(7),
    });
  }
  if (cardio) {
    createPmTask({
      gymId: id,
      zoneId: cardio.id,
      title: "Monthly treadmill belt lubrication",
      cadence: "monthly",
      nextDue: daysFromNow(30),
    });
  }
  if (legs) {
    createPmTask({
      gymId: id,
      zoneId: legs.id,
      title: "Quarterly bolt and pin check — Leg Room",
      cadence: "quarterly",
      nextDue: daysFromNow(90),
    });
  }
  return getGym(id)!;
}

export function createZone(gymId: string, name: string): Zone {
  const db = getDb();
  const existing = listZones(gymId);
  const id = createId("zn");
  db.prepare(
    "INSERT INTO zones (id, gym_id, name, sort_order) VALUES (?, ?, ?, ?)",
  ).run(id, gymId, name.trim(), existing.length);
  return getZone(id)!;
}

export function createMachine(input: {
  gymId: string;
  zoneId: string;
  name: string;
  assetTag: string;
  category?: string;
  manufacturer?: string;
  model?: string;
  serial?: string;
  notes?: string;
}): MachineWithMeta {
  const id = createId("mc");
  getDb()
    .prepare(
      `
      INSERT INTO machines (
        id, gym_id, zone_id, name, asset_tag, category, manufacturer, model, serial, status, notes, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'operational', ?, ?)
    `,
    )
    .run(
      id,
      input.gymId,
      input.zoneId,
      input.name.trim(),
      input.assetTag.trim(),
      input.category?.trim() || "Strength",
      input.manufacturer?.trim() ?? "",
      input.model?.trim() ?? "",
      input.serial?.trim() ?? "",
      input.notes?.trim() ?? "",
      new Date().toISOString(),
    );
  return getMachine(id)!;
}


export function setMachinePhoto(id: string, photoPath: string | null): MachineWithMeta | null {
  const current = getMachine(id);
  if (!current) return null;
  getDb().prepare("UPDATE machines SET photo_path = ? WHERE id = ?").run(photoPath, id);
  return getMachine(id);
}

export function updateMachine(
  id: string,
  input: Partial<{
    zoneId: string;
    name: string;
    assetTag: string;
    category: string;
    manufacturer: string;
    model: string;
    serial: string;
    status: MachineStatus;
    notes: string;
  }>,
): MachineWithMeta | null {
  const current = getMachine(id);
  if (!current) return null;
  getDb()
    .prepare(
      `
      UPDATE machines SET
        zone_id = ?, name = ?, asset_tag = ?, category = ?, manufacturer = ?,
        model = ?, serial = ?, status = ?, notes = ?
      WHERE id = ?
    `,
    )
    .run(
      input.zoneId ?? current.zoneId,
      input.name?.trim() ?? current.name,
      input.assetTag?.trim() ?? current.assetTag,
      input.category?.trim() ?? current.category,
      input.manufacturer?.trim() ?? current.manufacturer,
      input.model?.trim() ?? current.model,
      input.serial?.trim() ?? current.serial,
      input.status ?? current.status,
      input.notes ?? current.notes,
      id,
    );
  return getMachine(id);
}

export function createPublicReport(input: {
  machineId: string;
  category: string;
  severity: Severity;
  description: string;
  photoPath?: string | null;
  reporterName?: string;
  reporterRole?: string;
}): WorkOrderWithMeta {
  const machine = getMachine(input.machineId);
  if (!machine) {
    throw new Error("Machine not found");
  }
  const id = createId("wo");
  const now = new Date().toISOString();
  getDb()
    .prepare(
      `
      INSERT INTO work_orders (
        id, machine_id, gym_id, category, severity, description, photo_path, reporter_name, reporter_role,
        status, priority, technician_notes, parts_used, repair_cost, created_at, updated_at, resolved_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'open', ?, '', '', NULL, ?, ?, NULL)
    `,
    )
    .run(
      id,
      machine.id,
      machine.gymId,
      input.category,
      input.severity,
      input.description.trim(),
      input.photoPath ?? null,
      input.reporterName?.trim() ?? "",
      input.reporterRole ?? "",
      priorityFromSeverity(input.severity),
      now,
      now,
    );

  const nextStatus: MachineStatus =
    input.severity === "unsafe"
      ? "out_of_order"
      : machine.status === "out_of_order"
        ? "out_of_order"
        : "needs_attention";
  getDb()
    .prepare("UPDATE machines SET status = ? WHERE id = ?")
    .run(nextStatus, machine.id);

  return getWorkOrder(id)!;
}

function recomputeMachineStatus(machineId: string) {
  const active = listWorkOrders({ machineId, status: "active" });
  let status: MachineStatus = "operational";
  if (active.some((order) => order.severity === "unsafe")) {
    status = "out_of_order";
  } else if (active.length > 0) {
    status = "needs_attention";
  }
  getDb().prepare("UPDATE machines SET status = ? WHERE id = ?").run(status, machineId);
}

export function updateWorkOrder(
  id: string,
  input: Partial<{
    status: WorkOrderStatus;
    technicianNotes: string;
    partsUsed: string;
    repairCost: number | null;
    priority: WorkOrder["priority"];
  }>,
): WorkOrderWithMeta | null {
  const current = getWorkOrder(id);
  if (!current) return null;
  const now = new Date().toISOString();
  const nextStatus = input.status ?? current.status;
  const resolvedAt =
    nextStatus === "resolved"
      ? current.resolvedAt ?? now
      : nextStatus !== current.status
        ? null
        : current.resolvedAt;

  getDb()
    .prepare(
      `
      UPDATE work_orders SET
        status = ?, technician_notes = ?, parts_used = ?, repair_cost = ?,
        priority = ?, updated_at = ?, resolved_at = ?
      WHERE id = ?
    `,
    )
    .run(
      nextStatus,
      input.technicianNotes ?? current.technicianNotes,
      input.partsUsed ?? current.partsUsed,
      input.repairCost === undefined ? current.repairCost : input.repairCost,
      input.priority ?? current.priority,
      now,
      resolvedAt,
      id,
    );

  recomputeMachineStatus(current.machineId);
  return getWorkOrder(id);
}

export function createPmTask(input: {
  gymId: string;
  machineId?: string | null;
  zoneId?: string | null;
  title: string;
  cadence: PmTask["cadence"];
  nextDue?: string;
}): PmTaskWithMeta {
  const interval =
    input.cadence === "weekly" ? 7 : input.cadence === "monthly" ? 30 : 90;
  const id = createId("pm");
  getDb()
    .prepare(
      `
      INSERT INTO pm_tasks (id, gym_id, machine_id, zone_id, title, cadence, interval_days, next_due, last_completed)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL)
    `,
    )
    .run(
      id,
      input.gymId,
      input.machineId ?? null,
      input.zoneId ?? null,
      input.title.trim(),
      input.cadence,
      interval,
      input.nextDue ?? daysFromNow(interval),
    );
  return listPmTasks(input.gymId).find((task) => task.id === id)!;
}

export function completePmTask(id: string, notes = ""): PmTaskWithMeta | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM pm_tasks WHERE id = ?").get(id) as
    | PmRow
    | undefined;
  if (!row) return null;
  const now = new Date();
  const next = new Date(now);
  next.setDate(next.getDate() + row.interval_days);
  db.prepare(
    "INSERT INTO pm_completions (id, pm_task_id, completed_at, notes) VALUES (?, ?, ?, ?)",
  ).run(createId("pmc"), id, now.toISOString(), notes);
  db.prepare(
    "UPDATE pm_tasks SET last_completed = ?, next_due = ? WHERE id = ?",
  ).run(now.toISOString(), next.toISOString(), id);
  return listPmTasks(row.gym_id).find((task) => task.id === id) ?? null;
}

export function listPmCompletions(pmTaskId: string) {
  return getDb()
    .prepare(
      "SELECT * FROM pm_completions WHERE pm_task_id = ? ORDER BY completed_at DESC",
    )
    .all(pmTaskId) as Array<{
    id: string;
    pm_task_id: string;
    completed_at: string;
    notes: string;
  }>;
}
