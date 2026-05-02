import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { KPICard } from "@/components/shared/KPICard";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  type Transaction,
  type TransactionStatus,
  mockTransactions,
} from "@/data/mock-data";
import { cn } from "@/lib/utils";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  ReceiptText,
  RefreshCcw,
  Search,
  TrendingUp,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

const STATUS_TABS: (TransactionStatus | "All")[] = [
  "All",
  "Completed",
  "In Progress",
  "Failed",
  "Refunded",
];

const PAGE_SIZE = 15;

type SortKey = keyof Transaction;
type SortDir = "asc" | "desc";

function formatDateTime(d: string) {
  return new Date(d).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDuration(start: string, end: string) {
  const ms = new Date(end).getTime() - new Date(start).getTime();
  if (ms <= 0) return "—";
  const mins = Math.floor(ms / 60000);
  const hrs = Math.floor(mins / 60);
  return hrs > 0 ? `${hrs}h ${mins % 60}m` : `${mins}m`;
}

const userInitials = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

function TransactionDetailPanel({
  tx,
  onClose,
}: {
  tx: Transaction | null;
  onClose: () => void;
}) {
  const [showRefundDialog, setShowRefundDialog] = useState(false);

  if (!tx) return null;

  const energyCost = tx.energy * 0.4;
  const serviceFee = tx.amount * 0.05;
  const tax = tx.amount * 0.08;

  return (
    <>
      <Sheet open={!!tx} onOpenChange={(o) => !o && onClose()}>
        <SheetContent
          className="w-full sm:w-[480px] bg-card border-border p-0 overflow-hidden"
          data-ocid="transactions.detail_panel"
        >
          <SheetHeader className="px-6 py-4 border-b border-border">
            <SheetTitle className="flex items-center gap-2 text-foreground">
              <ReceiptText className="h-4 w-4 text-primary" />
              {tx.invoiceNumber}
            </SheetTitle>
          </SheetHeader>
          <ScrollArea className="h-[calc(100vh-64px)]">
            <div className="p-6 space-y-6">
              {/* User + station */}
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
                  <span className="text-xs font-bold text-primary">
                    {userInitials(tx.userName)}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {tx.userName}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {tx.stationName} · {tx.connectorId}
                  </p>
                </div>
                <div className="ml-auto">
                  <StatusBadge status={tx.status} showDot />
                </div>
              </div>

              {/* Session info */}
              <div className="bg-secondary/40 rounded-lg p-4 space-y-3">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Session Info
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: "Start", value: formatDateTime(tx.startTime) },
                    {
                      label: "End",
                      value:
                        tx.endTime !== tx.startTime
                          ? formatDateTime(tx.endTime)
                          : "In Progress",
                    },
                    {
                      label: "Duration",
                      value: formatDuration(tx.startTime, tx.endTime),
                    },
                    { label: "Energy", value: `${tx.energy.toFixed(1)} kWh` },
                    { label: "Station", value: tx.stationName },
                    { label: "Payment", value: tx.paymentMethod },
                  ].map((item) => (
                    <div key={item.label}>
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
                        {item.label}
                      </p>
                      <p className="text-sm text-foreground font-medium mt-0.5">
                        {item.value}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Energy bar visual */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">
                    Energy delivered
                  </span>
                  <span className="text-primary font-semibold">
                    {tx.energy.toFixed(1)} kWh
                  </span>
                </div>
                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-primary rounded-full"
                    initial={{ width: 0 }}
                    animate={{
                      width: `${Math.min((tx.energy / 120) * 100, 100)}%`,
                    }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                  />
                </div>
                <div className="flex justify-between text-[10px] text-muted-foreground">
                  <span>0 kWh</span>
                  <span>120 kWh max</span>
                </div>
              </div>

              <Separator className="bg-border" />

              {/* Billing breakdown */}
              <div className="space-y-3">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Billing Breakdown
                </p>
                <div className="space-y-2">
                  {[
                    {
                      label: "Energy cost",
                      value: energyCost,
                      note: `${tx.energy.toFixed(1)} kWh × $0.40`,
                    },
                    { label: "Service fee", value: serviceFee, note: "5%" },
                    { label: "Tax", value: tax, note: "8%" },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between text-sm"
                    >
                      <span className="text-muted-foreground">
                        {item.label}
                        <span className="text-xs ml-1 opacity-60">
                          ({item.note})
                        </span>
                      </span>
                      <span className="font-mono text-foreground">
                        ${item.value.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
                <Separator className="bg-border" />
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-foreground">
                    Total Charged
                  </span>
                  <span className="text-lg font-bold font-mono text-primary">
                    ${tx.amount.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-2">
                <Button
                  className="flex-1"
                  onClick={() =>
                    toast.success(`Invoice ${tx.invoiceNumber} downloaded`)
                  }
                  data-ocid="transactions.download_invoice_button"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download Invoice
                </Button>
                {tx.status === "Completed" && (
                  <Button
                    variant="outline"
                    className="flex-1 border-destructive/40 text-destructive hover:bg-destructive/10"
                    onClick={() => setShowRefundDialog(true)}
                    data-ocid="transactions.refund_button"
                  >
                    <RefreshCcw className="h-4 w-4 mr-2" />
                    Refund
                  </Button>
                )}
              </div>
            </div>
          </ScrollArea>
        </SheetContent>
      </Sheet>

      <ConfirmDialog
        open={showRefundDialog}
        onOpenChange={setShowRefundDialog}
        title={`Refund ${tx.invoiceNumber}?`}
        description={`This will refund $${tx.amount.toFixed(2)} to the customer's original payment method. This action cannot be undone.`}
        confirmLabel="Issue Refund"
        variant="destructive"
        icon={RefreshCcw}
        onConfirm={() => {
          toast.success(`Refund of $${tx.amount.toFixed(2)} issued (mock)`);
          setShowRefundDialog(false);
          onClose();
        }}
        data-ocid="transactions.refund_dialog"
      />
    </>
  );
}

export function TransactionsPage() {
  const [statusFilter, setStatusFilter] = useState<TransactionStatus | "All">(
    "All",
  );
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState<SortKey>("startTime");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDir("asc");
    }
    setPage(1);
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return mockTransactions
      .filter((tx) => statusFilter === "All" || tx.status === statusFilter)
      .filter(
        (tx) =>
          !q ||
          tx.invoiceNumber.toLowerCase().includes(q) ||
          tx.userName.toLowerCase().includes(q) ||
          tx.stationName.toLowerCase().includes(q),
      )
      .sort((a, b) => {
        const av = a[sortKey];
        const bv = b[sortKey];
        const cmp =
          typeof av === "number" && typeof bv === "number"
            ? av - bv
            : String(av).localeCompare(String(bv));
        return sortDir === "asc" ? cmp : -cmp;
      });
  }, [statusFilter, search, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const totalRevenue = mockTransactions
    .filter((t) => t.status === "Completed")
    .reduce((s, t) => s + t.amount, 0);
  const avgSession =
    mockTransactions.filter((t) => t.status === "Completed").length > 0
      ? totalRevenue /
        mockTransactions.filter((t) => t.status === "Completed").length
      : 0;
  const totalEnergy = mockTransactions.reduce((s, t) => s + t.energy, 0);
  const refundTotal = mockTransactions
    .filter((t) => t.status === "Refunded")
    .reduce((s, t) => s + t.amount, 0);

  const SortIcon = ({ col }: { col: SortKey }) => {
    if (sortKey !== col) return <ArrowUpDown className="h-3 w-3 opacity-40" />;
    return sortDir === "asc" ? (
      <ArrowUp className="h-3 w-3 text-primary" />
    ) : (
      <ArrowDown className="h-3 w-3 text-primary" />
    );
  };

  return (
    <div className="space-y-6" data-ocid="transactions.page">
      <PageHeader
        title="Transactions & Billing"
        description={`${mockTransactions.length} total transactions · $${totalRevenue.toFixed(2)} revenue`}
        actions={[
          {
            label: "Export CSV",
            icon: Download,
            onClick: () => toast.success("Export started (mock)"),
            variant: "outline",
            "data-ocid": "transactions.export_button",
          },
          {
            label: "Generate Invoice",
            icon: FileText,
            onClick: () => toast.success("Invoice batch generated (mock)"),
            "data-ocid": "transactions.generate_invoice_button",
          },
        ]}
      />

      {/* KPI Summary Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          label="Total Revenue"
          value={`$${totalRevenue.toFixed(0)}`}
          icon={TrendingUp}
          trend={8}
          index={0}
        />
        <KPICard
          label="Avg Session Value"
          value={`$${avgSession.toFixed(2)}`}
          icon={ReceiptText}
          trend={3}
          index={1}
        />
        <KPICard
          label="Total Energy Billed"
          value={`${totalEnergy.toFixed(0)} kWh`}
          icon={Zap}
          index={2}
        />
        <KPICard
          label="Refunds Issued"
          value={`$${refundTotal.toFixed(2)}`}
          icon={RefreshCcw}
          trend={-2}
          index={3}
        />
      </div>

      {/* Filter bar */}
      <div className="bg-card border border-border rounded-lg">
        <div className="flex items-center gap-3 p-4 border-b border-border flex-wrap">
          {/* Status tabs */}
          <div
            className="flex items-center gap-1"
            data-ocid="transactions.status_filter"
          >
            {STATUS_TABS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setStatusFilter(s);
                  setPage(1);
                }}
                className={cn(
                  "px-3 py-1.5 rounded text-xs font-medium transition-colors",
                  statusFilter === s
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary",
                )}
                data-ocid={`transactions.filter.${s.toLowerCase().replace(/\s+/g, "_")}_tab`}
              >
                {s}
                <span
                  className={cn(
                    "ml-1.5 text-[10px] tabular-nums",
                    statusFilter === s ? "opacity-80" : "opacity-50",
                  )}
                >
                  {s === "All"
                    ? mockTransactions.length
                    : mockTransactions.filter((t) => t.status === s).length}
                </span>
              </button>
            ))}
          </div>
          <div className="flex-1" />
          {/* Search */}
          <div className="relative w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              placeholder="Search invoice, user, station..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-9 h-8 text-xs bg-secondary/40 border-border"
              data-ocid="transactions.search_input"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                {[
                  {
                    key: "invoiceNumber" as SortKey,
                    label: "Invoice #",
                    cls: "",
                  },
                  { key: "userName" as SortKey, label: "Customer", cls: "" },
                  { key: "stationName" as SortKey, label: "Station", cls: "" },
                  {
                    key: "connectorId" as SortKey,
                    label: "Connector",
                    cls: "",
                  },
                  { key: "startTime" as SortKey, label: "Start Time", cls: "" },
                  { key: "endTime" as SortKey, label: "Duration", cls: "" },
                  {
                    key: "energy" as SortKey,
                    label: "Energy",
                    cls: "text-right",
                  },
                  {
                    key: "amount" as SortKey,
                    label: "Amount",
                    cls: "text-right",
                  },
                  { key: "status" as SortKey, label: "Status", cls: "" },
                ].map(({ key, label, cls }) => (
                  <th
                    key={key}
                    className={cn(
                      "px-4 py-2.5 text-left text-[11px] font-semibold text-muted-foreground uppercase tracking-wider whitespace-nowrap cursor-pointer hover:text-foreground transition-colors select-none",
                      cls,
                    )}
                    onClick={() => handleSort(key)}
                    onKeyDown={(e) => e.key === "Enter" && handleSort(key)}
                  >
                    <span className="inline-flex items-center gap-1">
                      {label}
                      <SortIcon col={key} />
                    </span>
                  </th>
                ))}
                <th className="px-4 py-2.5 w-10" />
              </tr>
            </thead>
            <tbody>
              <AnimatePresence mode="popLayout">
                {paginated.length === 0 ? (
                  <tr>
                    <td
                      colSpan={10}
                      className="px-4 py-12 text-center text-sm text-muted-foreground"
                      data-ocid="transactions.table.empty_state"
                    >
                      No transactions match your filters.
                    </td>
                  </tr>
                ) : (
                  paginated.map((tx, i) => (
                    <motion.tr
                      key={tx.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ delay: i * 0.02 }}
                      onClick={() => setSelectedTx(tx)}
                      className="border-b border-border/50 hover:bg-secondary/30 cursor-pointer transition-colors"
                      data-ocid={`transactions.item.${i + 1}`}
                    >
                      <td className="px-4 py-3">
                        <span className="font-mono text-xs text-muted-foreground">
                          {tx.invoiceNumber}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="h-6 w-6 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
                            <span className="text-[9px] font-bold text-primary">
                              {userInitials(tx.userName)}
                            </span>
                          </div>
                          <span className="font-medium text-foreground text-xs">
                            {tx.userName}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs text-foreground">
                          {tx.stationName}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant="outline"
                          className="text-[10px] px-1.5 py-0 font-mono"
                        >
                          {tx.connectorId}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs text-muted-foreground">
                          {formatDateTime(tx.startTime)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs text-muted-foreground">
                          {formatDuration(tx.startTime, tx.endTime)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className="font-mono text-xs text-foreground">
                          {tx.energy.toFixed(1)} kWh
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className="font-mono text-sm font-bold text-foreground">
                          ${tx.amount.toFixed(2)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={tx.status} showDot />
                      </td>
                      <td className="px-4 py-3">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={(e) => {
                            e.stopPropagation();
                            toast.success(`${tx.invoiceNumber} downloaded`);
                          }}
                          aria-label="Download invoice"
                          data-ocid={`transactions.download_invoice_button.${i + 1}`}
                        >
                          <Download className="h-3.5 w-3.5" />
                        </Button>
                      </td>
                    </motion.tr>
                  ))
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-border">
          <span className="text-xs text-muted-foreground">
            Showing {Math.min((page - 1) * PAGE_SIZE + 1, filtered.length)}–
            {Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}
          </span>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              data-ocid="transactions.pagination_prev"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter(
                (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1,
              )
              .reduce<(number | string)[]>((acc, p, idx, arr) => {
                if (
                  idx > 0 &&
                  typeof arr[idx - 1] === "number" &&
                  p - (arr[idx - 1] as number) > 1
                )
                  acc.push(`gap-before-${p}`);
                acc.push(p);
                return acc;
              }, [])
              .map((item) =>
                typeof item === "string" && item.startsWith("gap-before") ? (
                  <span
                    key={item}
                    className="px-1 text-muted-foreground text-xs"
                  >
                    ...
                  </span>
                ) : (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setPage(item as number)}
                    className={cn(
                      "h-7 w-7 rounded text-xs font-medium transition-colors",
                      page === item
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground hover:bg-secondary",
                    )}
                  >
                    {item}
                  </button>
                ),
              )}
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              data-ocid="transactions.pagination_next"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      <TransactionDetailPanel
        tx={selectedTx}
        onClose={() => setSelectedTx(null)}
      />
    </div>
  );
}
