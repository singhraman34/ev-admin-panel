import { KPICard } from "@/components/shared/KPICard";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  mockAlerts,
  mockChartData,
  mockStations,
  mockTransactions,
} from "@/data/mock-data";
import { cn } from "@/lib/utils";
import { useNavigate } from "@tanstack/react-router";
import {
  Activity,
  AlertTriangle,
  ChevronRight,
  CreditCard,
  Eye,
  Info,
  RotateCcw,
  TrendingUp,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const CHART_GREEN = "oklch(0.7 0.22 180)";
const CHART_BLUE = "oklch(0.65 0.18 230)";
const _CHART_YELLOW = "oklch(0.75 0.15 85)";
const CHART_RED = "oklch(0.55 0.22 25)";
const CHART_MUTED = "oklch(0.28 0 0)";

const timeOptions = ["24H", "7D", "30D"] as const;
type TimeOpt = (typeof timeOptions)[number];

function formatCurrency(v: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(v);
}

function timeAgo(ts: string) {
  const diff = Math.floor((Date.now() - new Date(ts).getTime()) / 60000);
  if (diff < 1) return "just now";
  if (diff < 60) return `${diff}m ago`;
  const h = Math.floor(diff / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

const TOOLTIP_STYLE = {
  backgroundColor: "oklch(0.22 0 0)",
  border: "1px solid oklch(0.28 0 0)",
  borderRadius: 6,
  fontSize: 12,
};
const TOOLTIP_LABEL_STYLE = { color: "oklch(0.93 0 0)" };

export function DashboardPage() {
  const navigate = useNavigate();
  const [timeRange, setTimeRange] = useState<TimeOpt>("7D");

  const chartData =
    timeRange === "24H"
      ? mockChartData.daily
      : timeRange === "7D"
        ? mockChartData.weekly
        : mockChartData.monthly;

  const xKey =
    timeRange === "24H" ? "time" : timeRange === "7D" ? "day" : "date";

  const totalRevenue = mockStations.reduce((s, st) => s + st.totalRevenue, 0);
  const totalEnergy = mockStations.reduce((s, st) => s + st.totalEnergy, 0);
  const onlineCount = mockStations.filter((s) => s.status === "Online").length;
  const offlineCount = mockStations.filter(
    (s) => s.status === "Offline",
  ).length;
  const faultCount = mockStations.filter((s) => s.status === "Fault").length;
  const activeSessions = mockStations
    .flatMap((s) => s.connectors)
    .filter((c) => c.status === "Charging").length;
  const unreadAlerts = mockAlerts.filter(
    (a) => !a.isRead && (a.type === "fault" || a.type === "warning"),
  ).length;

  const statusDonut = [
    { name: "Online", value: onlineCount, color: CHART_GREEN },
    { name: "Offline", value: offlineCount, color: CHART_MUTED },
    { name: "Fault", value: faultCount, color: CHART_RED },
  ];

  const activityFeed = [
    ...mockTransactions.slice(0, 6).map((tx) => ({
      id: tx.id,
      type: "tx" as const,
      title: tx.userName,
      subtitle: `${tx.stationName} · ${tx.energy > 0 ? `${tx.energy.toFixed(1)} kWh` : "Failed"}`,
      amount: tx.amount > 0 ? `$${tx.amount.toFixed(2)}` : null,
      ts: tx.startTime,
      status: tx.status,
    })),
    ...mockAlerts.slice(0, 4).map((al) => ({
      id: al.id,
      type: "alert" as const,
      title: al.stationName,
      subtitle: al.message,
      amount: null,
      ts: al.timestamp,
      status: al.type,
    })),
  ]
    .sort((a, b) => new Date(b.ts).getTime() - new Date(a.ts).getTime())
    .slice(0, 10);

  return (
    <div className="space-y-5" data-ocid="dashboard.page">
      <PageHeader
        title="Dashboard"
        description="EV charging network overview — May 2026"
        actions={[
          {
            label: "View Reports",
            icon: TrendingUp,
            onClick: () => navigate({ to: "/reports" }),
            variant: "outline",
            "data-ocid": "dashboard.view_reports_button",
          },
        ]}
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          label="Total Stations"
          value={mockStations.length}
          icon={Zap}
          trend={5}
          trendLabel="vs last month"
          index={0}
          data-ocid="dashboard.kpi.stations"
        />
        <KPICard
          label="Active Sessions"
          value={activeSessions}
          icon={Activity}
          trend={12}
          trendLabel="vs yesterday"
          index={1}
          data-ocid="dashboard.kpi.sessions"
        />
        <KPICard
          label="Total Revenue"
          value={formatCurrency(totalRevenue)}
          icon={CreditCard}
          trend={8}
          trendLabel="vs last month"
          index={2}
          data-ocid="dashboard.kpi.revenue"
        />
        <KPICard
          label="Energy Delivered"
          value={`${(totalEnergy / 1000).toFixed(1)} MWh`}
          icon={TrendingUp}
          trend={15}
          trendLabel="vs last month"
          index={3}
          data-ocid="dashboard.kpi.energy"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Revenue + Energy Area Chart */}
        <div className="xl:col-span-2 bg-card border border-border rounded-lg p-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-foreground">
                Revenue &amp; Energy
              </h2>
              <p className="text-xs text-muted-foreground">
                Charging revenue vs energy delivered
              </p>
            </div>
            <div
              className="flex items-center gap-0.5 bg-secondary rounded-md p-0.5"
              data-ocid="dashboard.time_range_tabs"
            >
              {timeOptions.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setTimeRange(opt)}
                  className={cn(
                    "px-3 py-1 rounded text-xs font-medium transition-smooth",
                    timeRange === opt
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                  data-ocid={`dashboard.time_range.${opt.toLowerCase()}_tab`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-4 mb-3">
            <div className="flex items-center gap-1.5">
              <div
                className="w-3 h-0.5 rounded"
                style={{ backgroundColor: CHART_GREEN }}
              />
              <span className="text-[11px] text-muted-foreground">
                Revenue ($)
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <div
                className="w-3 h-0.5 rounded"
                style={{ backgroundColor: CHART_BLUE }}
              />
              <span className="text-[11px] text-muted-foreground">
                Energy (kWh)
              </span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart
              data={chartData}
              margin={{ top: 4, right: 4, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="gradRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor={CHART_GREEN}
                    stopOpacity={0.25}
                  />
                  <stop offset="95%" stopColor={CHART_GREEN} stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gradEnergy" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={CHART_BLUE} stopOpacity={0.2} />
                  <stop offset="95%" stopColor={CHART_BLUE} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.24 0 0)" />
              <XAxis
                dataKey={xKey}
                tick={{ fontSize: 10, fill: "oklch(0.5 0 0)" }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{ fontSize: 10, fill: "oklch(0.5 0 0)" }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                contentStyle={TOOLTIP_STYLE}
                labelStyle={TOOLTIP_LABEL_STYLE}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                name="Revenue ($)"
                stroke={CHART_GREEN}
                strokeWidth={2}
                fill="url(#gradRevenue)"
                dot={false}
              />
              <Area
                type="monotone"
                dataKey="energy"
                name="Energy (kWh)"
                stroke={CHART_BLUE}
                strokeWidth={2}
                fill="url(#gradEnergy)"
                dot={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Station Status Donut */}
        <div className="bg-card border border-border rounded-lg p-4 flex flex-col">
          <h2 className="text-sm font-semibold text-foreground mb-0.5">
            Station Status
          </h2>
          <p className="text-xs text-muted-foreground mb-3">
            Network health overview
          </p>
          <div className="flex-1 flex items-center justify-center">
            <div className="relative w-40 h-40">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusDonut}
                    cx="50%"
                    cy="50%"
                    innerRadius={46}
                    outerRadius={64}
                    paddingAngle={3}
                    dataKey="value"
                    strokeWidth={0}
                  >
                    {statusDonut.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={TOOLTIP_STYLE}
                    labelStyle={TOOLTIP_LABEL_STYLE}
                    itemStyle={{ color: "oklch(0.93 0 0)" }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-xl font-display font-bold text-foreground">
                  {mockStations.length}
                </span>
                <span className="text-[10px] text-muted-foreground">
                  stations
                </span>
              </div>
            </div>
          </div>
          <div className="space-y-1.5 mt-2">
            {statusDonut.map((d) => (
              <div
                key={d.name}
                className="flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-2">
                  <div
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ backgroundColor: d.color }}
                  />
                  <span className="text-muted-foreground">{d.name}</span>
                </div>
                <span className="font-mono font-semibold text-foreground">
                  {d.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Sessions by Station Bar + Activity Feed */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Sessions Bar Chart */}
        <div className="xl:col-span-2 bg-card border border-border rounded-lg p-4">
          <h2 className="text-sm font-semibold text-foreground mb-0.5">
            Sessions by Station
          </h2>
          <p className="text-xs text-muted-foreground mb-4">
            Top stations by utilization (%)
          </p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart
              data={mockChartData.stationUtilization.slice(0, 7)}
              layout="vertical"
              margin={{ top: 0, right: 28, left: 4, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="oklch(0.24 0 0)"
                horizontal={false}
              />
              <XAxis
                type="number"
                domain={[0, 100]}
                tick={{ fontSize: 9, fill: "oklch(0.5 0 0)" }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v: number) => `${v}%`}
              />
              <YAxis
                type="category"
                dataKey="name"
                tick={{ fontSize: 9, fill: "oklch(0.5 0 0)" }}
                tickLine={false}
                axisLine={false}
                width={78}
              />
              <Tooltip
                contentStyle={TOOLTIP_STYLE}
                labelStyle={TOOLTIP_LABEL_STYLE}
                formatter={(v: number) => [`${v}%`, "Utilization"]}
              />
              <Bar
                dataKey="utilization"
                fill={CHART_BLUE}
                radius={[0, 3, 3, 0]}
              >
                {mockChartData.stationUtilization
                  .slice(0, 7)
                  .map((entry, i) => (
                    <Cell
                      key={entry.name}
                      fill={
                        entry.utilization >= 80
                          ? CHART_GREEN
                          : entry.utilization <= 20
                            ? CHART_RED
                            : CHART_BLUE
                      }
                      opacity={1 - i * 0.05}
                    />
                  ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Live Activity Feed */}
        <div className="bg-card border border-border rounded-lg overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-foreground">
                Live Activity
              </h2>
              <div className="h-1.5 w-1.5 rounded-full bg-primary transition-pulse-accent" />
            </div>
            <div className="flex items-center gap-2">
              {unreadAlerts > 0 && (
                <Badge variant="destructive" className="text-[10px] h-4 px-1">
                  {unreadAlerts}
                </Badge>
              )}
              <Button
                variant="ghost"
                size="sm"
                className="text-xs h-6"
                onClick={() => navigate({ to: "/alerts" })}
                data-ocid="dashboard.view_all_alerts_button"
              >
                All <ChevronRight className="h-3 w-3 ml-0.5" />
              </Button>
            </div>
          </div>
          <div className="overflow-y-auto max-h-[260px] divide-y divide-border/40">
            {activityFeed.map((item, i) => {
              const isAlert = item.type === "alert";
              const isFault = item.status === "fault";
              const isWarning = item.status === "warning";
              const isFailed = item.status === "Failed";
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04, duration: 0.3 }}
                  className="px-4 py-2.5 flex gap-3 hover:bg-secondary/30 transition-colors cursor-pointer"
                  data-ocid={`dashboard.activity.item.${i + 1}`}
                >
                  <div
                    className={cn(
                      "mt-1.5 h-1.5 w-1.5 rounded-full flex-shrink-0",
                      isFault
                        ? "bg-destructive"
                        : isWarning
                          ? "bg-chart-4"
                          : isFailed
                            ? "bg-destructive"
                            : isAlert
                              ? "bg-primary"
                              : "bg-chart-2",
                    )}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <p className="text-xs font-medium text-foreground truncate">
                        {item.title}
                      </p>
                      {item.amount && (
                        <span className="text-xs font-mono font-semibold text-primary flex-shrink-0">
                          {item.amount}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-muted-foreground line-clamp-1 mt-0.5">
                      {item.subtitle}
                    </p>
                    <p className="text-[10px] text-muted-foreground/60 mt-0.5">
                      {timeAgo(item.ts)}
                    </p>
                  </div>
                  {isAlert && (
                    <div
                      className={cn(
                        "flex-shrink-0 mt-0.5",
                        isFault
                          ? "text-destructive"
                          : isWarning
                            ? "text-chart-4"
                            : "text-muted-foreground",
                      )}
                    >
                      {isFault || isWarning ? (
                        <AlertTriangle className="h-3 w-3" />
                      ) : (
                        <Info className="h-3 w-3" />
                      )}
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom: Stations table + Recent Transactions */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Stations quick table */}
        <div className="xl:col-span-2 bg-card border border-border rounded-lg overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <div>
              <h2 className="text-sm font-semibold text-foreground">
                Charging Stations
              </h2>
              <p className="text-xs text-muted-foreground">
                {onlineCount}/{mockStations.length} online
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="text-xs"
              onClick={() => navigate({ to: "/stations" })}
              data-ocid="dashboard.view_all_stations_button"
            >
              View all <ChevronRight className="h-3 w-3 ml-1" />
            </Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-secondary/30">
                  {["Station", "Status", "Active", "Revenue", ""].map((h) => (
                    <th
                      key={h}
                      className={cn(
                        "px-4 py-2 text-xs font-medium text-muted-foreground",
                        h === "Revenue"
                          ? "text-right"
                          : h === ""
                            ? "text-right"
                            : "text-left",
                      )}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {mockStations.slice(0, 7).map((s, i) => {
                  const charging = s.connectors.filter(
                    (c) => c.status === "Charging",
                  ).length;
                  return (
                    <motion.tr
                      key={s.id}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.04 }}
                      className="border-b border-border/40 hover:bg-secondary/20 transition-colors"
                      data-ocid={`dashboard.station.item.${i + 1}`}
                    >
                      <td className="px-4 py-2.5">
                        <div>
                          <p className="font-medium text-foreground text-xs">
                            {s.name}
                          </p>
                          <p className="text-muted-foreground text-[11px]">
                            {s.location}
                          </p>
                        </div>
                      </td>
                      <td className="px-4 py-2.5">
                        <StatusBadge status={s.status} showDot />
                      </td>
                      <td className="px-4 py-2.5 text-xs text-muted-foreground">
                        {charging}/{s.connectors.length}
                      </td>
                      <td className="px-4 py-2.5 text-right text-xs font-mono text-foreground">
                        {formatCurrency(s.totalRevenue)}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() =>
                              navigate({
                                to: "/stations/$id/connectors",
                                params: { id: s.id },
                              })
                            }
                            data-ocid={`dashboard.station.view_button.${i + 1}`}
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => navigate({ to: "/remote-control" })}
                            data-ocid={`dashboard.station.restart_button.${i + 1}`}
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="bg-card border border-border rounded-lg overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <h2 className="text-sm font-semibold text-foreground">
              Transactions
            </h2>
            <Button
              variant="ghost"
              size="sm"
              className="text-xs h-6"
              onClick={() => navigate({ to: "/transactions" })}
              data-ocid="dashboard.view_all_transactions_button"
            >
              All <ChevronRight className="h-3 w-3 ml-0.5" />
            </Button>
          </div>
          <div className="divide-y divide-border/40">
            {mockTransactions.slice(0, 6).map((tx, i) => (
              <motion.div
                key={tx.id}
                initial={{ opacity: 0, x: -4 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="px-4 py-2.5 hover:bg-secondary/20 transition-colors cursor-pointer"
                data-ocid={`dashboard.transaction.item.${i + 1}`}
              >
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-xs font-medium text-foreground truncate">
                    {tx.userName}
                  </span>
                  <span
                    className={cn(
                      "text-xs font-mono font-semibold",
                      tx.amount > 0 ? "text-primary" : "text-destructive",
                    )}
                  >
                    {tx.amount > 0 ? `$${tx.amount.toFixed(2)}` : "—"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-muted-foreground truncate">
                    {tx.stationName}
                  </span>
                  <StatusBadge status={tx.status} />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
