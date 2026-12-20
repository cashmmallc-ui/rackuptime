import type {
  MachineStatus,
  PmCadence,
  Priority,
  ReporterRole,
  Severity,
  WorkOrderStatus,
} from "./types";

export const APP_NAME = "RackUptime";
export const APP_TAGLINE = "QR equipment maintenance for commercial gyms";
export const APP_DOMAIN = "rackuptime.com";
export const GYM_COOKIE = "rackuptime_gym";

export const DEFAULT_ZONES = [
  "Cable & Pulley",
  "Free Weights",
  "Cardio Deck",
  "Turf & Functional",
  "Leg Room",
] as const;

export const ISSUE_CATEGORIES = [
  "Frayed Cable",
  "Loose Bolt / Hardware",
  "Torn Pad / Upholstery",
  "Weight Stack / Pin",
  "Display / Power",
  "Noise / Alignment",
  "Safety Hazard",
  "Other",
] as const;

export const SEVERITIES: { value: Severity; label: string; hint: string }[] = [
  { value: "minor", label: "Minor", hint: "Usable, but should be logged" },
  { value: "needs_repair", label: "Needs Repair", hint: "Fix soon, keep an eye on it" },
  {
    value: "unsafe",
    label: "Unsafe / Out of Order",
    hint: "Take the machine out of service",
  },
];

export const MACHINE_STATUSES: { value: MachineStatus; label: string }[] = [
  { value: "operational", label: "Operational" },
  { value: "needs_attention", label: "Needs Attention" },
  { value: "out_of_order", label: "Out of Order" },
];

export const WORK_ORDER_STATUSES: { value: WorkOrderStatus; label: string }[] = [
  { value: "open", label: "Open" },
  { value: "in_progress", label: "In Progress" },
  { value: "waiting_on_parts", label: "Waiting on Parts" },
  { value: "resolved", label: "Resolved" },
];

export const REPORTER_ROLES: { value: ReporterRole; label: string }[] = [
  { value: "member", label: "Member" },
  { value: "staff", label: "Staff" },
];

export const MACHINE_CATEGORIES = [
  "Cable",
  "Strength",
  "Cardio",
  "Functional",
  "Free Weights",
] as const;

export const CADENCE_DAYS: Record<PmCadence, number> = {
  weekly: 7,
  monthly: 30,
  quarterly: 90,
};

export function statusLabel(status: MachineStatus): string {
  return MACHINE_STATUSES.find((item) => item.value === status)?.label ?? status;
}

export function workOrderStatusLabel(status: WorkOrderStatus): string {
  return (
    WORK_ORDER_STATUSES.find((item) => item.value === status)?.label ?? status
  );
}

export function severityLabel(severity: Severity): string {
  return SEVERITIES.find((item) => item.value === severity)?.label ?? severity;
}

export function priorityFromSeverity(severity: Severity): Priority {
  if (severity === "unsafe") return "critical";
  if (severity === "needs_repair") return "high";
  return "medium";
}

export function cadenceLabel(cadence: PmCadence): string {
  if (cadence === "weekly") return "Weekly";
  if (cadence === "monthly") return "Monthly";
  return "Quarterly";
}
