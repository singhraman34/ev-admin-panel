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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { type Station, mockStations } from "@/data/mock-data";
import { cn } from "@/lib/utils";
import { useNavigate } from "@tanstack/react-router";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Edit,
  Eye,
  MapPin,
  Plus,
  Search,
  Trash2,
  WifiOff,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

type StatusFilter = "All" | Station["status"];

interface StationForm {
  name: string;
  location: string;
  address: string;
  lat: string;
  lng: string;
  connectorCount: string;
}

const EMPTY_FORM: StationForm = {
  name: "",
  location: "",
  address: "",
  lat: "",
  lng: "",
  connectorCount: "2",
};

function stationToForm(s: Station): StationForm {
  return {
    name: s.name,
    location: s.location,
    address: s.address,
    lat: String(s.lat),
    lng: String(s.lng),
    connectorCount: String(s.connectors.length),
  };
}

function validate(f: StationForm): Partial<Record<keyof StationForm, string>> {
  const errs: Partial<Record<keyof StationForm, string>> = {};
  if (!f.name.trim()) errs.name = "Name is required";
  if (!f.location.trim()) errs.location = "Location is required";
  if (!f.address.trim()) errs.address = "Address is required";
  if (Number.isNaN(Number.parseFloat(f.lat)))
    errs.lat = "Valid latitude required";
  if (Number.isNaN(Number.parseFloat(f.lng)))
    errs.lng = "Valid longitude required";
  const cc = Number.parseInt(f.connectorCount, 10);
  if (Number.isNaN(cc) || cc < 1 || cc > 20)
    errs.connectorCount = "1–20 connectors";
  return errs;
}

// Simple proportional map marker positions based on lng/lat bounds
function getMarkerPos(lat: number, lng: number) {
  const latMin = 25;
  const latMax = 50;
  const lngMin = -125;
  const lngMax = -65;
  const x = ((lng - lngMin) / (lngMax - lngMin)) * 100;
  const y = ((latMax - lat) / (latMax - latMin)) * 100;
  return { x: Math.max(2, Math.min(96, x)), y: Math.max(2, Math.min(96, y)) };
}

