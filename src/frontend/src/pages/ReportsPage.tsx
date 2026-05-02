import { KPICard } from "@/components/shared/KPICard";
import { PageHeader } from "@/components/shared/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { mockChartData, mockStations } from "@/data/mock-data";
import { cn } from "@/lib/utils";
import {
  Activity,
  BarChart2,
  Clock,
  CreditCard,
  Download,
  Leaf,
  TrendingUp,
  Zap,
} from "lucide-react";
import { useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";

const DATE_RANGES = ["Last 7 days", "Last 30 days", "Last 90 days"] as const;
type DateRange = (typeof DATE_RANGES)[number];

const TABS = ["Overview", "Sessions", "Revenue", "Energy", "Stations"] as const;
type Tab = (typeof TABS)[number];

const C1 = "oklch(0.7 0.22 180)";
const C2 = "oklch(0.65 0.18 145)";
const C3 = "oklch(0.75 0.15 85)";
const C4 = "oklch(0.6 0.18 220)";
const CGRID = "oklch(0.28 0 0)";
const CTICK = "oklch(0.55 0 0)";

const tooltipProps = {
  contentStyle: {
    backgroundColor: "oklch(0.22 0 0)",
    border: "1px solid oklch(0.28 0 0)",
    borderRadius: 6,
    fontSize: 11,
    color: "oklch(0.93 0 0)",
  },
  labelStyle: { color: "oklch(0.75 0 0)", fontWeight: 600 },
  cursor: { stroke: "oklch(0.35 0 0)", strokeWidth: 1 },
};

const axisProps = {
  tick: { fontSize: 10, fill: CTICK },
  tickLine: false as const,
  axisLine: false as const,
};

// Generate 30-day data with gross/net revenue
const revenueData30 = Array.from({ length: 30 }, (_, i) => ({
  date: `Apr ${i + 2}`,
  gross: Math.floor(1200 + i * 85 + Math.sin(i * 0.7) * 300),
  net: Math.floor(980 + i * 70 + Math.sin(i * 0.7) * 250),
}));

const sessionsByHour = Array.from({ length: 24 }, (_, h) => ({
  hour: `${h.toString().padStart(2, "0")}:00`,
  sessions:
    h < 6
      ? Math.floor(h * 3 + 5)
      : h < 12
        ? Math.floor(h * 12 + 20)
        : h < 18
          ? Math.floor(90 - (h - 15) * 8)
          : Math.floor(h * 8 - 60),
}));

const dowData = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
  (d, i) => ({
    day: d,
    sessions: [168, 182, 175, 201, 222, 265, 240][i],
    revenue: [1344, 1456, 1400, 1608, 1776, 2120, 1920][i],
  }),
);

const connectorBreakdown = [
  { name: "CCS", value: 52, color: C1 },
  { name: "Type 2", value: 31, color: C2 },
  { name: "CHAdeMO", value: 17, color: C4 },
];

const paymentMethods = [
  { name: "Visa", value: 38, color: C1 },
  { name: "Mastercard", value: 22, color: C4 },
  { name: "Apple Pay", value: 19, color: C2 },
  { name: "Google Pay", value: 14, color: C3 },
  { name: "Amex", value: 7, color: "oklch(0.65 0.18 25)" },
];

const revenueByStation = mockStations.map((s) => ({
  name: s.name.length > 14 ? `${s.name.slice(0, 13)}…` : s.name,
  revenue: s.totalRevenue,
  target: Math.floor(s.totalRevenue * 1.15),
}));

const revenueVsTarget = Array.from({ length: 12 }, (_, i) => ({
  month: [
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
  ][i],
  actual: [
    28000, 31500, 38000, 42000, 39000, 45000, 51000, 47000, 53000, 58000, 61000,
    65000,
  ][i],
  target: [
    32000, 34000, 37000, 40000, 42000, 44000, 48000, 50000, 52000, 55000, 58000,
    62000,
  ][i],
}));

