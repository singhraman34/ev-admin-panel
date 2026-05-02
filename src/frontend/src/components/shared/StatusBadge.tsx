import type { ConnectorStatus, StationStatus } from "@/data/mock-data";
import { cn } from "@/lib/utils";

type Status =
  | StationStatus
  | ConnectorStatus
  | "Active"
  | "Inactive"
  | "Suspended"
  | "Completed"
  | "In Progress"
  | "Failed"
  | "Refunded";

const statusConfig: Record<Status, { label: string; className: string }> = {
  Online: {
    label: "Online",
    className: "bg-primary/15 text-primary border border-primary/30",
  },
  Offline: {
    label: "Offline",
    className: "bg-muted text-muted-foreground border border-border",
  },
  Fault: {
    label: "Fault",
    className:
      "bg-destructive/15 text-destructive border border-destructive/30",
  },
  Available: {
    label: "Available",
    className: "bg-primary/15 text-primary border border-primary/30",
  },
  Charging: {
    label: "Charging",
    className: "bg-chart-2/15 text-chart-2 border border-chart-2/30",
  },
  Active: {
    label: "Active",
    className: "bg-primary/15 text-primary border border-primary/30",
  },
  Inactive: {
    label: "Inactive",
    className: "bg-muted text-muted-foreground border border-border",
  },
  Suspended: {
    label: "Suspended",
    className:
      "bg-destructive/15 text-destructive border border-destructive/30",
  },
  Completed: {
    label: "Completed",
    className: "bg-primary/15 text-primary border border-primary/30",
  },
  "In Progress": {
    label: "In Progress",
    className: "bg-chart-4/15 text-chart-4 border border-chart-4/30",
  },
  Failed: {
    label: "Failed",
    className:
      "bg-destructive/15 text-destructive border border-destructive/30",
  },
  Refunded: {
    label: "Refunded",
    className: "bg-muted text-muted-foreground border border-border",
  },
};

interface StatusBadgeProps {
  status: Status;
  className?: string;
  showDot?: boolean;
}

export function StatusBadge({
  status,
  className,
  showDot = false,
}: StatusBadgeProps) {
  const config = statusConfig[status] ?? {
    label: status,
    className: "bg-muted text-muted-foreground border border-border",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium",
        config.className,
        className,
      )}
    >
      {showDot && (
        <span
          className={cn(
            "h-1.5 w-1.5 rounded-full flex-shrink-0",
            (status === "Online" ||
              status === "Active" ||
              status === "Available" ||
              status === "Completed") &&
              "bg-primary",
            (status === "Charging" || status === "In Progress") && "bg-chart-4",
            (status === "Fault" ||
              status === "Failed" ||
              status === "Suspended") &&
              "bg-destructive",
            (status === "Offline" ||
              status === "Inactive" ||
              status === "Refunded") &&
              "bg-muted-foreground",
          )}
        />
      )}
      {config.label}
    </span>
  );
}
