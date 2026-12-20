export type MachineStatus = "operational" | "needs_attention" | "out_of_order";
export type WorkOrderStatus =
  | "open"
  | "in_progress"
  | "waiting_on_parts"
  | "resolved";
export type Severity = "minor" | "needs_repair" | "unsafe";
export type ReporterRole = "member" | "staff";
export type Priority = "low" | "medium" | "high" | "critical";
export type PmCadence = "weekly" | "monthly" | "quarterly";

export type Gym = {
  id: string;
  name: string;
  city: string;
  address: string;
  createdAt: string;
};

export type Zone = {
  id: string;
  gymId: string;
  name: string;
  sortOrder: number;
};

export type Machine = {
  id: string;
  gymId: string;
  zoneId: string;
  name: string;
  assetTag: string;
  category: string;
  manufacturer: string;
  model: string;
  serial: string;
  status: MachineStatus;
  notes: string;
  /** Machine reference photo: "/machine-photos/..." (bundled) or an uploaded filename served via /api/uploads/. */
  photoPath: string | null;
  createdAt: string;
};

export type WorkOrder = {
  id: string;
  machineId: string;
  gymId: string;
  category: string;
  severity: Severity;
  description: string;
  photoPath: string | null;
  reporterName: string;
  reporterRole: ReporterRole | "";
  status: WorkOrderStatus;
  priority: Priority;
  technicianNotes: string;
  partsUsed: string;
  repairCost: number | null;
  createdAt: string;
  updatedAt: string;
  resolvedAt: string | null;
};

export type PmTask = {
  id: string;
  gymId: string;
  machineId: string | null;
  zoneId: string | null;
  title: string;
  cadence: PmCadence;
  intervalDays: number;
  nextDue: string;
  lastCompleted: string | null;
};

export type PmCompletion = {
  id: string;
  pmTaskId: string;
  completedAt: string;
  notes: string;
};

export type MachineWithMeta = Machine & {
  gymName: string;
  zoneName: string;
  openTickets: number;
};

export type WorkOrderWithMeta = WorkOrder & {
  machineName: string;
  assetTag: string;
  zoneName: string;
  gymName: string;
  machineStatus: MachineStatus;
};

export type PmTaskWithMeta = PmTask & {
  gymName: string;
  machineName: string | null;
  zoneName: string | null;
  assetTag: string | null;
  overdue: boolean;
};

export type DashboardKpis = {
  openWorkOrders: number;
  outOfOrderMachines: number;
  fixed30d: number;
  estimatedCost30d: number;
  avgFixHours: number | null;
};
