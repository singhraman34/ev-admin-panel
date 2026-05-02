import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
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
import { type User, type UserStatus, mockUsers } from "@/data/mock-data";
import { cn } from "@/lib/utils";
import { useNavigate } from "@tanstack/react-router";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Edit,
  Eye,
  MoreHorizontal,
  Plus,
  Search,
  Trash2,
  Users as UsersIcon,
} from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

type SortKey = keyof Pick<
  User,
  "name" | "registeredAt" | "totalSessions" | "totalSpent" | "status"
>;
type StatusFilter = "All" | UserStatus;

interface UserForm {
  name: string;
  email: string;
  phone: string;
  vehicle: string;
}

const EMPTY_FORM: UserForm = { name: "", email: "", phone: "", vehicle: "" };

function validateUserForm(
  f: UserForm,
): Partial<Record<keyof UserForm, string>> {
  const errs: Partial<Record<keyof UserForm, string>> = {};
  if (!f.name.trim()) errs.name = "Name is required";
  if (!f.email.includes("@")) errs.email = "Valid email required";
  if (!f.phone.trim()) errs.phone = "Phone is required";
  return errs;
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function lastSeenLabel(ts: string) {
  const diff = Math.floor((Date.now() - new Date(ts).getTime()) / 60000);
  if (diff < 60) return `${diff}m ago`;
  const h = Math.floor(diff / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

function UserAvatar({ name, status }: { name: string; status: UserStatus }) {
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return (
    <div
      className={cn(
        "h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold border",
        status === "Active"
          ? "bg-primary/15 border-primary/30 text-primary"
          : status === "Suspended"
            ? "bg-destructive/15 border-destructive/30 text-destructive"
            : "bg-secondary border-border text-muted-foreground",
      )}
    >
      {initials}
    </div>
  );
}

const PAGE_SIZE = 10;

export function UsersPage() {
  const navigate = useNavigate();
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [sortKey, setSortKey] = useState<SortKey>("registeredAt");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);

  const [dialogMode, setDialogMode] = useState<"add" | "edit" | null>(null);
  const [editTarget, setEditTarget] = useState<User | null>(null);
  const [form, setForm] = useState<UserForm>(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState<
    Partial<Record<keyof UserForm, string>>
  >({});
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);

  const activeCount = users.filter((u) => u.status === "Active").length;
  const _suspendedCount = users.filter((u) => u.status === "Suspended").length;
  const totalSpent = users.reduce((s, u) => s + u.totalSpent, 0);
  const totalSessions = users.reduce((s, u) => s + u.totalSessions, 0);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return users
      .filter((u) => {
        const matchSearch =
          !q ||
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.phone.includes(q) ||
          u.vehicle.toLowerCase().includes(q);
        const matchStatus = statusFilter === "All" || u.status === statusFilter;
        return matchSearch && matchStatus;
      })
      .sort((a, b) => {
        const av = a[sortKey];
        const bv = b[sortKey];
        const cmp = String(av).localeCompare(String(bv), undefined, {
          numeric: true,
        });
        return sortDir === "asc" ? cmp : -cmp;
      });
  }, [users, search, statusFilter, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDir("asc");
    }
    setPage(1);
  }

  function openAdd() {
    setForm(EMPTY_FORM);
    setFormErrors({});
    setEditTarget(null);
    setDialogMode("add");
  }

  function openEdit(u: User) {
    setForm({
      name: u.name,
      email: u.email,
      phone: u.phone,
      vehicle: u.vehicle,
    });
    setFormErrors({});
    setEditTarget(u);
    setDialogMode("edit");
  }

  function handleSave() {
    const errs = validateUserForm(form);
    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      return;
    }
    if (dialogMode === "add") {
      const newUser: User = {
        id: `u${Date.now()}`,
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        vehicle: form.vehicle.trim() || "Unknown EV",
        registeredAt: new Date().toISOString().split("T")[0],
        totalSessions: 0,
        totalSpent: 0,
        lastSeen: new Date().toISOString(),
        status: "Active",
      };
      setUsers((prev) => [newUser, ...prev]);
      toast.success(`User "${newUser.name}" added`);
    } else if (editTarget) {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === editTarget.id
            ? {
                ...u,
                name: form.name.trim(),
                email: form.email.trim(),
                phone: form.phone.trim(),
                vehicle: form.vehicle.trim(),
              }
            : u,
        ),
      );
      toast.success(`User "${form.name.trim()}" updated`);
    }
    setDialogMode(null);
  }

  function toggleSuspend(u: User) {
    setUsers((prev) =>
      prev.map((x) =>
        x.id === u.id
          ? {
              ...x,
              status:
                x.status === "Suspended"
                  ? "Active"
                  : ("Suspended" as UserStatus),
            }
          : x,
      ),
    );
    toast.success(
      u.status === "Suspended" ? `${u.name} activated` : `${u.name} suspended`,
    );
  }

  const SortBtn = ({ label, field }: { label: string; field: SortKey }) => (
    <button
      type="button"
      onClick={() => toggleSort(field)}
      className="flex items-center gap-1 text-xs font-semibold text-muted-foreground uppercase tracking-wide hover:text-foreground transition-colors"
    >
      {label}
      <span className="text-muted-foreground/60">
        {sortKey === field ? (sortDir === "asc" ? "↑" : "↓") : "↕"}
      </span>
    </button>
  );

  return (
    <div className="space-y-5" data-ocid="users.page">
      <PageHeader
        title="Users & Customers"
        description={`${users.length} registered EV drivers`}
        actions={[
          {
            label: "Export",
            icon: Download,
            onClick: () =>
              toast.success("Export started — CSV will download shortly"),
            variant: "outline",
            "data-ocid": "users.export_button",
          },
          {
            label: "Add User",
            icon: Plus,
            onClick: openAdd,
            "data-ocid": "users.add_button",
          },
        ]}
      />

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Total Users",
            value: users.length,
            sub: "+5 this month",
            icon: UsersIcon,
            accent: false,
          },
          {
            label: "Active",
            value: activeCount,
            sub: `${Math.round((activeCount / users.length) * 100)}% of total`,
            icon: UsersIcon,
            accent: true,
          },
          {
            label: "Total Sessions",
            value: totalSessions.toLocaleString(),
            sub: "all time",
            icon: UsersIcon,
            accent: false,
          },
          {
            label: "Total Revenue",
            value: `$${(totalSpent / 1000).toFixed(1)}K`,
            sub: "all time",
            icon: UsersIcon,
            accent: false,
          },
        ].map((kpi, i) => (
          <motion.div
            key={kpi.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            className="bg-card border border-border rounded-lg p-4"
            data-ocid={`users.kpi.${i + 1}`}
          >
            <p className="text-xs text-muted-foreground uppercase tracking-wide">
              {kpi.label}
            </p>
            <p
              className={cn(
                "mt-1 text-2xl font-display font-bold",
                kpi.accent ? "text-primary" : "text-foreground",
              )}
            >
              {kpi.value}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">{kpi.sub}</p>
          </motion.div>
        ))}
      </div>

      {/* Table card */}
      <div className="bg-card border border-border rounded-lg">
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 p-4 border-b border-border">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by name, email, phone, or vehicle..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full h-8 pl-8 pr-3 bg-secondary border border-border rounded-md text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/50"
              data-ocid="users.search_input"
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
              data-ocid="users.status_filter.select"
            >
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              {["All", "Active", "Inactive", "Suspended"].map((s) => (
                <SelectItem key={s} value={s} className="text-xs">
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <span className="text-xs text-muted-foreground ml-auto">
            {filtered.length} result{filtered.length !== 1 ? "s" : ""}
          </span>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-secondary/40">
                <th className="px-4 py-2.5 text-left">
                  <SortBtn label="User" field="name" />
                </th>
                <th className="px-4 py-2.5 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Phone
                </th>
                <th className="px-4 py-2.5 text-left">
                  <SortBtn label="Registered" field="registeredAt" />
                </th>
                <th className="px-4 py-2.5 text-right">
                  <SortBtn label="Sessions" field="totalSessions" />
                </th>
                <th className="px-4 py-2.5 text-right">
                  <SortBtn label="Spent" field="totalSpent" />
                </th>
                <th className="px-4 py-2.5 text-left">
                  <SortBtn label="Status" field="status" />
                </th>
                <th className="px-4 py-2.5 text-right text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-14 text-center"
                    data-ocid="users.table.empty_state"
                  >
                    <div className="flex flex-col items-center gap-2">
                      <UsersIcon className="h-8 w-8 text-muted-foreground/40" />
                      <p className="text-sm text-muted-foreground">
                        No users match your filters.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                paginated.map((u, i) => (
                  <motion.tr
                    key={u.id}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className="border-b border-border/50 last:border-0 hover:bg-secondary/25 transition-colors cursor-pointer"
                    onClick={() =>
                      navigate({ to: "/users/$id", params: { id: u.id } })
                    }
                    data-ocid={`users.table.item.${(safePage - 1) * PAGE_SIZE + i + 1}`}
                  >
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-2.5">
                        <UserAvatar name={u.name} status={u.status} />
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-foreground truncate">
                            {u.name}
                          </p>
                          <p className="text-[11px] text-muted-foreground truncate">
                            {u.email}
                          </p>
                          <p className="text-[10px] text-muted-foreground/60">
                            {u.vehicle}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-xs text-muted-foreground">
                      {u.phone}
                    </td>
                    <td className="px-4 py-2.5">
                      <div>
                        <p className="text-xs text-foreground">
                          {formatDate(u.registeredAt)}
                        </p>
                        <p className="text-[10px] text-muted-foreground/60">
                          {lastSeenLabel(u.lastSeen)}
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-right text-xs font-mono text-foreground">
                      {u.totalSessions.toLocaleString()}
                    </td>
                    <td className="px-4 py-2.5 text-right text-xs font-mono font-semibold text-foreground">
                      ${u.totalSpent.toLocaleString()}
                    </td>
                    <td className="px-4 py-2.5">
                      <StatusBadge status={u.status} showDot />
                    </td>
                    <td className="px-4 py-2.5">
                      <div
                        className="flex items-center justify-end gap-0.5"
                        onClick={(e) => e.stopPropagation()}
                        onKeyDown={(e) => e.stopPropagation()}
                        role="toolbar"
                        aria-label="Row actions"
                      >
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          title="View profile"
                          onClick={() =>
                            navigate({ to: "/users/$id", params: { id: u.id } })
                          }
                          data-ocid={`users.view_button.${i + 1}`}
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          title="Edit"
                          onClick={() => openEdit(u)}
                          data-ocid={`users.edit_button.${i + 1}`}
                        >
                          <Edit className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className={cn(
                            "h-7 w-7 text-xs",
                            u.status === "Suspended"
                              ? "text-primary hover:text-primary"
                              : "text-chart-4 hover:text-chart-4",
                          )}
                          title={
                            u.status === "Suspended" ? "Activate" : "Suspend"
                          }
                          onClick={() => toggleSuspend(u)}
                          data-ocid={`users.suspend_toggle.${i + 1}`}
                        >
                          <MoreHorizontal className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-destructive hover:text-destructive"
                          title="Delete"
                          onClick={() => setDeleteTarget(u)}
                          data-ocid={`users.delete_button.${i + 1}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-border">
          <div className="text-xs text-muted-foreground">
            {filtered.length > 0
              ? `Showing ${(safePage - 1) * PAGE_SIZE + 1}–${Math.min(safePage * PAGE_SIZE, filtered.length)} of ${filtered.length}`
              : "No results"}
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              className="h-7 w-7"
              disabled={safePage === 1}
              onClick={() => setPage((p) => p - 1)}
              data-ocid="users.table.pagination_prev"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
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
              data-ocid="users.table.pagination_next"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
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
          data-ocid="users.form_dialog.dialog"
        >
          <DialogHeader>
            <DialogTitle>
              {dialogMode === "add" ? "Add New User" : "Edit User"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            {[
              {
                field: "name" as const,
                label: "Full Name",
                placeholder: "e.g. Alex Morgan",
              },
              {
                field: "email" as const,
                label: "Email Address",
                placeholder: "alex@example.com",
                type: "email",
              },
              {
                field: "phone" as const,
                label: "Phone Number",
                placeholder: "+1 (212) 555-0001",
              },
              {
                field: "vehicle" as const,
                label: "Vehicle",
                placeholder: "e.g. Tesla Model 3",
              },
            ].map(({ field, label, placeholder, type }) => (
              <div key={field} className="space-y-1">
                <Label htmlFor={`user-${field}`} className="text-xs">
                  {label}
                </Label>
                <Input
                  id={`user-${field}`}
                  type={type ?? "text"}
                  value={form[field]}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, [field]: e.target.value }))
                  }
                  placeholder={placeholder}
                  className={cn(
                    "h-8 text-xs",
                    formErrors[field] && "border-destructive",
                  )}
                  data-ocid={`users.form.${field}_input`}
                />
                {formErrors[field] && (
                  <p
                    className="text-xs text-destructive"
                    data-ocid={`users.form.${field}.field_error`}
                  >
                    {formErrors[field]}
                  </p>
                )}
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDialogMode(null)}
              data-ocid="users.form_dialog.cancel_button"
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleSave}
              data-ocid="users.form_dialog.save_button"
            >
              {dialogMode === "add" ? "Add User" : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={`Delete ${deleteTarget?.name}?`}
        description="This will permanently remove the user account and all associated data."
        confirmLabel="Delete User"
        variant="destructive"
        icon={Trash2}
        onConfirm={() => {
          if (!deleteTarget) return;
          setUsers((prev) => prev.filter((u) => u.id !== deleteTarget.id));
          toast.success(`${deleteTarget.name} deleted`);
          setDeleteTarget(null);
        }}
        data-ocid="users.delete_dialog"
      />
    </div>
  );
}
