import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { PageHeader } from "@/components/shared/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { type AdminRole, mockAdminRoles, mockUsers } from "@/data/mock-data";
import { cn } from "@/lib/utils";
import {
  Check,
  Mail,
  MoreHorizontal,
  Plus,
  Shield,
  ShieldCheck,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import React from "react";
import { useState } from "react";
import { toast } from "sonner";

// ─── types ───────────────────────────────────────────────────────────────────

const PERM_CATEGORIES = [
  {
    label: "Station Management",
    perms: [
      {
        key: "stations_read",
        label: "View stations",
        desc: "See all station status and details",
      },
      {
        key: "stations_write",
        label: "Manage stations",
        desc: "Add, edit and configure stations",
      },
      {
        key: "stations_remote",
        label: "Remote control",
        desc: "Start/stop charging, lock/unlock",
      },
    ],
  },
  {
    label: "User Management",
    perms: [
      {
        key: "users_read",
        label: "View users",
        desc: "Browse customer accounts",
      },
      {
        key: "users_write",
        label: "Manage users",
        desc: "Edit, suspend, delete accounts",
      },
    ],
  },
  {
    label: "Billing",
    perms: [
      {
        key: "billing_read",
        label: "View transactions",
        desc: "See all payment records",
      },
      {
        key: "billing_refund",
        label: "Issue refunds",
        desc: "Process refunds and adjustments",
      },
      {
        key: "billing_pricing",
        label: "Manage pricing",
        desc: "Create and edit tariff rules",
      },
    ],
  },
  {
    label: "Reports",
    perms: [
      {
        key: "reports_read",
        label: "View reports",
        desc: "Access analytics and charts",
      },
      {
        key: "reports_export",
        label: "Export data",
        desc: "Download CSV / PDF reports",
      },
    ],
  },
  {
    label: "System Settings",
    perms: [
      {
        key: "settings_read",
        label: "View settings",
        desc: "Read system configuration",
      },
      {
        key: "settings_write",
        label: "Edit settings",
        desc: "Modify payment, API, integrations",
      },
    ],
  },
  {
    label: "Remote Control",
    perms: [
      {
        key: "remote_start",
        label: "Start/stop sessions",
        desc: "Remotely initiate or end charging",
      },
      {
        key: "remote_lock",
        label: "Lock/unlock connectors",
        desc: "Lock connectors for maintenance",
      },
    ],
  },
];

// Default permission matrix per role (super admin gets all)
const defaultMatrix: Record<string, Record<string, boolean>> = {
  r1: Object.fromEntries(
    PERM_CATEGORIES.flatMap((c) => c.perms.map((p) => [p.key, true])),
  ),
  r2: {
    stations_read: true,
    stations_write: true,
    stations_remote: true,
    users_read: true,
    users_write: false,
    billing_read: true,
    billing_refund: false,
    billing_pricing: false,
    reports_read: true,
    reports_export: false,
    settings_read: false,
    settings_write: false,
    remote_start: true,
    remote_lock: false,
  },
  r3: {
    stations_read: true,
    stations_write: false,
    stations_remote: false,
    users_read: false,
    users_write: false,
    billing_read: true,
    billing_refund: false,
    billing_pricing: false,
    reports_read: true,
    reports_export: false,
    settings_read: false,
    settings_write: false,
    remote_start: false,
    remote_lock: false,
  },
};

const roleColorMap: Record<string, string> = {
  accent: "text-primary border-primary/40 bg-primary/10",
  blue: "text-blue-400 border-blue-400/40 bg-blue-400/10",
  muted: "text-muted-foreground border-border bg-secondary",
};

const ADMIN_USERS = [
  {
    id: "a1",
    name: "James Carter",
    email: "james.carter@evcharge.io",
    roleId: "r1",
    lastActive: "Just now",
    status: "Active",
  },
  {
    id: "a2",
    name: "Sarah Kim",
    email: "sarah.kim@evcharge.io",
    roleId: "r1",
    lastActive: "2 hours ago",
    status: "Active",
  },
  {
    id: "a3",
    name: "Liam Torres",
    email: "liam.torres@evcharge.io",
    roleId: "r2",
    lastActive: "Yesterday",
    status: "Active",
  },
  {
    id: "a4",
    name: "Nia Okafor",
    email: "nia.okafor@evcharge.io",
    roleId: "r2",
    lastActive: "3 days ago",
    status: "Active",
  },
  {
    id: "a5",
    name: "Ben Walsh",
    email: "ben.walsh@evcharge.io",
    roleId: "r2",
    lastActive: "1 week ago",
    status: "Inactive",
  },
  {
    id: "a6",
    name: "Clara Moss",
    email: "clara.moss@evcharge.io",
    roleId: "r3",
    lastActive: "5 min ago",
    status: "Active",
  },
];

// ─── sub-components ───────────────────────────────────────────────────────────

function InteractiveCheck({
  checked,
  onChange,
  disabled = false,
  ocid,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
  ocid?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => !disabled && onChange(!checked)}
      disabled={disabled}
      data-ocid={ocid}
      className={cn(
        "h-5 w-5 rounded border flex items-center justify-center mx-auto transition-colors",
        checked
          ? "bg-primary border-primary text-primary-foreground"
          : "border-border bg-secondary/50 text-transparent",
        disabled && "opacity-40 cursor-not-allowed",
      )}
      aria-checked={checked}
      aria-label={checked ? "Enabled" : "Disabled"}
    >
      {checked && <Check className="h-3 w-3" />}
    </button>
  );
}

