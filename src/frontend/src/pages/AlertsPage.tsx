import { PageHeader } from "@/components/shared/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import type { Alert, AlertType } from "@/data/mock-data";
import { mockStations } from "@/data/mock-data";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/store/ui-store";
import {
  AlertTriangle,
  Bell,
  Check,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  Info,
  Search,
  ShieldAlert,
  X,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

const TYPE_FILTERS: (AlertType | "all")[] = ["all", "fault", "warning", "info"];

const alertTypeConfig = {
  fault: {
    icon: ShieldAlert,
    color: "text-destructive",
    bg: "bg-destructive/10",
    border: "border-l-destructive",
    cardBg: "bg-destructive/5",
    label: "Fault",
  },
  warning: {
    icon: AlertTriangle,
    color: "text-chart-4",
    bg: "bg-chart-4/10",
    border: "border-l-chart-4",
    cardBg: "bg-chart-4/5",
    label: "Warning",
  },
  info: {
    icon: Info,
    color: "text-primary",
    bg: "bg-primary/10",
    border: "border-l-primary",
    cardBg: "bg-primary/5",
    label: "Info",
  },
};

const recommendedActions: Record<string, string> = {
  fault:
    "Schedule immediate on-site inspection. Check connector hardware and internal diagnostics. Notify maintenance team within 1 hour.",
  warning:
    "Monitor situation closely. Review logs and consider proactive maintenance before the issue escalates.",
  info: "No immediate action required. Review for awareness and update operational notes if needed.",
};

function formatRelativeTime(ts: string) {
  const diff = Date.now() - new Date(ts).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

const SIMULATED_FAULTS = [
  "Overcurrent detected on CCS connector — session terminated.",
  "RFID reader unresponsive. Authentication unavailable.",
  "Ground fault protection triggered. Manual reset required.",
  "Contactor failure detected on connector port 1.",
];

function AlertDetailPanel({
  alert,
  onClose,
  onAcknowledge,
  onDismiss,
}: {
  alert: Alert | null;
  onClose: () => void;
  onAcknowledge: (id: string) => void;
  onDismiss: (id: string) => void;
}) {
  if (!alert) return null;
  const cfg = alertTypeConfig[alert.type];
  const Icon = cfg.icon;

  return (
    <motion.div
      key={alert.id}
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 24 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="bg-card border border-border rounded-xl flex flex-col overflow-hidden"
      style={{ minHeight: 400 }}
      data-ocid="alerts.detail_panel"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-border">
        <div className="flex items-center gap-2">
          <div
            className={cn(
              "h-7 w-7 rounded-lg flex items-center justify-center",
              cfg.bg,
            )}
          >
            <Icon className={cn("h-4 w-4", cfg.color)} />
          </div>
          <span className="text-sm font-semibold text-foreground">
            Alert Detail
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="h-6 w-6 flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
          aria-label="Close"
          data-ocid="alerts.detail_panel.close_button"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-5 space-y-5">
          {/* Type + severity */}
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className={cn(
                "text-xs",
                alert.type === "fault"
                  ? "text-destructive border-destructive/30"
                  : alert.type === "warning"
                    ? "text-chart-4 border-chart-4/30"
                    : "text-primary border-primary/30",
              )}
            >
              {cfg.label}
            </Badge>
            <Badge
              variant="outline"
              className={cn(
                "text-xs capitalize",
                alert.severity === "critical"
                  ? "text-destructive border-destructive/30"
                  : alert.severity === "medium"
                    ? "text-chart-4 border-chart-4/30"
                    : "text-muted-foreground border-border",
              )}
            >
              {alert.severity}
            </Badge>
            {!alert.isRead && (
              <Badge className="text-xs bg-primary/15 text-primary border-primary/30 border">
                Unread
              </Badge>
            )}
          </div>

          {/* Message */}
          <div>
            <p className="text-sm font-semibold text-foreground leading-snug">
              {alert.stationName}
            </p>
            <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
              {alert.message}
            </p>
          </div>

          {/* Meta */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Station", value: alert.stationName },
              { label: "Time", value: formatRelativeTime(alert.timestamp) },
              { label: "Alert ID", value: alert.id },
              { label: "Severity", value: alert.severity },
            ].map((item) => (
              <div key={item.label} className="bg-secondary/30 rounded-lg p-3">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
                  {item.label}
                </p>
                <p className="text-xs font-semibold text-foreground mt-0.5 capitalize">
                  {item.value}
                </p>
              </div>
            ))}
          </div>

          <Separator className="bg-border" />

          {/* Recommended action */}
          <div className="space-y-2">
            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
              Recommended Action
            </p>
            <p className="text-xs text-foreground leading-relaxed bg-secondary/30 rounded-lg p-3">
              {recommendedActions[alert.type]}
            </p>
          </div>

          {/* Action buttons */}
          <div className="space-y-2">
            <Button
              variant="outline"
              size="sm"
              className="w-full h-8 text-xs"
              onClick={() => toast.info(`Navigating to ${alert.stationName}`)}
              data-ocid="alerts.detail_panel.view_station_button"
            >
              <ExternalLink className="h-3.5 w-3.5 mr-1.5" />
              View Station
            </Button>
            {!alert.isRead && (
              <Button
                size="sm"
                className="w-full h-8 text-xs"
                onClick={() => {
                  onAcknowledge(alert.id);
                  toast.success("Alert acknowledged");
                }}
                data-ocid="alerts.detail_panel.acknowledge_button"
              >
                <Check className="h-3.5 w-3.5 mr-1.5" />
                Acknowledge
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              className="w-full h-8 text-xs text-muted-foreground hover:text-destructive"
              onClick={() => {
                onDismiss(alert.id);
                toast.success("Alert dismissed");
                onClose();
              }}
              data-ocid="alerts.detail_panel.dismiss_button"
            >
              <X className="h-3.5 w-3.5 mr-1.5" />
              Dismiss Alert
            </Button>
          </div>
        </div>
      </ScrollArea>
    </motion.div>
  );
}

export function AlertsPage() {
  const { notifications, unreadCount, markAllRead, markRead } = useUIStore();
  const [localAlerts, setLocalAlerts] = useState<Alert[]>(notifications);
  const [typeFilter, setTypeFilter] = useState<AlertType | "all">("all");
  const [search, setSearch] = useState("");
  const [stationFilter, setStationFilter] = useState<string>("all");
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);

  const handleMarkRead = (id: string) => {
    markRead(id);
    setLocalAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, isRead: true } : a)),
    );
    if (selectedAlert?.id === id) {
      setSelectedAlert((prev) => (prev ? { ...prev, isRead: true } : null));
    }
  };

  const handleDismiss = (id: string) => {
    setLocalAlerts((prev) => prev.filter((a) => a.id !== id));
    if (selectedAlert?.id === id) setSelectedAlert(null);
  };

  const simulateAlert = () => {
    const faultIdx = Math.floor(Math.random() * SIMULATED_FAULTS.length);
    const stationIdx = Math.floor(Math.random() * mockStations.length);
    const station = mockStations[stationIdx];
    const newAlert: Alert = {
      id: `sim-${Date.now()}`,
      type: "fault",
      stationId: station.id,
      stationName: station.name,
      message: SIMULATED_FAULTS[faultIdx],
      timestamp: new Date().toISOString(),
      isRead: false,
      severity: "critical",
    };
    setLocalAlerts((prev) => [newAlert, ...prev]);
    toast.error(`New fault at ${station.name}`);
  };

  const filtered = localAlerts
    .filter((a) => typeFilter === "all" || a.type === typeFilter)
    .filter((a) => stationFilter === "all" || a.stationId === stationFilter)
    .filter(
      (a) =>
        !search ||
        a.message.toLowerCase().includes(search.toLowerCase()) ||
        a.stationName.toLowerCase().includes(search.toLowerCase()),
    );

  const faultCount = localAlerts.filter(
    (a) => a.type === "fault" && !a.isRead,
  ).length;
  const warnCount = localAlerts.filter(
    (a) => a.type === "warning" && !a.isRead,
  ).length;
  const infoCount = localAlerts.filter(
    (a) => a.type === "info" && !a.isRead,
  ).length;
  const readCount = localAlerts.filter((a) => a.isRead).length;

  return (
    <div className="space-y-6" data-ocid="alerts.page">
      <PageHeader
        title="Alerts & Notifications"
        description={`${unreadCount} unread alerts require attention`}
        actions={[
          {
            label: "Simulate Alert",
            icon: Zap,
            onClick: simulateAlert,
            variant: "outline",
            "data-ocid": "alerts.simulate_button",
          },
          {
            label: "Mark All Read",
            icon: CheckCircle2,
            onClick: () => {
              markAllRead();
              setLocalAlerts((prev) =>
                prev.map((a) => ({ ...a, isRead: true })),
              );
            },
            variant: "outline",
            "data-ocid": "alerts.mark_all_read_button",
          },
        ]}
      />

      {/* Summary stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {[
          {
            label: "Total",
            val: localAlerts.length,
            color: "text-foreground",
            bg: "bg-card",
          },
          {
            label: "Faults",
            val: faultCount,
            color: "text-destructive",
            bg: "bg-destructive/5 border-destructive/20",
          },
          {
            label: "Warnings",
            val: warnCount,
            color: "text-chart-4",
            bg: "bg-chart-4/5 border-chart-4/20",
          },
          {
            label: "Info",
            val: infoCount,
            color: "text-primary",
            bg: "bg-primary/5 border-primary/20",
          },
          {
            label: "Read",
            val: readCount,
            color: "text-muted-foreground",
            bg: "bg-card",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className={cn("border rounded-xl p-4 text-center", stat.bg)}
          >
            <p className={cn("text-2xl font-bold font-mono", stat.color)}>
              {stat.val}
            </p>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      {/* Filter bar */}
      <div className="flex items-center gap-3 flex-wrap">
        {/* Type tabs */}
        <div
          className="flex items-center gap-1 bg-card border border-border rounded-lg p-1"
          data-ocid="alerts.type_filter"
        >
          {TYPE_FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setTypeFilter(f)}
              className={cn(
                "px-3 py-1.5 rounded text-xs font-medium capitalize transition-colors flex items-center gap-1.5",
                typeFilter === f
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
              data-ocid={`alerts.filter.${f}_tab`}
            >
              {f === "all" ? "All" : f.charAt(0).toUpperCase() + f.slice(1)}
              {f === "fault" && faultCount > 0 && (
                <span
                  className={cn(
                    "text-[9px] font-bold px-1 rounded",
                    typeFilter === "fault"
                      ? "bg-primary-foreground/20 text-primary-foreground"
                      : "bg-destructive/20 text-destructive",
                  )}
                >
                  {faultCount}
                </span>
              )}
              {f === "warning" && warnCount > 0 && (
                <span
                  className={cn(
                    "text-[9px] font-bold px-1 rounded",
                    typeFilter === "warning"
                      ? "bg-primary-foreground/20 text-primary-foreground"
                      : "bg-chart-4/20 text-chart-4",
                  )}
                >
                  {warnCount}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            placeholder="Search alerts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-8 w-60 text-xs bg-card border-border"
            data-ocid="alerts.search_input"
          />
        </div>

        {/* Station filter */}
        <select
          value={stationFilter}
          onChange={(e) => setStationFilter(e.target.value)}
          className="h-8 rounded-md border border-border bg-card text-xs text-foreground px-2 focus:outline-none focus:ring-1 focus:ring-ring"
          data-ocid="alerts.station_filter_select"
        >
          <option value="all">All Stations</option>
          {mockStations.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>

        <span className="text-xs text-muted-foreground ml-auto">
          {filtered.length} alerts
        </span>
      </div>

      {/* Main content: list + detail panel */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-6">
        {/* Alert feed */}
        <div className="space-y-2">
          <AnimatePresence initial={false}>
            {filtered.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-16 text-muted-foreground"
                data-ocid="alerts.list.empty_state"
              >
                <Bell className="h-10 w-10 mx-auto mb-3 opacity-20" />
                <p className="text-sm">No alerts match your filters</p>
              </motion.div>
            ) : (
              filtered.map((alert, i) => {
                const cfg = alertTypeConfig[alert.type];
                const Icon = cfg.icon;
                const isSelected = selectedAlert?.id === alert.id;

                return (
                  <motion.div
                    key={alert.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8, height: 0, marginBottom: 0 }}
                    transition={{ delay: i * 0.02 }}
                    onClick={() => {
                      handleMarkRead(alert.id);
                      setSelectedAlert(isSelected ? null : alert);
                    }}
                    className={cn(
                      "flex gap-4 p-4 border-l-4 rounded-lg cursor-pointer transition-colors",
                      cfg.border,
                      !alert.isRead
                        ? cn("border border-border", cfg.cardBg)
                        : "bg-card border border-border/50 opacity-70",
                      isSelected && "ring-1 ring-primary/40",
                    )}
                    data-ocid={`alerts.item.${i + 1}`}
                  >
                    <div
                      className={cn(
                        "h-9 w-9 rounded-xl flex items-center justify-center flex-shrink-0",
                        cfg.bg,
                      )}
                    >
                      <Icon className={cn("h-4.5 w-4.5", cfg.color)} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-foreground">
                          {alert.stationName}
                        </span>
                        <Badge
                          variant="outline"
                          className={cn(
                            "text-[10px] px-1.5 py-0",
                            alert.type === "fault"
                              ? "text-destructive border-destructive/30"
                              : alert.type === "warning"
                                ? "text-chart-4 border-chart-4/30"
                                : "text-primary border-primary/30",
                          )}
                        >
                          {cfg.label}
                        </Badge>
                        {alert.severity === "critical" && (
                          <Badge
                            variant="destructive"
                            className="text-[10px] px-1.5 py-0"
                          >
                            Critical
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                        {alert.message}
                      </p>
                      <p className="text-[10px] text-muted-foreground mt-1.5">
                        {formatRelativeTime(alert.timestamp)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      {!alert.isRead && (
                        <div className="h-2 w-2 rounded-full bg-primary flex-shrink-0" />
                      )}
                      <ChevronRight
                        className={cn(
                          "h-4 w-4 transition-transform",
                          isSelected
                            ? "text-primary rotate-90"
                            : "text-muted-foreground",
                        )}
                      />
                    </div>
                  </motion.div>
                );
              })
            )}
          </AnimatePresence>
        </div>

        {/* Detail panel */}
        <div className="hidden xl:block">
          <AnimatePresence mode="wait">
            {selectedAlert ? (
              <AlertDetailPanel
                key={selectedAlert.id}
                alert={selectedAlert}
                onClose={() => setSelectedAlert(null)}
                onAcknowledge={handleMarkRead}
                onDismiss={handleDismiss}
              />
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-card border border-border rounded-xl flex flex-col items-center justify-center py-16 text-center"
              >
                <Bell className="h-10 w-10 text-muted-foreground/30 mb-3" />
                <p className="text-sm text-muted-foreground">
                  Select an alert to view details
                </p>
                <p className="text-xs text-muted-foreground/60 mt-1">
                  Click any alert to see full info and actions
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
