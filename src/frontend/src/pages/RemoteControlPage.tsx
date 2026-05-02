import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  type Connector,
  mockConnectors,
  mockStations,
  mockUsers,
} from "@/data/mock-data";
import { cn } from "@/lib/utils";
import {
  AlertOctagon,
  CheckCircle2,
  Clock,
  Lock,
  Play,
  RefreshCcw,
  RotateCcw,
  Square,
  Unlock,
  Wifi,
  WifiOff,
  XCircle,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { toast } from "sonner";

type SimState = "idle" | "starting" | "active" | "stopping";
type CommandStatus = "Sent" | "Acknowledged" | "Failed";

interface CommandLog {
  id: string;
  connector: string;
  command: string;
  status: CommandStatus;
  ts: Date;
}

interface StartSessionModalProps {
  open: boolean;
  connector: Connector | null;
  onClose: () => void;
  onStart: (
    userId: string,
    maxEnergy: string,
    maxDuration: string,
    notes: string,
  ) => void;
}

function StartSessionModal({
  open,
  connector,
  onClose,
  onStart,
}: StartSessionModalProps) {
  const [userId, setUserId] = useState("");
  const [maxEnergy, setMaxEnergy] = useState("");
  const [maxDuration, setMaxDuration] = useState("");
  const [notes, setNotes] = useState("");

  const handleStart = () => {
    if (!userId) {
      toast.error("Select a user");
      return;
    }
    onStart(userId, maxEnergy, maxDuration, notes);
    setUserId("");
    setMaxEnergy("");
    setMaxDuration("");
    setNotes("");
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        className="max-w-md bg-card border-border"
        data-ocid="remote_control.start_session_dialog"
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Play className="h-4 w-4 text-primary" />
            Start Charging Session
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          {connector && (
            <div className="bg-secondary/40 rounded-lg p-3 text-xs">
              <span className="text-muted-foreground">Connector: </span>
              <span className="font-medium text-foreground">
                {connector.id}
              </span>
              <span className="text-muted-foreground ml-2">·</span>
              <span className="text-muted-foreground ml-2">
                {connector.type} · {connector.power} kW
              </span>
            </div>
          )}
          <div className="space-y-1.5">
            <Label className="text-xs">Customer</Label>
            <Select value={userId} onValueChange={setUserId}>
              <SelectTrigger
                className="bg-secondary/40 border-border"
                data-ocid="remote_control.start_session_user_select"
              >
                <SelectValue placeholder="Select customer..." />
              </SelectTrigger>
              <SelectContent>
                {mockUsers
                  .filter((u) => u.status === "Active")
                  .map((u) => (
                    <SelectItem key={u.id} value={u.id}>
                      <div>
                        <span className="font-medium">{u.name}</span>
                        <span className="text-muted-foreground text-xs ml-2">
                          {u.vehicle}
                        </span>
                      </div>
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Max Energy (kWh)</Label>
              <Input
                type="number"
                placeholder="e.g. 80"
                value={maxEnergy}
                onChange={(e) => setMaxEnergy(e.target.value)}
                className="bg-secondary/40 border-border"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Max Duration (min)</Label>
              <Input
                type="number"
                placeholder="e.g. 120"
                value={maxDuration}
                onChange={(e) => setMaxDuration(e.target.value)}
                className="bg-secondary/40 border-border"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Notes (optional)</Label>
            <Input
              placeholder="Any special instructions..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="bg-secondary/40 border-border"
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={onClose}
            data-ocid="remote_control.start_session_dialog.cancel_button"
          >
            Cancel
          </Button>
          <Button
            onClick={handleStart}
            data-ocid="remote_control.start_session_dialog.confirm_button"
          >
            <Play className="h-3.5 w-3.5 mr-1.5" />
            Start Session
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ConnectorCard({
  connector,
  index,
  onCommand,
}: {
  connector: Connector;
  index: number;
  onCommand: (log: Omit<CommandLog, "id" | "ts">) => void;
}) {
  const [simState, setSimState] = useState<SimState>("idle");
  const [isLocked, setIsLocked] = useState(false);
  const [showStartModal, setShowStartModal] = useState(false);
  const isCharging = connector.status === "Charging" || simState === "active";
  const isFault = connector.status === "Fault";
  const isOffline = connector.status === "Offline";
  const isDisabled = isFault || isOffline;

  const execCommand = (cmd: string, action: () => void, failChance = 0.05) => {
    onCommand({ connector: connector.id, command: cmd, status: "Sent" });
    setTimeout(
      () => {
        const ok = Math.random() > failChance;
        onCommand({
          connector: connector.id,
          command: cmd,
          status: ok ? "Acknowledged" : "Failed",
        });
        if (ok) action();
        else toast.error(`${cmd} failed on ${connector.id}`);
      },
      1200 + Math.random() * 800,
    );
  };

  const handleStart = (userId: string) => {
    setShowStartModal(false);
    setSimState("starting");
    execCommand("START_SESSION", () => {
      setSimState("active");
      const user = mockUsers.find((u) => u.id === userId);
      toast.success(
        `Session started for ${user?.name ?? "User"} on ${connector.id}`,
      );
    });
  };

  const handleStop = () => {
    setSimState("stopping");
    execCommand("STOP_SESSION", () => {
      setSimState("idle");
      toast.success(`Session stopped on ${connector.id}`);
    });
  };

  const handleLock = () => {
    const next = !isLocked;
    execCommand(next ? "LOCK_CONNECTOR" : "UNLOCK_CONNECTOR", () => {
      setIsLocked(next);
      toast.success(
        `Connector ${connector.id} ${next ? "locked" : "unlocked"}`,
      );
    });
  };

  const handleReset = () => {
    execCommand("RESET_CONNECTOR", () => {
      toast.success(`${connector.id} reset complete`);
    });
  };

  const displayStatus =
    simState === "active"
      ? "Charging"
      : simState === "starting"
        ? "Available"
        : connector.status;

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.06 }}
        className={cn(
          "bg-card border rounded-xl p-4 flex flex-col gap-4 relative overflow-hidden",
          isCharging && "border-primary/40",
          isFault && "border-destructive/40",
          isOffline && "border-border/40 opacity-60",
          !isCharging && !isFault && !isOffline && "border-border",
        )}
        data-ocid={`remote_control.connector.item.${index + 1}`}
      >
        {/* Pulse glow when charging */}
        {isCharging && (
          <div className="absolute inset-0 rounded-xl pointer-events-none">
            <motion.div
              className="absolute inset-0 rounded-xl bg-primary/5"
              animate={{ opacity: [0.3, 0.7, 0.3] }}
              transition={{
                duration: 2,
                repeat: Number.POSITIVE_INFINITY,
                ease: "easeInOut",
              }}
            />
          </div>
        )}

        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <div
                className={cn(
                  "h-2 w-2 rounded-full",
                  isCharging
                    ? "bg-primary animate-pulse"
                    : isFault
                      ? "bg-destructive animate-pulse"
                      : isOffline
                        ? "bg-muted-foreground"
                        : "bg-primary/40",
                )}
              />
              <p className="text-sm font-bold text-foreground">
                {connector.id}
              </p>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              {connector.type} · {connector.power} kW
            </p>
          </div>
          <StatusBadge status={displayStatus} showDot />
        </div>

        {/* Session info */}
        {isCharging && connector.currentSession && (
          <div className="bg-primary/8 border border-primary/20 rounded-lg p-3 space-y-1">
            <p className="text-xs font-semibold text-primary">
              {connector.currentSession.userName}
            </p>
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Energy</span>
              <span className="font-mono text-foreground">
                {connector.currentSession.energyDelivered} kWh
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Duration</span>
              <span className="font-mono text-foreground">
                {connector.currentSession.duration} min
              </span>
            </div>
            <div className="h-1.5 bg-border rounded-full mt-1 overflow-hidden">
              <motion.div
                className="h-full bg-primary rounded-full"
                animate={{
                  width: [
                    `${Math.min((connector.currentSession.energyDelivered / 100) * 100, 100)}%`,
                  ],
                }}
                transition={{ duration: 1 }}
              />
            </div>
          </div>
        )}

        {/* Status indicators */}
        {simState === "starting" && (
          <div className="flex items-center gap-2 text-xs text-primary bg-primary/8 rounded-lg p-2">
            <Zap className="h-3.5 w-3.5 animate-bounce" />
            <span>Initializing session…</span>
          </div>
        )}
        {simState === "stopping" && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground bg-secondary/40 rounded-lg p-2">
            <RefreshCcw className="h-3.5 w-3.5 animate-spin" />
            <span>Stopping session…</span>
          </div>
        )}
        {isFault && (
          <div className="flex items-center gap-2 text-xs text-destructive bg-destructive/8 rounded-lg p-2">
            <XCircle className="h-3.5 w-3.5" />
            <span>Connector fault — inspection required</span>
          </div>
        )}

        {/* Primary action button */}
        {isCharging || simState === "starting" ? (
          <Button
            variant="destructive"
            className="w-full font-bold tracking-wide"
            onClick={handleStop}
            disabled={simState === "starting" || simState === "stopping"}
            data-ocid={`remote_control.stop_button.${index + 1}`}
          >
            <Square className="h-4 w-4 mr-2 fill-current" />
            STOP CHARGING
          </Button>
        ) : (
          <Button
            className="w-full font-bold tracking-wide"
            onClick={() => setShowStartModal(true)}
            disabled={isDisabled || simState === "stopping"}
            data-ocid={`remote_control.start_button.${index + 1}`}
          >
            <Play className="h-4 w-4 mr-2 fill-current" />
            START CHARGING
          </Button>
        )}

        {/* Secondary controls */}
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="outline"
            size="sm"
            className={cn(
              "h-8 text-xs transition-colors",
              isLocked
                ? "border-chart-4/40 text-chart-4 hover:bg-chart-4/10"
                : "border-border",
            )}
            onClick={handleLock}
            disabled={isDisabled}
            data-ocid={`remote_control.lock_button.${index + 1}`}
          >
            {isLocked ? (
              <>
                <Unlock className="h-3.5 w-3.5 mr-1.5" />
                Unlock
              </>
            ) : (
              <>
                <Lock className="h-3.5 w-3.5 mr-1.5" />
                Lock
              </>
            )}
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-8 text-xs border-border hover:border-chart-4/40 hover:text-chart-4"
            onClick={handleReset}
            disabled={isCharging}
            data-ocid={`remote_control.restart_button.${index + 1}`}
          >
            <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
            Reset
          </Button>
        </div>
      </motion.div>

      <StartSessionModal
        open={showStartModal}
        connector={connector}
        onClose={() => setShowStartModal(false)}
        onStart={(userId) => handleStart(userId)}
      />
    </>
  );
}

export function RemoteControlPage() {
  const [selectedStation, setSelectedStation] = useState(mockStations[0].id);
  const [showEmergencyStop, setShowEmergencyStop] = useState(false);
  const [commandLog, setCommandLog] = useState<CommandLog[]>([]);
  const logEndRef = useRef<HTMLDivElement>(null);

  const station =
    mockStations.find((s) => s.id === selectedStation) ?? mockStations[0];
  const stationConnectors = mockConnectors.filter(
    (c) => c.stationId === selectedStation,
  );

  const addCommand = (entry: Omit<CommandLog, "id" | "ts">) => {
    const newEntry: CommandLog = {
      ...entry,
      id: `cmd-${Date.now()}-${Math.random()}`,
      ts: new Date(),
    };
    setCommandLog((prev) => [newEntry, ...prev].slice(0, 50));
  };

  const handleEmergencyStop = () => {
    toast.error(`Emergency stop issued for ${station.name}`);
    addCommand({ connector: "ALL", command: "EMERGENCY_STOP", status: "Sent" });
    setTimeout(() => {
      addCommand({
        connector: "ALL",
        command: "EMERGENCY_STOP",
        status: "Acknowledged",
      });
      toast.success("All sessions halted");
    }, 1500);
    setShowEmergencyStop(false);
  };

  return (
    <div className="space-y-6" data-ocid="remote_control.page">
      <PageHeader
        title="Remote Control Panel"
        description="Start/stop sessions, lock connectors, and manage stations remotely"
        actions={[
          {
            label: "Emergency Stop All",
            icon: AlertOctagon,
            onClick: () => setShowEmergencyStop(true),
            variant: "destructive",
            "data-ocid": "remote_control.emergency_stop_button",
          },
        ]}
      />

      {/* Station selector bar */}
      <div className="bg-card border border-border rounded-xl p-4">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex-shrink-0">
            <Label className="text-[10px] text-muted-foreground uppercase tracking-wider block mb-1.5">
              Select Station
            </Label>
            <Select value={selectedStation} onValueChange={setSelectedStation}>
              <SelectTrigger
                className="w-64 bg-secondary/40 border-border"
                data-ocid="remote_control.station_select"
              >
                <SelectValue placeholder="Select station" />
              </SelectTrigger>
              <SelectContent>
                {mockStations.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    <div className="flex items-center gap-2">
                      <div
                        className={cn(
                          "h-1.5 w-1.5 rounded-full flex-shrink-0",
                          s.status === "Online"
                            ? "bg-primary"
                            : s.status === "Fault"
                              ? "bg-destructive"
                              : "bg-muted-foreground",
                        )}
                      />
                      {s.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge status={station.status} showDot />
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              {station.status === "Online" ? (
                <Wifi className="h-4 w-4 text-primary" />
              ) : (
                <WifiOff className="h-4 w-4 text-destructive" />
              )}
              <span className="text-xs">{station.address}</span>
            </div>
          </div>
          <div className="ml-auto flex items-center gap-4 text-xs">
            {[
              { label: "Connectors", val: stationConnectors.length },
              {
                label: "Active",
                val: stationConnectors.filter((c) => c.status === "Charging")
                  .length,
              },
              {
                label: "Available",
                val: stationConnectors.filter((c) => c.status === "Available")
                  .length,
              },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-lg font-bold text-foreground">{stat.val}</p>
                <p className="text-[10px] text-muted-foreground">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-6">
        {/* Connector grid */}
        <div>
          <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            {station.name} — {stationConnectors.length} Connectors
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {stationConnectors.map((connector, i) => (
              <ConnectorCard
                key={connector.id}
                connector={connector}
                index={i}
                onCommand={addCommand}
              />
            ))}
          </div>
        </div>

        {/* Command log */}
        <div
          className="bg-card border border-border rounded-xl flex flex-col"
          style={{ maxHeight: "calc(100vh - 280px)", minHeight: 300 }}
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-border flex-shrink-0">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold text-foreground">
                Command Log
              </h3>
            </div>
            <Badge variant="outline" className="text-[10px]">
              {commandLog.length} entries
            </Badge>
          </div>
          <ScrollArea className="flex-1 px-3 py-2">
            <AnimatePresence initial={false}>
              {commandLog.length === 0 ? (
                <div
                  className="text-center py-8 text-muted-foreground text-xs"
                  data-ocid="remote_control.command_log.empty_state"
                >
                  No commands sent yet.
                  <br />
                  Start or stop a session to see logs.
                </div>
              ) : (
                commandLog.map((log) => (
                  <motion.div
                    key={log.id}
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-2 flex items-start gap-2 p-2 rounded-lg bg-secondary/20 border border-border/50"
                    data-ocid="remote_control.command_log.item"
                  >
                    <div className="mt-0.5 flex-shrink-0">
                      {log.status === "Acknowledged" ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                      ) : log.status === "Failed" ? (
                        <XCircle className="h-3.5 w-3.5 text-destructive" />
                      ) : (
                        <RefreshCcw className="h-3.5 w-3.5 text-muted-foreground animate-spin" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-mono font-semibold text-foreground truncate">
                          {log.command}
                        </span>
                        <span
                          className={cn(
                            "text-[9px] font-medium uppercase px-1 py-0.5 rounded",
                            log.status === "Acknowledged"
                              ? "bg-primary/15 text-primary"
                              : log.status === "Failed"
                                ? "bg-destructive/15 text-destructive"
                                : "bg-muted text-muted-foreground",
                          )}
                        >
                          {log.status}
                        </span>
                      </div>
                      <p className="text-[10px] text-muted-foreground">
                        {log.connector} ·{" "}
                        {log.ts.toLocaleTimeString("en-US", {
                          hour: "2-digit",
                          minute: "2-digit",
                          second: "2-digit",
                        })}
                      </p>
                    </div>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
            <div ref={logEndRef} />
          </ScrollArea>
        </div>
      </div>

      <ConfirmDialog
        open={showEmergencyStop}
        onOpenChange={setShowEmergencyStop}
        title={`Emergency Stop — ${station.name}`}
        description="This will immediately terminate all active charging sessions at this station. All connected vehicles will stop charging. This action is logged and cannot be undone."
        confirmLabel="Execute Emergency Stop"
        variant="destructive"
        icon={AlertOctagon}
        onConfirm={handleEmergencyStop}
        data-ocid="remote_control.emergency_stop_dialog"
      />
    </div>
  );
}
