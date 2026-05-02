import { type Column, DataTable } from "@/components/shared/DataTable";
import { KPICard } from "@/components/shared/KPICard";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import {
  type Transaction,
  mockTransactions,
  mockUsers,
} from "@/data/mock-data";
import { cn } from "@/lib/utils";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Activity,
  ArrowLeft,
  Calendar,
  Car,
  CreditCard,
  Mail,
  Phone,
} from "lucide-react";

function formatDateTime(d: string) {
  return new Date(d).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function UserDetailPage() {
  const navigate = useNavigate();
  const { location } = useRouterState();
  const id = location.pathname.split("/").pop();
  const user = mockUsers.find((u) => u.id === id) ?? mockUsers[0];
  const userTx = mockTransactions.filter((tx) => tx.userId === user.id);

  const txColumns: Column<Transaction>[] = [
    {
      key: "invoiceNumber",
      label: "Invoice",
      render: (v) => (
        <span className="font-mono text-xs text-muted-foreground">
          {String(v)}
        </span>
      ),
    },
    {
      key: "stationName",
      label: "Station",
      render: (v) => <span className="text-xs">{String(v)}</span>,
    },
    {
      key: "startTime",
      label: "Date",
      sortable: true,
      render: (v) => (
        <span className="text-xs">{formatDateTime(String(v))}</span>
      ),
    },
    {
      key: "energy",
      label: "Energy",
      sortable: true,
      render: (v) => (
        <span className="font-mono text-xs">{Number(v).toFixed(1)} kWh</span>
      ),
      className: "text-right",
      headerClassName: "text-right",
    },
    {
      key: "amount",
      label: "Amount",
      sortable: true,
      render: (v) => (
        <span className="font-mono text-xs font-medium">
          ${Number(v).toFixed(2)}
        </span>
      ),
      className: "text-right",
      headerClassName: "text-right",
    },
    {
      key: "status",
      label: "Status",
      render: (v) => <StatusBadge status={v as Transaction["status"]} />,
    },
  ];

  return (
    <div className="space-y-6" data-ocid="user_detail.page">
      <PageHeader
        title={user.name}
        description={`Customer since ${new Date(user.registeredAt).toLocaleDateString("en-US", { month: "long", year: "numeric" })}`}
        actions={[
          {
            label: "Back",
            icon: ArrowLeft,
            onClick: () => navigate({ to: "/users" }),
            variant: "outline",
            "data-ocid": "user_detail.back_button",
          },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Profile card */}
        <div className="bg-card border border-border rounded-lg p-6 space-y-5">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-full bg-primary/15 border-2 border-primary/30 flex items-center justify-center">
              <span className="text-xl font-display font-bold text-primary">
                {user.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .slice(0, 2)}
              </span>
            </div>
            <div>
              <h2 className="text-base font-semibold text-foreground">
                {user.name}
              </h2>
              <StatusBadge status={user.status} showDot className="mt-1" />
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-3 text-sm">
              <Mail className="h-4 w-4 text-muted-foreground flex-shrink-0" />
              <span className="text-foreground truncate">{user.email}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Phone className="h-4 w-4 text-muted-foreground flex-shrink-0" />
              <span className="text-foreground">{user.phone}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Car className="h-4 w-4 text-muted-foreground flex-shrink-0" />
              <span className="text-foreground">{user.vehicle}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Calendar className="h-4 w-4 text-muted-foreground flex-shrink-0" />
              <span className="text-foreground">
                Joined{" "}
                {new Date(user.registeredAt).toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="lg:col-span-2 grid grid-cols-2 gap-4">
          <KPICard
            label="Total Sessions"
            value={user.totalSessions}
            icon={Activity}
            index={0}
          />
          <KPICard
            label="Total Spent"
            value={`$${user.totalSpent.toLocaleString()}`}
            icon={CreditCard}
            index={1}
          />
          <div className="col-span-2 bg-card border border-border rounded-lg p-4">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
              Last Active
            </h3>
            <p className="text-sm text-foreground">
              {new Date(user.lastSeen).toLocaleString("en-US", {
                dateStyle: "full",
                timeStyle: "short",
              })}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-card border border-border rounded-lg p-4">
        <h2 className="text-sm font-semibold text-foreground mb-4">
          Charging History ({userTx.length} sessions)
        </h2>
        <DataTable
          data={userTx}
          columns={txColumns}
          pageSize={8}
          emptyMessage="No transactions found"
          data-ocid="user_detail.transactions_table"
        />
      </div>
    </div>
  );
}