function AddRoleModal({
  open,
  onClose,
}: { open: boolean; onClose: () => void }) {
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [color, setColor] = useState("blue");
  const COLORS = ["accent", "blue", "muted"];
  const COLOR_LABELS: Record<string, string> = {
    accent: "Green",
    blue: "Blue",
    muted: "Gray",
  };

  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      data-ocid="admin.add_role_dialog"
    >
      <button
        type="button"
        className="fixed inset-0 bg-background/80 backdrop-blur-sm cursor-default"
        onClick={onClose}
        onKeyDown={(e) => e.key === "Escape" && onClose()}
        aria-label="Close dialog"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        className="relative z-10 bg-card border border-border rounded-xl shadow-2xl w-full max-w-md"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h2 className="text-sm font-semibold text-foreground">
            Create New Role
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground"
            data-ocid="admin.add_role_dialog.close_button"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-5 space-y-4">
          <div className="space-y-1.5">
            <Label className="text-xs">Role Name</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Maintenance Tech"
              className="h-8 text-sm"
              data-ocid="admin.add_role_dialog.name_input"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Description</Label>
            <Input
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="Brief description of responsibilities"
              className="h-8 text-sm"
              data-ocid="admin.add_role_dialog.desc_input"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Color</Label>
            <div className="flex gap-2">
              {COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={cn(
                    "px-3 py-1.5 rounded-md text-xs border transition-colors",
                    roleColorMap[c],
                    color === c ? "ring-2 ring-primary" : "",
                  )}
                >
                  {COLOR_LABELS[c]}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-xs">Initial Permissions</Label>
            <div className="grid grid-cols-2 gap-1.5 max-h-40 overflow-y-auto">
              {PERM_CATEGORIES.flatMap((cat) =>
                cat.perms.map((p) => (
                  <label
                    key={p.key}
                    className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    <input type="checkbox" className="accent-primary rounded" />
                    {p.label}
                  </label>
                )),
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 px-5 py-4 border-t border-border">
          <Button
            variant="outline"
            size="sm"
            onClick={onClose}
            data-ocid="admin.add_role_dialog.cancel_button"
          >
            Cancel
          </Button>
          <Button
            size="sm"
            onClick={() => {
              toast.success(`Role "${name || "New Role"}" created (mock)`);
              onClose();
            }}
            data-ocid="admin.add_role_dialog.submit_button"
          >
            <Plus className="h-3.5 w-3.5 mr-1" /> Create Role
          </Button>
        </div>
      </motion.div>
    </div>
  );
}

function InviteUserModal({
  open,
  onClose,
}: { open: boolean; onClose: () => void }) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("r2");
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      data-ocid="admin.invite_user_dialog"
    >
      <button
        type="button"
        className="fixed inset-0 bg-background/80 backdrop-blur-sm cursor-default"
        onClick={onClose}
        onKeyDown={(e) => e.key === "Escape" && onClose()}
        aria-label="Close dialog"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        className="relative z-10 bg-card border border-border rounded-xl shadow-2xl w-full max-w-sm"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h2 className="text-sm font-semibold text-foreground">
            Invite Admin User
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground"
            data-ocid="admin.invite_user_dialog.close_button"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-5 space-y-4">
          <div className="space-y-1.5">
            <Label className="text-xs">Email Address</Label>
            <Input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              placeholder="colleague@company.com"
              className="h-8 text-sm"
              data-ocid="admin.invite_user_dialog.email_input"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Assign Role</Label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full h-8 rounded-md border border-input bg-card px-3 text-sm text-foreground"
              data-ocid="admin.invite_user_dialog.role_select"
            >
              {mockAdminRoles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 px-5 py-4 border-t border-border">
          <Button
            variant="outline"
            size="sm"
            onClick={onClose}
            data-ocid="admin.invite_user_dialog.cancel_button"
          >
            Cancel
          </Button>
          <Button
            size="sm"
            onClick={() => {
              toast.success(`Invitation sent to ${email || "user"} (mock)`);
              onClose();
            }}
            data-ocid="admin.invite_user_dialog.submit_button"
          >
            <Mail className="h-3.5 w-3.5 mr-1" /> Send Invite
          </Button>
        </div>
      </motion.div>
    </div>
  );
}

// ─── main component ───────────────────────────────────────────────────────────

export function AdminPage() {
  const [roles] = useState<AdminRole[]>(mockAdminRoles);
  const [matrix, setMatrix] = useState(defaultMatrix);
  const [deleteTarget, setDeleteTarget] = useState<AdminRole | null>(null);
  const [showAddRole, setShowAddRole] = useState(false);
  const [showInvite, setShowInvite] = useState(false);

  const togglePerm = (roleId: string, permKey: string) => {
    if (roleId === "r1") return; // super admin locked
    setMatrix((prev) => ({
      ...prev,
      [roleId]: { ...prev[roleId], [permKey]: !prev[roleId]?.[permKey] },
    }));
  };

  const getInitials = (name: string) =>
    name
      .split(" ")
      .map((p) => p[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  const getRoleName = (roleId: string) =>
    roles.find((r) => r.id === roleId)?.name ?? "Unknown";
  const getRoleColor = (roleId: string) => {
    const role = roles.find((r) => r.id === roleId);
    return role
      ? (roleColorMap[role.color] ?? roleColorMap.muted)
      : roleColorMap.muted;
  };

  return (
    <div className="space-y-6" data-ocid="admin.page">
      <PageHeader
        title="Role & Access Management"
        description="Configure roles, permissions, and admin user access"
        actions={[
          {
            label: "Invite User",
            icon: UserPlus,
            onClick: () => setShowInvite(true),
            variant: "outline",
            "data-ocid": "admin.invite_user_button",
          },
          {
            label: "Add Role",
            icon: Plus,
            onClick: () => setShowAddRole(true),
            "data-ocid": "admin.add_role_button",
          },
        ]}
      />

      {/* Role cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {roles.map((role, i) => (
          <motion.div
            key={role.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            className="bg-card border border-border rounded-lg p-4 space-y-3"
            data-ocid={`admin.role.item.${i + 1}`}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "h-9 w-9 rounded-lg border flex items-center justify-center flex-shrink-0",
                    roleColorMap[role.color] ?? roleColorMap.muted,
                  )}
                >
                  <ShieldCheck className="h-4.5 w-4.5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {role.name}
                  </p>
                  <Badge variant="outline" className="text-xs mt-0.5">
                    {role.userCount} users
                  </Badge>
                </div>
              </div>
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => toast.info("Edit role coming soon")}
                  data-ocid={`admin.edit_role_button.${i + 1}`}
                >
                  <Shield className="h-3.5 w-3.5" />
                </Button>
                {role.id !== "r1" && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-destructive hover:text-destructive"
                    onClick={() => setDeleteTarget(role)}
                    data-ocid={`admin.delete_role_button.${i + 1}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
            </div>
            <p className="text-xs text-muted-foreground">{role.description}</p>
            <div className="pt-2 border-t border-border/60 space-y-1">
              {role.permissions.slice(0, 4).map((p) => (
                <div
                  key={p.module}
                  className="flex items-center justify-between text-xs"
                >
                  <span className="text-muted-foreground">{p.module}</span>
                  <div className="flex gap-2">
                    {(["read", "write", "delete"] as const).map((action) => (
                      <span
                        key={action}
                        className={cn(
                          "font-mono",
                          p[action]
                            ? "text-primary"
                            : "text-muted-foreground/30",
                        )}
                      >
                        {p[action] ? (
                          <Check className="h-3 w-3" />
                        ) : (
                          <X className="h-3 w-3" />
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Permissions matrix */}
      <div
        className="bg-card border border-border rounded-lg overflow-hidden"
        data-ocid="admin.permissions_matrix"
      >
        <div className="px-4 py-3 border-b border-border">
          <h2 className="text-sm font-semibold text-foreground">
            Permissions Matrix
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Toggle permissions per role — Super Admin permissions are locked
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-secondary/30">
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide min-w-[220px]">
                  Permission
                </th>
                {roles.map((role) => (
                  <th
                    key={role.id}
                    className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide"
                  >
                    <Badge
                      variant="outline"
                      className={cn("text-xs", roleColorMap[role.color])}
                    >
                      {role.name}
                    </Badge>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PERM_CATEGORIES.map((cat) => (
                <React.Fragment key={cat.label}>
                  <tr className="bg-secondary/20">
                    <td
                      colSpan={roles.length + 1}
                      className="px-4 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider"
                    >
                      {cat.label}
                    </td>
                  </tr>
                  {cat.perms.map((perm) => (
                    <tr
                      key={perm.key}
                      className="border-b border-border/40 hover:bg-secondary/10"
                      data-ocid={`admin.perm_row.${perm.key}`}
                    >
                      <td className="px-4 py-2.5">
                        <p className="text-sm font-medium text-foreground">
                          {perm.label}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {perm.desc}
                        </p>
                      </td>
                      {roles.map((role) => (
                        <td key={role.id} className="px-4 py-2.5 text-center">
                          <InteractiveCheck
                            checked={!!matrix[role.id]?.[perm.key]}
                            onChange={() => togglePerm(role.id, perm.key)}
                            disabled={role.id === "r1"}
                            ocid={`admin.perm_check.${role.id}.${perm.key}`}
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Admin users table */}
      <div
        className="bg-card border border-border rounded-lg overflow-hidden"
        data-ocid="admin.users_table"
      >
        <div className="px-4 py-3 border-b border-border flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              Admin Users
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              {ADMIN_USERS.length} accounts with admin access
            </p>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setShowInvite(true)}
            data-ocid="admin.invite_user_table_button"
          >
            <UserPlus className="h-3.5 w-3.5 mr-1.5" /> Invite
          </Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-secondary/30">
                {["User", "Role", "Last Active", "Status", "Actions"].map(
                  (h) => (
                    <th
                      key={h}
                      className="px-4 py-2.5 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide"
                    >
                      {h}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {ADMIN_USERS.map((user, i) => (
                <motion.tr
                  key={user.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.04 }}
                  className="border-b border-border/50 hover:bg-secondary/20"
                  data-ocid={`admin.user.item.${i + 1}`}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center flex-shrink-0">
                        <span className="text-xs font-semibold text-primary">
                          {getInitials(user.name)}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          {user.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {user.email}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      variant="outline"
                      className={cn("text-xs", getRoleColor(user.roleId))}
                    >
                      {getRoleName(user.roleId)}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {user.lastActive}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium",
                        user.status === "Active"
                          ? "bg-primary/10 text-primary"
                          : "bg-secondary text-muted-foreground",
                      )}
                    >
                      <span
                        className={cn(
                          "h-1.5 w-1.5 rounded-full",
                          user.status === "Active"
                            ? "bg-primary"
                            : "bg-muted-foreground",
                        )}
                      />
                      {user.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs"
                        onClick={() => toast.info("Edit role coming soon")}
                        data-ocid={`admin.edit_user_button.${i + 1}`}
                      >
                        Edit Role
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs text-destructive hover:text-destructive"
                        onClick={() =>
                          toast.success(
                            `Access revoked for ${user.name} (mock)`,
                          )
                        }
                        data-ocid={`admin.revoke_user_button.${i + 1}`}
                      >
                        Revoke
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => toast.info("More options")}
                        data-ocid={`admin.user_more_button.${i + 1}`}
                      >
                        <MoreHorizontal className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {showAddRole && (
          <AddRoleModal
            open={showAddRole}
            onClose={() => setShowAddRole(false)}
          />
        )}
        {showInvite && (
          <InviteUserModal
            open={showInvite}
            onClose={() => setShowInvite(false)}
          />
        )}
      </AnimatePresence>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={`Delete role "${deleteTarget?.name}"?`}
        description="All users with this role will lose their access. This action cannot be undone."
        confirmLabel="Delete Role"
        variant="destructive"
        icon={Trash2}
        onConfirm={() => {
          toast.success(`Role "${deleteTarget?.name}" deleted (mock)`);
          setDeleteTarget(null);
        }}
        data-ocid="admin.delete_role_dialog"
      />
    </div>
  );
}