const energyByStation = mockStations.map((s) => ({
  name: s.name.length > 14 ? `${s.name.slice(0, 13)}…` : s.name,
  energy: s.totalEnergy,
  co2: Number.parseFloat((s.totalEnergy * 0.4).toFixed(0)),
}));

const peakHoursData = sessionsByHour.map((h) => ({
  hour: h.hour,
  energy: Math.floor(h.sessions * 28.5),
}));

const stationPerf = mockStations.map((s, i) => ({
  ...s,
  uptime: [99.2, 98.7, 71.4, 97.8, 45.1, 68.3, 96.4, 99.1, 94.2, 98.5][i],
  faultRate: [0.8, 1.3, 28.6, 2.2, 54.9, 31.7, 3.6, 0.9, 5.8, 1.5][i],
  trend: [182, 195, 210, 185, 220, 175, 200, 190, 215, 205],
}));

function ChartCard({
  title,
  subtitle,
  children,
}: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="bg-card border border-border rounded-lg p-4">
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      {subtitle && (
        <p className="text-xs text-muted-foreground mt-0.5 mb-3">{subtitle}</p>
      )}
      {!subtitle && <div className="mb-3" />}
      {children}
    </div>
  );
}

function MiniSparkline({ data }: { data: number[] }) {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const h = 28;
  const w = 80;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((v - min) / (max - min || 1)) * h;
    return `${x},${y}`;
  });
  return (
    <svg width={w} height={h} className="opacity-70" aria-hidden="true">
      <polyline
        fill="none"
        stroke={C1}
        strokeWidth="1.5"
        points={pts.join(" ")}
      />
    </svg>
  );
}

