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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  type Connector,
  type ConnectorStatus,
  type ConnectorType,
  mockStations,
  mockUsers,
} from "@/data/mock-data";
import { cn } from "@/lib/utils";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowLeft,
  Clock,
  Edit,
  Lock,
  Pencil,
  Play,
  Plus,
  Square,
  Trash2,
  Unlock,
  Users,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

const TYPE_STYLE: Record<ConnectorType, string> = {
  CCS: "text-primary border-primary/30 bg-primary/10",
  CHAdeMO: "text-chart-2 border-chart-2/30 bg-chart-2/10",
  Type2: "text-chart-4 border-chart-4/30 bg-chart-4/10",
};

interface SessionSummary {
  connector: Connector;
  energy: number;
  cost: number;
  duration: number;
}

interface LocalConnector extends Connector {
  isLocked?: boolean;
}

function StopModal({
  summary,
  onClose,
  onConfirm,
}: {
  summary: SessionSummary;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        className="sm:max-w-sm"
        data-ocid="connectors.stop_modal.dialog"
      >
        <DialogHeader>
          <DialogTitle>Stop Charging Session</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 py-1">
          <p className="text-xs text-muted-foreground">
            Session summary for connector {summary.connector.id}:
          </p>
          <div className="bg-secondary/50 border border-border rounded-lg p-3 space-y-2">
            {[
              {
                label: "Energy Delivered",
                value: `${summary.energy.toFixed(1)} kWh`,
                icon: Zap,
              },
              {
                label: "Duration",
                value: `${summary.duration} min`,
                icon: Clock,
              },
              {
                label: "Estimated Cost",
                value: `$${summary.cost.toFixed(2)}`,
                icon: Users,
              },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </div>
                <span className="text-xs font-mono font-semibold text-foreground">
                  {value}
                </span>
              </div>
            ))}
          </div>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            size="sm"
            onClick={onClose}
            data-ocid="connectors.stop_modal.cancel_button"
          >
            Cancel
          </Button>
          <Button
            size="sm"
            variant="destructive"
            onClick={onConfirm}
            data-ocid="connectors.stop_modal.confirm_button"
          >
            Stop Session
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function StartModal({
  connector,
  onClose,
  onConfirm,
}: {
  connector: Connector;
  onClose: () => void;
  onConfirm: (
    userId: string,
    userName: string,
    maxEnergy: string,
    maxTime: string,
  ) => void;
}) {
  const [userId, setUserId] = useState(mockUsers[0].id);
  const [maxEnergy, setMaxEnergy] = useState("80");
  const [maxTime, setMaxTime] = useState("120");

  const selectedUser = mockUsers.find((u) => u.id === userId);

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        className="sm:max-w-sm"
        data-ocid="connectors.start_modal.dialog"
      >
        <DialogHeader>
          <DialogTitle>Start Charging — {connector.id}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 py-1">
          <div className="flex items-center gap-2 text-xs text-muted-foreground bg-secondary/40 rounded p-2">
            <Zap className="h-3.5 w-3.5 text-primary" />
            <span>
              {connector.type} · {connector.power} kW
            </span>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Select User</Label>
            <Select value={userId} onValueChange={setUserId}>
              <SelectTrigger
                className="h-8 text-xs"
                data-ocid="connectors.start_modal.user_select"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {mockUsers
                  .filter((u) => u.status === "Active")
                  .map((u) => (
                    <SelectItem key={u.id} value={u.id} className="text-xs">
                      {u.name} · {u.vehicle}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs">Max Energy (kWh)</Label>
              <Input
                type="number"
                value={maxEnergy}
                onChange={(e) => setMaxEnergy(e.target.value)}
                className="h-8 text-xs"
                min="1"
                max="200"
                data-ocid="connectors.start_modal.max_energy_input"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Max Time (min)</Label>
              <Input
                type="number"
                value={maxTime}
                onChange={(e) => setMaxTime(e.target.value)}
                className="h-8 text-xs"
                min="5"
                max="480"
                data-ocid="connectors.start_modal.max_time_input"
              />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            size="sm"
            onClick={onClose}
            data-ocid="connectors.start_modal.cancel_button"
          >
            Cancel
          </Button>
          <Button
            size="sm"
            onClick={() =>
              onConfirm(
                userId,
                selectedUser?.name ?? "Unknown",
                maxEnergy,
                maxTime,
              )
            }
            data-ocid="connectors.start_modal.confirm_button"
          >
            <Play className="h-3 w-3 mr-1" /> Start Charging
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ConnectorCard({
  connector,
  index,
  onStart,
  onStop,
  onToggleLock,
  onEdit,
  onDelete,
}: {
  connector: LocalConnector;
  index: number;
  onStart: (c: Connector) => void;
  onStop: (c: Connector) => void;
  onToggleLock: (id: string) => void;
  onEdit: (c: Connector) => void;
  onDelete: (c: Connector) => void;
}) {
  const isCharging = connector.status === "Charging";
  const isFault = connector.status === "Fault";
  const isOffline = connector.status === "Offline";
  const isLocked = connector.isLocked ?? false;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ delay: index * 0.06, duration: 0.3 }}
      className={cn(
        "bg-card border rounded-lg p-4 space-y-3 flex flex-col",
        isFault
          ? "border-destructive/50 shadow-[0_0_8px_oklch(0.55_0.22_25/0.15)]"
          : isCharging
            ? "border-primary/40 shadow-[0_0_8px_oklch(0.7_0.22_180/0.12)]"
            : isOffline
              ? "border-border/50 opacity-70"
              : "border-border",
      )}
      data-ocid={`connectors.card.${index + 1}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "text-xs font-semibold px-2 py-0.5 rounded border",
                TYPE_STYLE[connector.type],
              )}
            >
              {connector.type}
            </span>
            <span className="text-xs text-muted-foreground font-mono">
              {connector.id}
            </span>
          </div>
          <p className="mt-1.5 text-2xl font-display font-bold text-foreground">
            {connector.power}
            <span className="text-sm font-normal text-muted-foreground ml-1">
              kW
            </span>
          </p>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <StatusBadge status={connector.status} showDot />
          {isLocked && (
            <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
              <Lock className="h-2.5 w-2.5" /> Locked
            </div>
          )}
        </div>
      </div>

      {/* Active session info */}
      <AnimatePresence>
        {isCharging && connector.currentSession && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-primary/5 border border-primary/20 rounded p-3 space-y-1.5"
          >
            <div className="flex items-center gap-1.5">
              <div className="h-1.5 w-1.5 rounded-full bg-primary transition-pulse-accent" />
              <p className="text-xs font-medium text-primary">Active Session</p>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
              <span className="text-muted-foreground">User:</span>
              <span className="font-medium text-foreground truncate">
                {connector.currentSession.userName}
              </span>
              <span className="text-muted-foreground">Energy:</span>
              <span className="font-mono font-medium text-primary">
                {connector.currentSession.energyDelivered} kWh
              </span>
              <span className="text-muted-foreground">Duration:</span>
              <span className="font-mono font-medium text-foreground">
                {connector.currentSession.duration} min
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fault warning */}
      {isFault && (
        <div className="flex items-start gap-2 text-xs text-destructive bg-destructive/5 border border-destructive/20 rounded p-2">
          <AlertTriangle className="h-3.5 w-3.5 flex-shrink-0 mt-0.5" />
          <span>Hardware fault detected. Inspection required.</span>
        </div>
      )}

      {/* Price info */}
      <div className="text-xs text-muted-foreground">
        Rate: <span className="font-mono text-foreground">$0.40/kWh</span>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 mt-auto pt-1">
        <Button
          size="sm"
          variant={isCharging ? "destructive" : "default"}
          className="flex-1 h-7 text-xs"
          disabled={isFault || isOffline || isLocked}
          onClick={() => (isCharging ? onStop(connector) : onStart(connector))}
          data-ocid={`connectors.session_toggle.${index + 1}`}
        >
          {isCharging ? (
            <>
              <Square className="h-3 w-3 mr-1" /> Stop
            </>
          ) : (
            <>
              <Play className="h-3 w-3 mr-1" /> Start
            </>
          )}
        </Button>
        <Button
          size="sm"
          variant={isLocked ? "secondary" : "outline"}
          className="h-7 w-7 p-0 flex-shrink-0"
          disabled={isOffline}
          title={isLocked ? "Unlock" : "Lock"}
          onClick={() => onToggleLock(connector.id)}
          data-ocid={`connectors.lock_toggle.${index + 1}`}
        >
          {isLocked ? (
            <Unlock className="h-3.5 w-3.5" />
          ) : (
            <Lock className="h-3.5 w-3.5" />
          )}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="h-7 w-7 p-0 flex-shrink-0"
          onClick={() => onEdit(connector)}
          data-ocid={`connectors.edit_button.${index + 1}`}
        >
          <Pencil className="h-3.5 w-3.5" />
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="h-7 w-7 p-0 flex-shrink-0 text-destructive hover:text-destructive"
          onClick={() => onDelete(connector)}
          data-ocid={`connectors.delete_button.${index + 1}`}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>
    </motion.div>
  );
}

export function ConnectorsPage() {
  const { location } = useRouterState();
  const urlId = location.pathname.split("/")[2];
  const navigate = useNavigate();

  const [selectedStationId, setSelectedStationId] = useState(
    mockStations.find((s) => s.id === urlId)?.id ?? mockStations[0].id,
  );
  const station =
    mockStations.find((s) => s.id === selectedStationId) ?? mockStations[0];

  const [connectors, setConnectors] = useState<LocalConnector[]>(() =>
    station.connectors.map((c) => ({ ...c, isLocked: false })),
  );

  const [startTarget, setStartTarget] = useState<Connector | null>(null);
  const [stopSummary, setStopSummary] = useState<SessionSummary | null>(null);
  const [editConnector, setEditConnector] = useState<LocalConnector | null>(
    null,
  );
  const [editForm, setEditForm] = useState({
    type: "CCS" as ConnectorType,
    power: "150",
  });
  const [addOpen, setAddOpen] = useState(false);
  const [addForm, setAddForm] = useState({
    type: "CCS" as ConnectorType,
    power: "150",
  });
  const [deleteTarget, setDeleteTarget] = useState<Connector | null>(null);

  function switchStation(id: string) {
    const s = mockStations.find((st) => st.id === id);
    if (!s) return;
    setSelectedStationId(id);
    setConnectors(s.connectors.map((c) => ({ ...c, isLocked: false })));
  }

  function handleStart(c: Connector) {
    setStartTarget(c);
  }

  function confirmStart(userId: string, userName: string, _maxEnergy: string) {
    if (!startTarget) return;
    const startTime = new Date().toISOString();
    setConnectors((prev) =>
      prev.map((c) =>
        c.id === startTarget.id
          ? {
              ...c,
              status: "Charging" as ConnectorStatus,
              currentSession: {
                userId,
                userName,
                startTime,
                energyDelivered: 0,
                duration: 0,
              },
            }
          : c,
      ),
    );
    toast.success(`Charging started for ${userName} on ${startTarget.id}`);
    setStartTarget(null);
  }

  function handleStop(c: Connector) {
    const sess = c.currentSession;
    setStopSummary({
      connector: c,
      energy: sess?.energyDelivered ?? 0,
      cost: (sess?.energyDelivered ?? 0) * 0.4,
      duration: sess?.duration ?? 0,
    });
  }

  function confirmStop() {
    if (!stopSummary) return;
    setConnectors((prev) =>
      prev.map((c) =>
        c.id === stopSummary.connector.id
          ? {
              ...c,
              status: "Available" as ConnectorStatus,
              currentSession: undefined,
            }
          : c,
      ),
    );
    toast.success(`Session stopped on ${stopSummary.connector.id}`);
    setStopSummary(null);
  }

  function handleToggleLock(id: string) {
    setConnectors((prev) =>
      prev.map((c) => (c.id === id ? { ...c, isLocked: !c.isLocked } : c)),
    );
    const c = connectors.find((x) => x.id === id);
    toast.success(c?.isLocked ? `${id} unlocked` : `${id} locked`);
  }

  function handleDelete(c: Connector) {
    setDeleteTarget(c);
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    setConnectors((prev) => prev.filter((c) => c.id !== deleteTarget.id));
    toast.success(`Connector ${deleteTarget.id} removed`);
    setDeleteTarget(null);
  }

  function handleEdit(c: LocalConnector) {
    setEditConnector(c);
    setEditForm({ type: c.type, power: String(c.power) });
  }

  function saveEdit() {
    if (!editConnector) return;
    setConnectors((prev) =>
      prev.map((c) =>
        c.id === editConnector.id
          ? {
              ...c,
              type: editForm.type,
              power: Number.parseFloat(editForm.power) || c.power,
            }
          : c,
      ),
    );
    toast.success(`Connector ${editConnector.id} updated`);
    setEditConnector(null);
  }

  function handleAdd() {
    const newC: LocalConnector = {
      id: `c${Date.now()}`,
      stationId: station.id,
      type: addForm.type,
      power: Number.parseFloat(addForm.power) || 50,
      status: "Available",
      isLocked: false,
    };
    setConnectors((prev) => [...prev, newC]);
    toast.success(`Connector ${newC.id} added`);
    setAddOpen(false);
  }

  const activeSessions = connectors.filter(
    (c) => c.status === "Charging",
  ).length;
  const availableCount = connectors.filter(
    (c) => c.status === "Available",
  ).length;
  const faultCount = connectors.filter((c) => c.status === "Fault").length;

  return (
    <div className="space-y-5" data-ocid="connectors.page">
      <PageHeader
        title={`${station.name} — Connectors`}
        description={`${station.address} · ${connectors.length} connectors`}
        actions={[
          {
            label: "Back to Stations",
            icon: ArrowLeft,
            onClick: () => navigate({ to: "/stations" }),
            variant: "outline",
            "data-ocid": "connectors.back_button",
          },
          {
            label: "Add Connector",
            icon: Plus,
            onClick: () => setAddOpen(true),
            "data-ocid": "connectors.add_button",
          },
        ]}
      />

      {/* Station selector + stats */}
      <div className="flex flex-wrap items-center gap-3">
        <Select value={selectedStationId} onValueChange={switchStation}>
          <SelectTrigger
            className="w-52 h-8 text-xs"
            data-ocid="connectors.station_select"
          >
            <SelectValue placeholder="Select station" />
          </SelectTrigger>
          <SelectContent>
            {mockStations.map((s) => (
              <SelectItem key={s.id} value={s.id} className="text-xs">
                {s.name} · {s.status}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <StatusBadge status={station.status} showDot />
        <div className="flex items-center gap-3 ml-auto">
          {[
            { label: "Charging", value: activeSessions, color: "text-primary" },
            {
              label: "Available",
              value: availableCount,
              color: "text-chart-2",
            },
            { label: "Fault", value: faultCount, color: "text-destructive" },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <p className={cn("text-lg font-display font-bold", stat.color)}>
                {stat.value}
              </p>
              <p className="text-[10px] text-muted-foreground">{stat.label}</p>
            </div>
          ))}
          <div className="flex gap-2">
            {Array.from(new Set(connectors.map((c) => c.type))).map((t) => (
              <Badge key={t} variant="outline" className="text-xs">
                {t}
              </Badge>
            ))}
          </div>
        </div>
      </div>

      {/* Connector cards */}
      <motion.div
        layout
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
      >
        <AnimatePresence mode="popLayout">
          {connectors.map((c, i) => (
            <ConnectorCard
              key={c.id}
              connector={c}
              index={i}
              onStart={handleStart}
              onStop={handleStop}
              onToggleLock={handleToggleLock}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </AnimatePresence>
      </motion.div>

      {/* Start Modal */}
      {startTarget && (
        <StartModal
          connector={startTarget}
          onClose={() => setStartTarget(null)}
          onConfirm={confirmStart}
        />
      )}

      {/* Stop Modal */}
      {stopSummary && (
        <StopModal
          summary={stopSummary}
          onClose={() => setStopSummary(null)}
          onConfirm={confirmStop}
        />
      )}

      {/* Edit Connector Dialog */}
      <Dialog
        open={!!editConnector}
        onOpenChange={(o) => !o && setEditConnector(null)}
      >
        <DialogContent
          className="sm:max-w-xs"
          data-ocid="connectors.edit_dialog.dialog"
        >
          <DialogHeader>
            <DialogTitle>Edit Connector {editConnector?.id}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-1">
            <div className="space-y-1">
              <Label className="text-xs">Connector Type</Label>
              <Select
                value={editForm.type}
                onValueChange={(v) =>
                  setEditForm((f) => ({ ...f, type: v as ConnectorType }))
                }
              >
                <SelectTrigger
                  className="h-8 text-xs"
                  data-ocid="connectors.edit_dialog.type_select"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(["CCS", "CHAdeMO", "Type2"] as ConnectorType[]).map((t) => (
                    <SelectItem key={t} value={t} className="text-xs">
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Power Rating (kW)</Label>
              <Input
                value={editForm.power}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, power: e.target.value }))
                }
                className="h-8 text-xs"
                type="number"
                min="1"
                max="500"
                data-ocid="connectors.edit_dialog.power_input"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setEditConnector(null)}
              data-ocid="connectors.edit_dialog.cancel_button"
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={saveEdit}
              data-ocid="connectors.edit_dialog.save_button"
            >
              <Edit className="h-3 w-3 mr-1" /> Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Connector Dialog */}
      <Dialog open={addOpen} onOpenChange={(o) => setAddOpen(o)}>
        <DialogContent
          className="sm:max-w-xs"
          data-ocid="connectors.add_dialog.dialog"
        >
          <DialogHeader>
            <DialogTitle>Add Connector to {station.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-1">
            <div className="space-y-1">
              <Label className="text-xs">Connector Type</Label>
              <Select
                value={addForm.type}
                onValueChange={(v) =>
                  setAddForm((f) => ({ ...f, type: v as ConnectorType }))
                }
              >
                <SelectTrigger
                  className="h-8 text-xs"
                  data-ocid="connectors.add_dialog.type_select"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(["CCS", "CHAdeMO", "Type2"] as ConnectorType[]).map((t) => (
                    <SelectItem key={t} value={t} className="text-xs">
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Power Rating (kW)</Label>
              <Input
                value={addForm.power}
                onChange={(e) =>
                  setAddForm((f) => ({ ...f, power: e.target.value }))
                }
                className="h-8 text-xs"
                type="number"
                min="1"
                max="500"
                data-ocid="connectors.add_dialog.power_input"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setAddOpen(false)}
              data-ocid="connectors.add_dialog.cancel_button"
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleAdd}
              data-ocid="connectors.add_dialog.confirm_button"
            >
              <Plus className="h-3 w-3 mr-1" /> Add
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      {deleteTarget && (
        <Dialog open onOpenChange={(o) => !o && setDeleteTarget(null)}>
          <DialogContent
            className="sm:max-w-sm"
            data-ocid="connectors.delete_dialog.dialog"
          >
            <DialogHeader>
              <DialogTitle>Remove Connector {deleteTarget.id}?</DialogTitle>
            </DialogHeader>
            <p className="text-sm text-muted-foreground py-2">
              This will permanently remove connector {deleteTarget.id} (
              {deleteTarget.type} · {deleteTarget.power} kW).
            </p>
            <DialogFooter>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setDeleteTarget(null)}
                data-ocid="connectors.delete_dialog.cancel_button"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={confirmDelete}
                data-ocid="connectors.delete_dialog.confirm_button"
              >
                <Trash2 className="h-3 w-3 mr-1" /> Remove
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
