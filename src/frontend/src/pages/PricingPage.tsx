import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { PageHeader } from "@/components/shared/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import {
  type PricingRule,
  type TimeRange,
  mockPricingRules,
  mockStations,
} from "@/data/mock-data";
import { cn } from "@/lib/utils";
import { Clock, Edit, Plus, Tag, Timer, Trash2, X, Zap } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

const ALL_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

interface RuleFormData {
  name: string;
  description: string;
  type: "per_kwh" | "per_minute";
  rate: string;
  timeBasedEnabled: boolean;
  timeRanges: TimeRange[];
  selectedStations: string[];
}

const defaultForm: RuleFormData = {
  name: "",
  description: "",
  type: "per_kwh",
  rate: "",
  timeBasedEnabled: false,
  timeRanges: [
    {
      start: "08:00",
      end: "18:00",
      days: ["Mon", "Tue", "Wed", "Thu", "Fri"],
      rate: 0.4,
    },
  ],
  selectedStations: [],
};

function RuleCard({
  rule,
  index,
  onToggle,
  onEdit,
  onDelete,
}: {
  rule: PricingRule;
  index: number;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const rate =
    rule.type === "per_kwh" ? `$${rule.rate}/kWh` : `$${rule.rate}/min`;
  const est30 =
    rule.type === "per_kwh" ? (30 * 11 * rule.rate) / 60 : 30 * rule.rate;
  const est60 =
    rule.type === "per_kwh" ? (60 * 11 * rule.rate) / 60 : 60 * rule.rate;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ delay: index * 0.06 }}
      className={cn(
        "bg-card border rounded-xl p-5 flex flex-col gap-4 shadow-card",
        rule.isActive ? "border-border" : "border-border/40 opacity-60",
      )}
      data-ocid={`pricing.rule.item.${index + 1}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              "h-10 w-10 rounded-xl flex items-center justify-center border",
              rule.type === "per_kwh"
                ? "bg-primary/10 border-primary/20"
                : "bg-chart-4/10 border-chart-4/20",
            )}
          >
            {rule.type === "per_kwh" ? (
              <Zap className="h-5 w-5 text-primary" />
            ) : (
              <Timer className="h-5 w-5 text-chart-4" />
            )}
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground leading-tight">
              {rule.name}
            </h3>
            <div className="flex items-center gap-1.5 mt-0.5">
              <Badge
                variant="outline"
                className={cn(
                  "text-[10px] px-1.5 py-0",
                  rule.type === "per_kwh"
                    ? "text-primary border-primary/30"
                    : "text-chart-4 border-chart-4/30",
                )}
              >
                {rule.type === "per_kwh" ? "Per kWh" : "Per Minute"}
              </Badge>
            </div>
          </div>
        </div>
        <Switch
          checked={rule.isActive}
          onCheckedChange={onToggle}
          data-ocid={`pricing.rule.toggle.${index + 1}`}
        />
      </div>

      {/* Rate display */}
      <div className="bg-secondary/40 rounded-lg p-3">
        <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">
          Base Rate
        </p>
        <p className="text-2xl font-bold font-mono text-foreground">{rate}</p>
      </div>

      {/* Time ranges */}
      <div className="space-y-1.5">
        {rule.timeRanges.map((tr, j) => (
          <div
            key={`${rule.id}-tr-${j}`}
            className="flex items-center gap-2 text-xs bg-secondary/30 rounded-md p-2"
          >
            <Clock className="h-3 w-3 text-muted-foreground flex-shrink-0" />
            <span className="font-mono text-foreground">
              {tr.start} – {tr.end}
            </span>
            <span className="text-muted-foreground truncate">
              {tr.days.length === 7 ? "Every day" : tr.days.join(", ")}
            </span>
            {rule.type === "per_kwh" && tr.rate !== rule.rate && (
              <Badge
                variant="outline"
                className="text-[10px] px-1 py-0 ml-auto"
              >
                ${tr.rate}/kWh
              </Badge>
            )}
          </div>
        ))}
      </div>

      {/* Stations */}
      <div>
        <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1.5">
          Applied to {rule.stations.length} station
          {rule.stations.length !== 1 ? "s" : ""}
        </p>
        <div className="flex flex-wrap gap-1">
          {rule.stations.slice(0, 4).map((sid) => {
            const st = mockStations.find((s) => s.id === sid);
            return st ? (
              <Badge
                key={sid}
                variant="outline"
                className="text-[10px] px-1.5 py-0"
              >
                {st.name}
              </Badge>
            ) : null;
          })}
          {rule.stations.length > 4 && (
            <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
              +{rule.stations.length - 4} more
            </Badge>
          )}
        </div>
      </div>

      {/* Cost estimate */}
      <div className="grid grid-cols-2 gap-2">
        {[
          { label: "30 min est.", val: est30 },
          { label: "60 min est.", val: est60 },
        ].map((e) => (
          <div
            key={e.label}
            className="bg-secondary/30 rounded-md p-2 text-center"
          >
            <p className="text-[10px] text-muted-foreground">{e.label}</p>
            <p className="text-sm font-mono font-semibold text-foreground">
              ~${e.val.toFixed(2)}
            </p>
          </div>
        ))}
      </div>

      <Separator className="bg-border" />

      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          className="flex-1 h-7 text-xs"
          onClick={onEdit}
          data-ocid={`pricing.edit_button.${index + 1}`}
        >
          <Edit className="h-3.5 w-3.5 mr-1" />
          Edit
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="flex-1 h-7 text-xs text-destructive hover:text-destructive hover:bg-destructive/10"
          onClick={onDelete}
          data-ocid={`pricing.delete_button.${index + 1}`}
        >
          <Trash2 className="h-3.5 w-3.5 mr-1" />
          Delete
        </Button>
      </div>
    </motion.div>
  );
}

function CreateRuleModal({
  open,
  onClose,
  onSave,
  initialData,
}: {
  open: boolean;
  onClose: () => void;
  onSave: (data: RuleFormData) => void;
  initialData?: RuleFormData;
}) {
  const [form, setForm] = useState<RuleFormData>(initialData ?? defaultForm);

  const setField = <K extends keyof RuleFormData>(
    key: K,
    val: RuleFormData[K],
  ) => setForm((f) => ({ ...f, [key]: val }));

  const addTimeRange = () =>
    setField("timeRanges", [
      ...form.timeRanges,
      {
        start: "08:00",
        end: "18:00",
        days: ["Mon"],
        rate: Number(form.rate) || 0.4,
      },
    ]);

  const removeTimeRange = (idx: number) =>
    setField(
      "timeRanges",
      form.timeRanges.filter((_, i) => i !== idx),
    );

  const updateTimeRange = (
    idx: number,
    field: keyof TimeRange,
    val: string | string[] | number,
  ) =>
    setField(
      "timeRanges",
      form.timeRanges.map((tr, i) =>
        i === idx ? { ...tr, [field]: val } : tr,
      ),
    );

  const toggleStation = (sid: string) =>
    setField(
      "selectedStations",
      form.selectedStations.includes(sid)
        ? form.selectedStations.filter((s) => s !== sid)
        : [...form.selectedStations, sid],
    );

  const rateNum = Number(form.rate) || 0;
  const est30 =
    form.type === "per_kwh" ? (30 * 11 * rateNum) / 60 : 30 * rateNum;
  const est60 =
    form.type === "per_kwh" ? (60 * 11 * rateNum) / 60 : 60 * rateNum;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        className="max-w-2xl bg-card border-border p-0 gap-0"
        data-ocid="pricing.create_rule_dialog"
      >
        <DialogHeader className="px-6 py-4 border-b border-border">
          <DialogTitle className="flex items-center gap-2">
            <Tag className="h-4 w-4 text-primary" />
            {initialData ? "Edit Pricing Rule" : "Create Pricing Rule"}
          </DialogTitle>
        </DialogHeader>
        <ScrollArea className="max-h-[70vh]">
          <div className="p-6 space-y-6">
            {/* Basic info */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5 col-span-2 sm:col-span-1">
                <Label className="text-xs">Rule Name</Label>
                <Input
                  placeholder="e.g. Standard Daytime"
                  value={form.name}
                  onChange={(e) => setField("name", e.target.value)}
                  className="bg-secondary/40 border-border"
                  data-ocid="pricing.rule_name_input"
                />
              </div>
              <div className="space-y-1.5 col-span-2 sm:col-span-1">
                <Label className="text-xs">Description</Label>
                <Input
                  placeholder="Brief description"
                  value={form.description}
                  onChange={(e) => setField("description", e.target.value)}
                  className="bg-secondary/40 border-border"
                />
              </div>
            </div>

            {/* Type toggle */}
            <div className="space-y-1.5">
              <Label className="text-xs">Rate Type</Label>
              <div className="flex gap-2">
                {(["per_kwh", "per_minute"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setField("type", t)}
                    className={cn(
                      "flex-1 flex items-center justify-center gap-2 rounded-lg border p-3 text-sm font-medium transition-colors",
                      form.type === t
                        ? "bg-primary/10 border-primary/40 text-primary"
                        : "bg-secondary/30 border-border text-muted-foreground hover:text-foreground",
                    )}
                    data-ocid={`pricing.type_toggle.${t}`}
                  >
                    {t === "per_kwh" ? (
                      <Zap className="h-4 w-4" />
                    ) : (
                      <Timer className="h-4 w-4" />
                    )}
                    {t === "per_kwh" ? "Per kWh" : "Per Minute"}
                  </button>
                ))}
              </div>
            </div>

            {/* Base rate */}
            <div className="space-y-1.5">
              <Label className="text-xs">Base Rate</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                  $
                </span>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="0.40"
                  value={form.rate}
                  onChange={(e) => setField("rate", e.target.value)}
                  className="pl-7 bg-secondary/40 border-border"
                  data-ocid="pricing.base_rate_input"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-xs">
                  /{form.type === "per_kwh" ? "kWh" : "min"}
                </span>
              </div>
            </div>

            {/* Time-based pricing */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-xs">Time-Based Pricing</Label>
                <Switch
                  checked={form.timeBasedEnabled}
                  onCheckedChange={(v) => setField("timeBasedEnabled", v)}
                  data-ocid="pricing.time_based_toggle"
                />
              </div>
              <AnimatePresence>
                {form.timeBasedEnabled && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-3 overflow-hidden"
                  >
                    {form.timeRanges.map((tr, idx) => (
                      <div
                        key={`tr-${tr.start}-${tr.end}-${tr.days.join("-")}`}
                        className="bg-secondary/30 rounded-lg p-3 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-foreground">
                            Time Range {idx + 1}
                          </span>
                          {form.timeRanges.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeTimeRange(idx)}
                              className="text-muted-foreground hover:text-destructive transition-colors"
                              aria-label="Remove time range"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          <div className="space-y-1">
                            <Label className="text-[10px] text-muted-foreground">
                              Start
                            </Label>
                            <Input
                              type="time"
                              value={tr.start}
                              onChange={(e) =>
                                updateTimeRange(idx, "start", e.target.value)
                              }
                              className="h-7 text-xs bg-secondary/50 border-border"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-[10px] text-muted-foreground">
                              End
                            </Label>
                            <Input
                              type="time"
                              value={tr.end}
                              onChange={(e) =>
                                updateTimeRange(idx, "end", e.target.value)
                              }
                              className="h-7 text-xs bg-secondary/50 border-border"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-[10px] text-muted-foreground">
                              Rate ($)
                            </Label>
                            <Input
                              type="number"
                              step="0.01"
                              value={tr.rate}
                              onChange={(e) =>
                                updateTimeRange(
                                  idx,
                                  "rate",
                                  Number(e.target.value),
                                )
                              }
                              className="h-7 text-xs bg-secondary/50 border-border"
                            />
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {ALL_DAYS.map((day) => (
                            <button
                              key={day}
                              type="button"
                              onClick={() => {
                                const days = tr.days.includes(day)
                                  ? tr.days.filter((d) => d !== day)
                                  : [...tr.days, day];
                                updateTimeRange(idx, "days", days);
                              }}
                              className={cn(
                                "px-2 py-0.5 rounded text-[10px] font-medium border transition-colors",
                                tr.days.includes(day)
                                  ? "bg-primary/15 text-primary border-primary/30"
                                  : "bg-secondary/50 text-muted-foreground border-border hover:text-foreground",
                              )}
                            >
                              {day}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full h-7 text-xs border-dashed"
                      onClick={addTimeRange}
                      type="button"
                      data-ocid="pricing.add_time_range_button"
                    >
                      <Plus className="h-3.5 w-3.5 mr-1" />
                      Add Time Range
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Station assignment */}
            <div className="space-y-2">
              <Label className="text-xs">Station Assignment</Label>
              <div className="grid grid-cols-2 gap-2">
                {mockStations.map((s) => (
                  <label
                    key={s.id}
                    htmlFor={`station-${s.id}`}
                    className={cn(
                      "flex items-center gap-2 rounded-lg border p-2.5 cursor-pointer transition-colors",
                      form.selectedStations.includes(s.id)
                        ? "bg-primary/5 border-primary/30"
                        : "bg-secondary/20 border-border hover:bg-secondary/40",
                    )}
                  >
                    <Checkbox
                      id={`station-${s.id}`}
                      checked={form.selectedStations.includes(s.id)}
                      onCheckedChange={() => toggleStation(s.id)}
                      data-ocid={`pricing.station_checkbox.${s.id}`}
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-foreground truncate">
                        {s.name}
                      </p>
                      <p className="text-[10px] text-muted-foreground truncate">
                        {s.location}
                      </p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Preview */}
            {rateNum > 0 && (
              <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 space-y-2">
                <p className="text-xs font-semibold text-primary uppercase tracking-wider">
                  Cost Preview
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: "30 min session", val: est30 },
                    { label: "60 min session", val: est60 },
                  ].map((e) => (
                    <div key={e.label} className="text-center">
                      <p className="text-[10px] text-muted-foreground">
                        {e.label}
                      </p>
                      <p className="text-xl font-bold font-mono text-primary">
                        ~${e.val.toFixed(2)}
                      </p>
                    </div>
                  ))}
                </div>
                <p className="text-[10px] text-muted-foreground text-center">
                  Estimated based on avg 11 kW delivery
                </p>
              </div>
            )}
          </div>
        </ScrollArea>
        <DialogFooter className="px-6 py-4 border-t border-border gap-2">
          <Button
            variant="outline"
            onClick={onClose}
            data-ocid="pricing.create_rule_dialog.cancel_button"
          >
            Cancel
          </Button>
          <Button
            onClick={() => {
              if (!form.name.trim()) {
                toast.error("Rule name is required");
                return;
              }
              if (!form.rate || Number(form.rate) <= 0) {
                toast.error("Enter a valid rate");
                return;
              }
              onSave(form);
            }}
            data-ocid="pricing.create_rule_dialog.submit_button"
          >
            {initialData ? "Save Changes" : "Create Rule"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function PricingPage() {
  const [rules, setRules] = useState(mockPricingRules);
  const [deleteTarget, setDeleteTarget] = useState<PricingRule | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editTarget, setEditTarget] = useState<PricingRule | null>(null);

  const toggleRule = (id: string) => {
    setRules((prev) =>
      prev.map((r) => (r.id === id ? { ...r, isActive: !r.isActive } : r)),
    );
    const rule = rules.find((r) => r.id === id);
    toast.success(
      `${rule?.name} ${rule?.isActive ? "disabled" : "enabled"} (mock)`,
    );
  };

  const handleSave = (data: RuleFormData) => {
    if (editTarget) {
      setRules((prev) =>
        prev.map((r) =>
          r.id === editTarget.id
            ? {
                ...r,
                name: data.name,
                type: data.type,
                rate: Number(data.rate),
                timeRanges: data.timeBasedEnabled
                  ? data.timeRanges
                  : r.timeRanges,
                stations: data.selectedStations,
              }
            : r,
        ),
      );
      toast.success(`"${data.name}" updated (mock)`);
      setEditTarget(null);
    } else {
      const newRule: PricingRule = {
        id: `p${Date.now()}`,
        name: data.name,
        type: data.type,
        rate: Number(data.rate),
        timeRanges: data.timeBasedEnabled ? data.timeRanges : [],
        stations: data.selectedStations,
        isActive: true,
      };
      setRules((prev) => [...prev, newRule]);
      toast.success(`"${data.name}" created (mock)`);
      setShowCreateModal(false);
    }
  };

  return (
    <div className="space-y-6" data-ocid="pricing.page">
      <PageHeader
        title="Pricing & Tariffs"
        description="Configure charging rates, time-based pricing, and station tariffs"
        actions={[
          {
            label: "Create Rule",
            icon: Plus,
            onClick: () => setShowCreateModal(true),
            "data-ocid": "pricing.add_rule_button",
          },
        ]}
      />

      {/* Rate schedule visual */}
      <div className="bg-card border border-border rounded-xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <Clock className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-semibold text-foreground">
            Rate Schedule Overview
          </h2>
          <Badge variant="outline" className="ml-auto text-[10px]">
            24h view
          </Badge>
        </div>
        <div className="overflow-x-auto">
          <div className="min-w-[600px]">
            {/* Hour axis */}
            <div className="flex mb-1">
              <div className="w-16 flex-shrink-0" />
              {Array.from({ length: 24 }, (_, h) => (
                <div
                  key={`hour-axis-${String(h).padStart(2, "0")}`}
                  className={cn(
                    "flex-1 text-center text-[9px] text-muted-foreground",
                    h % 6 === 0 ? "opacity-100" : "opacity-0",
                  )}
                >
                  {h}:00
                </div>
              ))}
            </div>
            {/* Day rows */}
            {ALL_DAYS.map((day) => (
              <div key={day} className="flex items-center mb-1">
                <div className="w-16 flex-shrink-0 text-[10px] text-muted-foreground pr-2 text-right">
                  {day}
                </div>
                {Array.from({ length: 24 }, (_, h) => {
                  const activeRule = rules.find(
                    (r) =>
                      r.isActive &&
                      r.timeRanges.some((tr) => {
                        if (!tr.days.includes(day)) return false;
                        const [sh, sm] = tr.start.split(":").map(Number);
                        const [eh, em] = tr.end.split(":").map(Number);
                        const startH = sh + sm / 60;
                        const endH = eh + em / 60;
                        return endH > startH
                          ? h >= startH && h < endH
                          : h >= startH || h < endH;
                      }),
                  );
                  return (
                    <div
                      key={`${day}-cell-h${String(h).padStart(2, "0")}`}
                      className={cn(
                        "flex-1 h-5 rounded-sm mx-px transition-colors",
                        activeRule
                          ? activeRule.type === "per_kwh"
                            ? "bg-primary/40 hover:bg-primary/60"
                            : "bg-chart-4/40 hover:bg-chart-4/60"
                          : "bg-secondary/30",
                      )}
                      title={
                        activeRule
                          ? `${activeRule.name} — $${activeRule.rate}/${activeRule.type === "per_kwh" ? "kWh" : "min"}`
                          : "No active rule"
                      }
                    />
                  );
                })}
              </div>
            ))}
            {/* Legend */}
            <div className="flex gap-4 mt-3">
              <div className="flex items-center gap-1.5">
                <div className="h-3 w-6 rounded-sm bg-primary/40" />
                <span className="text-[10px] text-muted-foreground">
                  Per kWh
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="h-3 w-6 rounded-sm bg-chart-4/40" />
                <span className="text-[10px] text-muted-foreground">
                  Per Minute
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="h-3 w-6 rounded-sm bg-secondary/30" />
                <span className="text-[10px] text-muted-foreground">
                  No rule
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Rules grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">
        <AnimatePresence mode="popLayout">
          {rules.map((rule, i) => (
            <RuleCard
              key={rule.id}
              rule={rule}
              index={i}
              onToggle={() => toggleRule(rule.id)}
              onEdit={() => {
                setEditTarget(rule);
              }}
              onDelete={() => setDeleteTarget(rule)}
            />
          ))}
        </AnimatePresence>
      </div>

      <CreateRuleModal
        open={showCreateModal || !!editTarget}
        onClose={() => {
          setShowCreateModal(false);
          setEditTarget(null);
        }}
        onSave={handleSave}
        initialData={
          editTarget
            ? {
                name: editTarget.name,
                description: "",
                type: editTarget.type,
                rate: String(editTarget.rate),
                timeBasedEnabled: editTarget.timeRanges.length > 0,
                timeRanges: editTarget.timeRanges,
                selectedStations: editTarget.stations,
              }
            : undefined
        }
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={`Delete "${deleteTarget?.name}"?`}
        description="This rule will be removed from all stations. Active sessions will continue at their original rate."
        confirmLabel="Delete Rule"
        variant="destructive"
        icon={Trash2}
        onConfirm={() => {
          setRules((prev) => prev.filter((r) => r.id !== deleteTarget?.id));
          toast.success(`"${deleteTarget?.name}" deleted (mock)`);
          setDeleteTarget(null);
        }}
        data-ocid="pricing.delete_dialog"
      />
    </div>
  );
}