export function ReportsPage() {
  const [dateRange, setDateRange] = useState<DateRange>("Last 30 days");
  const [activeTab, setActiveTab] = useState<Tab>("Overview");

  const totalRevenue = mockStations.reduce((s, st) => s + st.totalRevenue, 0);
  const totalEnergy = mockStations.reduce((s, st) => s + st.totalEnergy, 0);
  const totalSessions = mockStations.reduce((s, st) => s + st.totalSessions, 0);
  const avgDuration = 42;

  const top5 = [...mockStations]
    .sort((a, b) => b.totalRevenue - a.totalRevenue)
    .slice(0, 5);

  const totalCO2 = Number.parseFloat(((totalEnergy * 0.4) / 1000).toFixed(1));

  return (
    <div className="space-y-5" data-ocid="reports.page">
      <PageHeader
        title="Reports & Analytics"
        description="Network-wide performance metrics, trends, and actionable insights"
        actions={[
          {
            label: "Export",
            icon: Download,
            onClick: () => toast.success("Export started"),
            variant: "outline",
            "data-ocid": "reports.export_button",
          },
        ]}
      />

      {/* Controls row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="flex items-center gap-2"
          data-ocid="reports.date_range_selector"
        >
          {DATE_RANGES.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setDateRange(r)}
              className={cn(
                "px-3 py-1.5 rounded-md text-xs font-medium transition-colors border",
                dateRange === r
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-muted-foreground border-border hover:text-foreground hover:border-border/80",
              )}
              data-ocid={`reports.range.${r.replace(/\s+/g, "_").toLowerCase()}_button`}
            >
              {r}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            className="h-7 text-xs"
            onClick={() => toast.success("Exporting CSV…")}
            data-ocid="reports.csv_button"
          >
            <Download className="h-3 w-3 mr-1" /> CSV
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="h-7 text-xs"
            onClick={() => toast.success("Exporting PDF…")}
            data-ocid="reports.pdf_button"
          >
            <Download className="h-3 w-3 mr-1" /> PDF
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="h-7 text-xs"
            onClick={() => toast.success("Exporting Excel…")}
            data-ocid="reports.excel_button"
          >
            <Download className="h-3 w-3 mr-1" /> Excel
          </Button>
        </div>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          label="Total Sessions"
          value={totalSessions.toLocaleString()}
          icon={Activity}
          trend={12}
          index={0}
        />
        <KPICard
          label="Total Revenue"
          value={`$${(totalRevenue / 1000).toFixed(0)}K`}
          icon={CreditCard}
          trend={8}
          index={1}
        />
        <KPICard
          label="Avg Session Duration"
          value={`${avgDuration} min`}
          icon={Clock}
          trend={-3}
          index={2}
        />
        <KPICard
          label="Total Energy"
          value={`${(totalEnergy / 1000).toFixed(1)} MWh`}
          icon={Zap}
          trend={15}
          index={3}
        />
      </div>

      {/* Tab navigation */}
      <div
        className="flex items-center gap-1 border-b border-border"
        data-ocid="reports.tabs"
      >
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={cn(
              "px-4 py-2.5 text-sm font-medium transition-colors relative",
              activeTab === tab
                ? "text-foreground after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-primary"
                : "text-muted-foreground hover:text-foreground",
            )}
            data-ocid={`reports.${tab.toLowerCase()}_tab`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === "Overview" && (
        <div className="space-y-4" data-ocid="reports.overview_section">
          <ChartCard
            title="Revenue Trend"
            subtitle="Gross vs Net revenue — last 30 days"
          >
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart
                data={revenueData30}
                margin={{ top: 4, right: 4, left: -10, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="gGross" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={C1} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={C1} stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gNet" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={C4} stopOpacity={0.2} />
                    <stop offset="95%" stopColor={C4} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={CGRID} />
                <XAxis dataKey="date" {...axisProps} interval={4} />
                <YAxis
                  {...axisProps}
                  tickFormatter={(v: number) => `$${(v / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  {...tooltipProps}
                  formatter={(v: number) => [`$${v.toLocaleString()}`, ""]}
                />
                <Legend wrapperStyle={{ fontSize: 11, color: CTICK }} />
                <Area
                  type="monotone"
                  dataKey="gross"
                  name="Gross Revenue"
                  stroke={C1}
                  strokeWidth={2}
                  fill="url(#gGross)"
                  dot={false}
                />
                <Area
                  type="monotone"
                  dataKey="net"
                  name="Net Revenue"
                  stroke={C4}
                  strokeWidth={2}
                  fill="url(#gNet)"
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            <ChartCard
              title="Sessions per Day"
              subtitle="Daily session count — last 30 days"
            >
              <ResponsiveContainer width="100%" height={200}>
                <BarChart
                  data={mockChartData.monthly}
                  margin={{ top: 4, right: 4, left: -10, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={CGRID} />
                  <XAxis dataKey="date" {...axisProps} interval={5} />
                  <YAxis {...axisProps} />
                  <Tooltip {...tooltipProps} />
                  <Bar
                    dataKey="sessions"
                    fill={C2}
                    radius={[3, 3, 0, 0]}
                    name="Sessions"
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard
              title="Energy Delivered (kWh)"
              subtitle="Daily energy output — last 30 days"
            >
              <ResponsiveContainer width="100%" height={200}>
                <LineChart
                  data={mockChartData.monthly}
                  margin={{ top: 4, right: 4, left: -10, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={CGRID} />
                  <XAxis dataKey="date" {...axisProps} interval={5} />
                  <YAxis {...axisProps} />
                  <Tooltip {...tooltipProps} />
                  <Line
                    type="monotone"
                    dataKey="energy"
                    stroke={C3}
                    strokeWidth={2}
                    dot={false}
                    name="Energy (kWh)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          {/* Top 5 Stations table */}
          <div className="bg-card border border-border rounded-lg overflow-hidden">
            <div className="px-4 py-3 border-b border-border flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-foreground">
                  Top 5 Stations
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Ranked by revenue
                </p>
              </div>
              <Badge variant="outline" className="text-xs">
                {dateRange}
              </Badge>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-secondary/30">
                    {[
                      "#",
                      "Station",
                      "Sessions",
                      "Revenue",
                      "Energy",
                      "Avg Duration",
                    ].map((h) => (
                      <th
                        key={h}
                        className="px-4 py-2.5 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {top5.map((s, i) => (
                    <tr
                      key={s.id}
                      className="border-b border-border/50 hover:bg-secondary/20"
                      data-ocid={`reports.top_station.item.${i + 1}`}
                    >
                      <td className="px-4 py-3 text-xs text-muted-foreground font-mono">
                        {i + 1}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-foreground">
                          {s.name}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {s.location}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-sm">
                        {s.totalSessions.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-sm text-primary">
                        ${s.totalRevenue.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-sm">
                        {(s.totalEnergy / 1000).toFixed(1)} MWh
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-sm text-muted-foreground">
                        38–55 min
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Sessions Tab */}
      {activeTab === "Sessions" && (
        <div className="space-y-4" data-ocid="reports.sessions_section">
          <ChartCard
            title="Sessions by Hour of Day"
            subtitle="Average sessions per hour across all stations"
          >
            <ResponsiveContainer width="100%" height={220}>
              <BarChart
                data={sessionsByHour}
                margin={{ top: 4, right: 4, left: -10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={CGRID} />
                <XAxis dataKey="hour" {...axisProps} interval={3} />
                <YAxis {...axisProps} />
                <Tooltip {...tooltipProps} />
                <Bar
                  dataKey="sessions"
                  fill={C1}
                  radius={[3, 3, 0, 0]}
                  name="Sessions"
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            {/* DOW heatmap grid */}
            <div className="bg-card border border-border rounded-lg p-4">
              <h3 className="text-sm font-semibold text-foreground">
                Sessions by Day of Week
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5 mb-4">
                Average sessions per weekday
              </p>
              <div className="space-y-2">
                {dowData.map((d) => {
                  const max = Math.max(...dowData.map((x) => x.sessions));
                  const pct = (d.sessions / max) * 100;
                  return (
                    <div key={d.day} className="flex items-center gap-3">
                      <span className="text-xs text-muted-foreground w-8">
                        {d.day}
                      </span>
                      <div className="flex-1 h-6 bg-secondary/50 rounded overflow-hidden">
                        <div
                          className="h-full rounded transition-all"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: `oklch(0.7 0.22 180 / ${0.3 + pct / 200})`,
                          }}
                        />
                      </div>
                      <span className="text-xs font-mono text-foreground w-10 text-right">
                        {d.sessions}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <ChartCard
              title="Connector Type Breakdown"
              subtitle="Session share by connector standard"
            >
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={connectorBreakdown}
                    cx="50%"
                    cy="50%"
                    outerRadius={75}
                    dataKey="value"
                    nameKey="name"
                    label={({ name, value }: { name: string; value: number }) =>
                      `${name} ${value}%`
                    }
                    labelLine={{ stroke: CTICK, strokeWidth: 0.5 }}
                  >
                    {connectorBreakdown.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={entry.color}
                        opacity={0.85}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    {...tooltipProps}
                    formatter={(v: number) => [`${v}%`, "Share"]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </div>
      )}

      {/* Revenue Tab */}
      {activeTab === "Revenue" && (
        <div className="space-y-4" data-ocid="reports.revenue_section">
          <ChartCard
            title="Revenue by Station"
            subtitle="Total revenue per station — current period"
          >
            <ResponsiveContainer width="100%" height={240}>
              <BarChart
                data={revenueByStation}
                margin={{ top: 4, right: 4, left: 0, bottom: 40 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={CGRID} />
                <XAxis
                  dataKey="name"
                  {...axisProps}
                  angle={-35}
                  textAnchor="end"
                  interval={0}
                />
                <YAxis
                  {...axisProps}
                  tickFormatter={(v: number) => `$${(v / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  {...tooltipProps}
                  formatter={(v: number) => [`$${v.toLocaleString()}`, ""]}
                />
                <Legend
                  wrapperStyle={{ fontSize: 11, color: CTICK, paddingTop: 8 }}
                />
                <Bar
                  dataKey="revenue"
                  name="Revenue"
                  fill={C1}
                  radius={[3, 3, 0, 0]}
                />
                <Bar
                  dataKey="target"
                  name="Target"
                  fill={C4}
                  radius={[3, 3, 0, 0]}
                  opacity={0.5}
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            <ChartCard
              title="Payment Method Breakdown"
              subtitle="Revenue share by payment method"
            >
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={paymentMethods}
                    cx="50%"
                    cy="50%"
                    outerRadius={75}
                    innerRadius={40}
                    dataKey="value"
                    nameKey="name"
                  >
                    {paymentMethods.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={entry.color}
                        opacity={0.85}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    {...tooltipProps}
                    formatter={(v: number) => [`${v}%`, "Share"]}
                  />
                  <Legend wrapperStyle={{ fontSize: 11, color: CTICK }} />
                </PieChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard
              title="Revenue vs Target"
              subtitle="Monthly actual vs target — trailing 12 months"
            >
              <ResponsiveContainer width="100%" height={200}>
                <LineChart
                  data={revenueVsTarget}
                  margin={{ top: 4, right: 4, left: -10, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={CGRID} />
                  <XAxis dataKey="month" {...axisProps} />
                  <YAxis
                    {...axisProps}
                    tickFormatter={(v: number) => `$${(v / 1000).toFixed(0)}k`}
                  />
                  <Tooltip
                    {...tooltipProps}
                    formatter={(v: number) => [`$${v.toLocaleString()}`, ""]}
                  />
                  <ReferenceLine
                    y={50000}
                    stroke="oklch(0.65 0.18 25)"
                    strokeDasharray="4 4"
                    label={{ value: "Baseline", fill: CTICK, fontSize: 10 }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11, color: CTICK }} />
                  <Line
                    type="monotone"
                    dataKey="actual"
                    name="Actual"
                    stroke={C1}
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="target"
                    name="Target"
                    stroke={C4}
                    strokeWidth={2}
                    strokeDasharray="5 3"
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </div>
      )}

      {/* Energy Tab */}
      {activeTab === "Energy" && (
        <div className="space-y-4" data-ocid="reports.energy_section">
          {/* CO2 env metric */}
          <div className="bg-card border border-border rounded-lg p-4 flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-primary/10 border border-primary/30 flex items-center justify-center flex-shrink-0">
              <Leaf className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1">
              <p className="text-xs text-muted-foreground">
                CO₂ Emissions Offset
              </p>
              <p className="text-2xl font-bold text-foreground font-display">
                {totalCO2}{" "}
                <span className="text-sm font-normal text-muted-foreground">
                  metric tons
                </span>
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Based on {(totalEnergy / 1000).toFixed(1)} MWh delivered × 0.4
                kg CO₂/kWh grid average
              </p>
            </div>
            <div className="text-right hidden sm:block">
              <Badge className="bg-primary/15 text-primary border-primary/30 text-xs">
                Environmental Impact
              </Badge>
              <p className="text-xs text-muted-foreground mt-1">
                ≈ {Math.floor(totalCO2 * 4.8)} trees saved
              </p>
            </div>
          </div>

          <ChartCard
            title="Energy Delivered by Station (kWh)"
            subtitle="Total energy output per station — all time"
          >
            <ResponsiveContainer width="100%" height={240}>
              <BarChart
                data={energyByStation}
                margin={{ top: 4, right: 4, left: 0, bottom: 40 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={CGRID} />
                <XAxis
                  dataKey="name"
                  {...axisProps}
                  angle={-35}
                  textAnchor="end"
                  interval={0}
                />
                <YAxis
                  {...axisProps}
                  tickFormatter={(v: number) => `${(v / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  {...tooltipProps}
                  formatter={(v: number) => [`${v.toLocaleString()} kWh`, ""]}
                />
                <Bar
                  dataKey="energy"
                  name="Energy (kWh)"
                  fill={C2}
                  radius={[3, 3, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard
            title="Peak Hours Analysis"
            subtitle="Energy delivered by hour of day — avg kWh per session"
          >
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart
                data={peakHoursData}
                margin={{ top: 4, right: 4, left: -10, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="gPeak" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={C3} stopOpacity={0.35} />
                    <stop offset="95%" stopColor={C3} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={CGRID} />
                <XAxis dataKey="hour" {...axisProps} interval={3} />
                <YAxis {...axisProps} />
                <Tooltip {...tooltipProps} />
                <Area
                  type="monotone"
                  dataKey="energy"
                  name="Energy (kWh)"
                  stroke={C3}
                  strokeWidth={2}
                  fill="url(#gPeak)"
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      )}

      {/* Stations Tab */}
      {activeTab === "Stations" && (
        <div className="space-y-4" data-ocid="reports.stations_section">
          <div className="bg-card border border-border rounded-lg overflow-hidden">
            <div className="px-4 py-3 border-b border-border">
              <h3 className="text-sm font-semibold text-foreground">
                Station Performance
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Uptime, fault rate, and trend for all stations
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-secondary/30">
                    {[
                      "Station",
                      "Sessions",
                      "Revenue",
                      "Uptime",
                      "Fault Rate",
                      "Trend",
                    ].map((h) => (
                      <th
                        key={h}
                        className="px-4 py-2.5 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {stationPerf.map((s, i) => (
                    <tr
                      key={s.id}
                      className="border-b border-border/50 hover:bg-secondary/20"
                      data-ocid={`reports.station_perf.item.${i + 1}`}
                    >
                      <td className="px-4 py-3">
                        <div className="font-medium text-foreground">
                          {s.name}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {s.location}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-sm">
                        {s.totalSessions.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 font-mono text-sm text-primary">
                        ${s.totalRevenue.toLocaleString()}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden w-16">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${s.uptime}%`,
                                backgroundColor:
                                  s.uptime > 90
                                    ? C1
                                    : s.uptime > 60
                                      ? C3
                                      : "oklch(0.55 0.22 25)",
                              }}
                            />
                          </div>
                          <span className="text-xs font-mono">{s.uptime}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            "text-xs font-mono",
                            s.faultRate > 10
                              ? "text-destructive"
                              : "text-muted-foreground",
                          )}
                        >
                          {s.faultRate}%
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <MiniSparkline data={s.trend} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Station utilization bars */}
          <ChartCard
            title="Station Utilization %"
            subtitle="Current utilization rate per station"
          >
            <ResponsiveContainer width="100%" height={220}>
              <BarChart
                data={mockChartData.stationUtilization}
                margin={{ top: 4, right: 4, left: -10, bottom: 40 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={CGRID} />
                <XAxis
                  dataKey="name"
                  {...axisProps}
                  angle={-35}
                  textAnchor="end"
                  interval={0}
                />
                <YAxis
                  {...axisProps}
                  domain={[0, 100]}
                  tickFormatter={(v: number) => `${v}%`}
                />
                <Tooltip
                  {...tooltipProps}
                  formatter={(v: number) => [`${v}%`, "Utilization"]}
                />
                <ReferenceLine
                  y={80}
                  stroke={C3}
                  strokeDasharray="4 4"
                  label={{ value: "80% target", fill: CTICK, fontSize: 10 }}
                />
                <Bar
                  dataKey="utilization"
                  name="Utilization %"
                  radius={[3, 3, 0, 0]}
                >
                  {mockChartData.stationUtilization.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={
                        entry.utilization >= 80
                          ? C1
                          : entry.utilization >= 50
                            ? C2
                            : "oklch(0.55 0.22 25)"
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      )}
    </div>
  );
}