export function StationsPage() {
  const navigate = useNavigate();
  const [stations, setStations] = useState<Station[]>(mockStations);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [sortKey, setSortKey] = useState<keyof Station | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 10;

  const [dialogMode, setDialogMode] = useState<"add" | "edit" | null>(null);
  const [editTarget, setEditTarget] = useState<Station | null>(null);
  const [form, setForm] = useState<StationForm>(EMPTY_FORM);
  const [errors, setErrors] = useState<
    Partial<Record<keyof StationForm, string>>
  >({});
  const [deleteTarget, setDeleteTarget] = useState<Station | null>(null);

  const onlineCount = stations.filter((s) => s.status === "Online").length;
  const faultCount = stations.filter((s) => s.status === "Fault").length;
  const offlineCount = stations.filter((s) => s.status === "Offline").length;
  const totalRevenue = stations.reduce((s, st) => s + st.totalRevenue, 0);

  // Filter + sort
  const filtered = stations
    .filter((s) => {
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.location.toLowerCase().includes(q) ||
        s.address.toLowerCase().includes(q);
      const matchStatus = statusFilter === "All" || s.status === statusFilter;
      return matchSearch && matchStatus;
    })
    .sort((a, b) => {
      if (!sortKey) return 0;
      const av = a[sortKey];
      const bv = b[sortKey];
      const cmp = String(av).localeCompare(String(bv), undefined, {
        numeric: true,
      });
      return sortDir === "asc" ? cmp : -cmp;
    });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  function toggleSort(key: keyof Station) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
    setPage(1);
  }

  function openAdd() {
    setForm(EMPTY_FORM);
    setErrors({});
    setEditTarget(null);
    setDialogMode("add");
  }

  function openEdit(s: Station) {
    setForm(stationToForm(s));
    setErrors({});
    setEditTarget(s);
    setDialogMode("edit");
  }

  function handleSave() {
    const errs = validate(form);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    if (dialogMode === "add") {
      const newStation: Station = {
        id: `s${Date.now()}`,
        name: form.name.trim(),
        location: form.location.trim(),
        address: form.address.trim(),
        lat: Number.parseFloat(form.lat),
        lng: Number.parseFloat(form.lng),
        status: "Online",
        connectors: [],
        totalRevenue: 0,
        totalEnergy: 0,
        totalSessions: 0,
        lastMaintenance: new Date().toISOString().split("T")[0],
      };
      setStations((prev) => [newStation, ...prev]);
      toast.success(`Station "${newStation.name}" added`);
    } else if (editTarget) {
      setStations((prev) =>
        prev.map((s) =>
          s.id === editTarget.id
            ? {
                ...s,
                name: form.name.trim(),
                location: form.location.trim(),
                address: form.address.trim(),
                lat: Number.parseFloat(form.lat),
                lng: Number.parseFloat(form.lng),
              }
            : s,
        ),
      );
      toast.success(`Station "${form.name.trim()}" updated`);
    }
    setDialogMode(null);
  }

  function handleDelete() {
    if (!deleteTarget) return;
    setStations((prev) => prev.filter((s) => s.id !== deleteTarget.id));
    toast.success(`"${deleteTarget.name}" deleted`);
    setDeleteTarget(null);
  }

  const SortHeader = ({
    label,
    field,
  }: { label: string; field: keyof Station }) => (
    <button
      type="button"
      onClick={() => toggleSort(field)}
      className="flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors uppercase tracking-wide"
    >
      {label}
      <span className="text-muted-foreground/60">
        {sortKey === field ? (sortDir === "asc" ? "↑" : "↓") : "↕"}
      </span>
    </button>
  );

  return (
    <div className="space-y-5" data-ocid="stations.page">
      <PageHeader
        title="Charging Stations"
        description={`${stations.length} stations across the network`}
        actions={[
          {
            label: "Add Station",
            icon: Plus,
            onClick: openAdd,
            "data-ocid": "stations.add_button",
          },
        ]}
      />

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total", value: stations.length, icon: Zap, color: "" },
          { label: "Online", value: onlineCount, icon: CheckCircle2, trend: 5 },
          { label: "Fault", value: faultCount, icon: AlertTriangle, trend: -2 },
          {
            label: "Revenue",
            value: `$${(totalRevenue / 1000).toFixed(0)}K`,
            icon: Activity,
            trend: 8,
          },
        ].map((kpi, i) => (
          <motion.div
            key={kpi.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            className="bg-card border border-border rounded-lg p-4"
            data-ocid={`stations.kpi.${kpi.label.toLowerCase()}`}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide">
                  {kpi.label}
                </p>
                <p className="mt-1 text-2xl font-display font-bold text-foreground">
                  {kpi.value}
                </p>
              </div>
              <div
                className={cn(
                  "h-8 w-8 rounded-lg flex items-center justify-center",
                  kpi.label === "Online"
                    ? "bg-primary/15"
                    : kpi.label === "Fault"
                      ? "bg-destructive/15"
                      : "bg-secondary",
                )}
              >
                <kpi.icon
                  className={cn(
                    "h-4 w-4",
                    kpi.label === "Online"
                      ? "text-primary"
                      : kpi.label === "Fault"
                        ? "text-destructive"
                        : "text-muted-foreground",
                  )}
                />
              </div>
            </div>
            {kpi.trend !== undefined && (
              <p
                className={cn(
                  "mt-2 text-xs",
                  kpi.trend > 0 ? "text-primary" : "text-destructive",
                )}
              >
                {kpi.trend > 0 ? "+" : ""}
                {kpi.trend}% this week
              </p>
            )}
          </motion.div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-card border border-border rounded-lg p-4">
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by name, location, or address..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full h-8 pl-8 pr-3 bg-secondary border border-border rounded-md text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/50"
              data-ocid="stations.search_input"
            />
          </div>
          <Select
            value={statusFilter}
            onValueChange={(v) => {
              setStatusFilter(v as StatusFilter);
              setPage(1);
            }}
          >
            <SelectTrigger
              className="w-36 h-8 text-xs"
              data-ocid="stations.status_filter.select"
            >
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              {["All", "Online", "Offline", "Fault"].map((s) => (
                <SelectItem key={s} value={s} className="text-xs">
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex items-center gap-1.5 ml-auto">
            <Badge
              variant="outline"
              className="text-primary border-primary/30 text-xs"
            >
              Online: {onlineCount}
            </Badge>
            <Badge
              variant="outline"
              className="text-destructive border-destructive/30 text-xs"
            >
              Fault: {faultCount}
            </Badge>
            <Badge variant="outline" className="text-xs">
              Offline: {offlineCount}
            </Badge>
          </div>
        </div>

        {/* Table */}
        <div className="rounded-md border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-secondary/50">
                  <th className="px-3 py-2.5 text-left">
                    <SortHeader label="Station" field="name" />
                  </th>
                  <th className="px-3 py-2.5 text-left">
                    <SortHeader label="Location" field="location" />
                  </th>
                  <th className="px-3 py-2.5 text-left">
                    <SortHeader label="Status" field="status" />
                  </th>
                  <th className="px-3 py-2.5 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Connectors
                  </th>
                  <th className="px-3 py-2.5 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Sessions
                  </th>
                  <th className="px-3 py-2.5 text-right">
                    <SortHeader label="Revenue" field="totalRevenue" />
                  </th>
                  <th className="px-3 py-2.5 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Last Seen
                  </th>
                  <th className="px-3 py-2.5 text-center text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {paginated.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-3 py-12 text-center text-sm text-muted-foreground"
                      data-ocid="stations.table.empty_state"
                    >
                      No stations match your filters.
                    </td>
                  </tr>
                ) : (
                  paginated.map((s, i) => {
                    const charging = s.connectors.filter(
                      (c) => c.status === "Charging",
                    ).length;
                    return (
                      <motion.tr
                        key={s.id}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.04 }}
                        className="border-b border-border/50 last:border-0 hover:bg-secondary/25 transition-colors"
                        data-ocid={`stations.table.item.${(safePage - 1) * PAGE_SIZE + i + 1}`}
                      >
                        <td className="px-3 py-2.5">
                          <div>
                            <p className="font-medium text-foreground text-xs">
                              {s.name}
                            </p>
                            <p className="text-muted-foreground text-[11px] flex items-center gap-1 mt-0.5">
                              <MapPin className="h-2.5 w-2.5" />
                              {s.address.split(",").slice(-2).join(",").trim()}
                            </p>
                          </div>
                        </td>
                        <td className="px-3 py-2.5 text-xs text-muted-foreground">
                          {s.location}
                        </td>
                        <td className="px-3 py-2.5">
                          <StatusBadge status={s.status} showDot />
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-mono text-foreground">
                              {charging}/{s.connectors.length}
                            </span>
                            {charging > 0 && (
                              <span className="h-1.5 w-1.5 rounded-full bg-primary transition-pulse-accent" />
                            )}
                          </div>
                        </td>
                        <td className="px-3 py-2.5 text-xs font-mono text-muted-foreground">
                          {s.totalSessions.toLocaleString()}
                        </td>
                        <td className="px-3 py-2.5 text-right text-xs font-mono font-semibold text-foreground">
                          ${s.totalRevenue.toLocaleString()}
                        </td>
                        <td className="px-3 py-2.5 text-xs text-muted-foreground">
                          {s.lastMaintenance}
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="flex items-center justify-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              title="View connectors"
                              onClick={() =>
                                navigate({
                                  to: "/stations/$id/connectors",
                                  params: { id: s.id },
                                })
                              }
                              data-ocid={`stations.view_button.${i + 1}`}
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              title="Edit"
                              onClick={() => openEdit(s)}
                              data-ocid={`stations.edit_button.${i + 1}`}
                            >
                              <Edit className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-destructive hover:text-destructive"
                              title="Delete"
                              onClick={() => setDeleteTarget(s)}
                              data-ocid={`stations.delete_button.${i + 1}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-3 text-xs text-muted-foreground">
            <span>
              Showing {(safePage - 1) * PAGE_SIZE + 1}–
              {Math.min(safePage * PAGE_SIZE, filtered.length)} of{" "}
              {filtered.length}
            </span>
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon"
                className="h-7 w-7"
                disabled={safePage === 1}
                onClick={() => setPage((p) => p - 1)}
                data-ocid="stations.table.pagination_prev"
              >
                <span className="text-xs">‹</span>
              </Button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const pg =
                  Math.max(1, Math.min(safePage - 2, totalPages - 4)) + i;
                return (
                  <Button
                    key={pg}
                    variant={pg === safePage ? "default" : "outline"}
                    size="icon"
                    className="h-7 w-7 text-xs"
                    onClick={() => setPage(pg)}
                  >
                    {pg}
                  </Button>
                );
              })}
              <Button
                variant="outline"
                size="icon"
                className="h-7 w-7"
                disabled={safePage === totalPages}
                onClick={() => setPage((p) => p + 1)}
                data-ocid="stations.table.pagination_next"
              >
                <span className="text-xs">›</span>
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Map View */}
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <div>
            <h2 className="text-sm font-semibold text-foreground">Map View</h2>
            <p className="text-xs text-muted-foreground">
              Station locations across the network
            </p>
          </div>
          <Badge variant="outline" className="text-xs">
            {stations.length} stations
          </Badge>
        </div>
        <div className="relative h-64 bg-secondary/30 overflow-hidden">
          {/* Grid overlay */}
          <svg
            className="absolute inset-0 w-full h-full opacity-10"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <defs>
              <pattern
                id="mapgrid"
                width="40"
                height="40"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 40 0 L 0 0 0 40"
                  fill="none"
                  stroke="oklch(0.6 0.22 180)"
                  strokeWidth="0.5"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#mapgrid)" />
          </svg>
          {/* US outline placeholder lines */}
          <div className="absolute inset-4 border border-primary/10 rounded-sm" />
          <p className="absolute bottom-2 left-3 text-[10px] text-muted-foreground/40 font-mono">
            United States — approximate positions
          </p>
          {/* Station markers */}
          {stations.map((s) => {
            const pos = getMarkerPos(s.lat, s.lng);
            return (
              <div
                key={s.id}
                className="absolute group cursor-pointer"
                style={{
                  left: `${pos.x}%`,
                  top: `${pos.y}%`,
                  transform: "translate(-50%, -50%)",
                }}
              >
                <div
                  className={cn(
                    "h-3 w-3 rounded-full border-2 transition-smooth",
                    s.status === "Online"
                      ? "bg-primary border-primary/60 shadow-[0_0_6px_oklch(0.7_0.22_180/0.6)]"
                      : s.status === "Fault"
                        ? "bg-destructive border-destructive/60"
                        : "bg-muted-foreground border-border",
                    s.connectors.some((c) => c.status === "Charging") &&
                      "transition-pulse-accent",
                  )}
                />
                {/* Tooltip */}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-10">
                  <div className="bg-popover border border-border rounded px-2 py-1.5 text-xs whitespace-nowrap shadow-elevated">
                    <p className="font-semibold text-foreground">{s.name}</p>
                    <p className="text-muted-foreground">{s.location}</p>
                    <div className="flex items-center gap-1 mt-0.5">
                      <StatusBadge status={s.status} showDot />
                      <span className="text-muted-foreground">
                        ·{" "}
                        {
                          s.connectors.filter((c) => c.status === "Charging")
                            .length
                        }{" "}
                        charging
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        {/* Legend */}
        <div className="flex items-center gap-4 px-4 py-2.5 border-t border-border bg-secondary/20">
          {[
            { label: "Online", color: "bg-primary" },
            { label: "Fault", color: "bg-destructive" },
            { label: "Offline", color: "bg-muted-foreground" },
          ].map((l) => (
            <div key={l.label} className="flex items-center gap-1.5">
              <div className={cn("h-2.5 w-2.5 rounded-full", l.color)} />
              <span className="text-xs text-muted-foreground">{l.label}</span>
            </div>
          ))}
          <div className="ml-auto flex items-center gap-1 text-[10px] text-muted-foreground">
            <WifiOff className="h-3 w-3" />
            Approximate GPS coordinates
          </div>
        </div>
      </div>

      {/* Add/Edit Dialog */}
      <Dialog
        open={!!dialogMode}
        onOpenChange={(o) => !o && setDialogMode(null)}
      >
        <DialogContent
          className="sm:max-w-md"
          data-ocid="stations.form_dialog.dialog"
        >
          <DialogHeader>
            <DialogTitle>
              {dialogMode === "add" ? "Add New Station" : "Edit Station"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            {[
              {
                field: "name" as const,
                label: "Station Name",
                placeholder: "e.g. Downtown Hub",
              },
              {
                field: "location" as const,
                label: "Location / Area",
                placeholder: "e.g. Downtown",
              },
              {
                field: "address" as const,
                label: "Full Address",
                placeholder: "123 Main St, City, State",
              },
            ].map(({ field, label, placeholder }) => (
              <div key={field} className="space-y-1">
                <Label htmlFor={`field-${field}`} className="text-xs">
                  {label}
                </Label>
                <Input
                  id={`field-${field}`}
                  value={form[field]}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, [field]: e.target.value }))
                  }
                  placeholder={placeholder}
                  className={cn(
                    "h-8 text-xs",
                    errors[field] && "border-destructive",
                  )}
                  data-ocid={`stations.form.${field}_input`}
                />
                {errors[field] && (
                  <p
                    className="text-xs text-destructive"
                    data-ocid={`stations.form.${field}.field_error`}
                  >
                    {errors[field]}
                  </p>
                )}
              </div>
            ))}
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <Label htmlFor="field-lat" className="text-xs">
                  Latitude
                </Label>
                <Input
                  id="field-lat"
                  value={form.lat}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, lat: e.target.value }))
                  }
                  placeholder="40.71"
                  className={cn(
                    "h-8 text-xs",
                    errors.lat && "border-destructive",
                  )}
                  data-ocid="stations.form.lat_input"
                />
                {errors.lat && (
                  <p
                    className="text-xs text-destructive"
                    data-ocid="stations.form.lat.field_error"
                  >
                    {errors.lat}
                  </p>
                )}
              </div>
              <div className="space-y-1">
                <Label htmlFor="field-lng" className="text-xs">
                  Longitude
                </Label>
                <Input
                  id="field-lng"
                  value={form.lng}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, lng: e.target.value }))
                  }
                  placeholder="-74.00"
                  className={cn(
                    "h-8 text-xs",
                    errors.lng && "border-destructive",
                  )}
                  data-ocid="stations.form.lng_input"
                />
                {errors.lng && (
                  <p
                    className="text-xs text-destructive"
                    data-ocid="stations.form.lng.field_error"
                  >
                    {errors.lng}
                  </p>
                )}
              </div>
              <div className="space-y-1">
                <Label htmlFor="field-connectors" className="text-xs">
                  Connectors
                </Label>
                <Input
                  id="field-connectors"
                  type="number"
                  min="1"
                  max="20"
                  value={form.connectorCount}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, connectorCount: e.target.value }))
                  }
                  className={cn(
                    "h-8 text-xs",
                    errors.connectorCount && "border-destructive",
                  )}
                  data-ocid="stations.form.connector_count_input"
                />
                {errors.connectorCount && (
                  <p
                    className="text-xs text-destructive"
                    data-ocid="stations.form.connectors.field_error"
                  >
                    {errors.connectorCount}
                  </p>
                )}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDialogMode(null)}
              data-ocid="stations.form_dialog.cancel_button"
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleSave}
              data-ocid="stations.form_dialog.save_button"
            >
              {dialogMode === "add" ? "Add Station" : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={`Delete ${deleteTarget?.name}?`}
        description="This will permanently remove the station and all associated data. This action cannot be undone."
        confirmLabel="Delete Station"
        variant="destructive"
        icon={Trash2}
        onConfirm={handleDelete}
        data-ocid="stations.delete_dialog"
      />
    </div>
  );
}
