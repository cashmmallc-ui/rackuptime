import {
  severityLabel,
  statusLabel,
  workOrderStatusLabel,
} from "@/lib/constants";
import type { MachineStatus, Priority, Severity, WorkOrderStatus } from "@/lib/types";

export function MachineStatusBadge({ status }: { status: MachineStatus }) {
  return <span className={`badge badge-${status}`}>{statusLabel(status)}</span>;
}

export function WorkOrderStatusBadge({ status }: { status: WorkOrderStatus }) {
  return (
    <span className={`badge badge-${status}`}>{workOrderStatusLabel(status)}</span>
  );
}

export function SeverityBadge({ severity }: { severity: Severity }) {
  return <span className={`badge badge-${severity}`}>{severityLabel(severity)}</span>;
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  return <span className={`badge badge-${priority}`}>{priority}</span>;
}
