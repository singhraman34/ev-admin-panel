import { PageHeader } from "@/components/shared/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  Bell,
  Building2,
  Check,
  Copy,
  CreditCard,
  Eye,
  EyeOff,
  Globe,
  Key,
  Link2,
  Loader2,
  Monitor,
  Plus,
  Save,
  Shield,
  Trash2,
  X,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

// ─── static data ──────────────────────────────────────────────────────────────

const SETTING_TABS = [
  { key: "company", label: "Company Profile", icon: Building2 },
  { key: "appearance", label: "Appearance", icon: Monitor },
  { key: "payment", label: "Payment Config", icon: CreditCard },
  { key: "notifications", label: "Notifications", icon: Bell },
  { key: "api", label: "API Keys", icon: Key },
  { key: "integrations", label: "Integrations", icon: Link2 },
  { key: "security", label: "Security", icon: Shield },
] as const;
type SettingTab = (typeof SETTING_TABS)[number]["key"];

const API_KEYS = [
  {
    id: "k1",
    name: "Production API Key",
    key: "evck_live_4a8f2b9c1d3e7f6a",
    permissions: "Read + Write",
    created: "2025-01-15",
    lastUsed: "2026-05-02",
  },
  {
    id: "k2",
    name: "Analytics Reporting Key",
    key: "evck_live_9z8y7x6w5v4u3t2s",
    permissions: "Read only",
    created: "2025-03-22",
    lastUsed: "2026-04-28",
  },
  {
    id: "k3",
    name: "Webhook Secret",
    key: "whsec_r1q2p3o4n5m6l7k8",
    permissions: "Webhooks only",
    created: "2025-06-10",
    lastUsed: "Never",
  },
];

const NOTIFICATION_TYPES = [
  {
    key: "fault_alerts",
    label: "Critical Fault Alerts",
    desc: "Station offline, connector failure, hardware errors",
  },
  {
    key: "warning_alerts",
    label: "Warning Alerts",
    desc: "High utilization, latency, approaching limits",
  },
  {
    key: "info_updates",
    label: "Info & Status Updates",
    desc: "Firmware updates, pricing changes, milestones",
  },
  {
    key: "billing_alerts",
    label: "Billing & Revenue",
    desc: "Payment failures, revenue targets, invoices",
  },
  {
    key: "session_events",
    label: "Session Events",
    desc: "Session start, end, and anomaly detection",
  },
  {
    key: "weekly_report",
    label: "Weekly Summary",
    desc: "Automated weekly performance digest",
  },
] as const;
type NotifKey = (typeof NOTIFICATION_TYPES)[number]["key"];

type NotifPrefs = Record<
  NotifKey,
  Record<"email" | "sms" | "push" | "inapp", boolean>
>;

const defaultNotifPrefs: NotifPrefs = {
  fault_alerts: { email: true, sms: true, push: true, inapp: true },
  warning_alerts: { email: true, sms: false, push: true, inapp: true },
  info_updates: { email: false, sms: false, push: false, inapp: true },
  billing_alerts: { email: true, sms: false, push: false, inapp: true },
  session_events: { email: false, sms: false, push: false, inapp: true },
  weekly_report: { email: true, sms: false, push: false, inapp: false },
};

const INTEGRATIONS = [
  {
    id: "slack",
    name: "Slack",
    desc: "Send alerts and reports to Slack channels",
    status: "connected",
    icon: "💬",
  },
  {
    id: "webhooks",
    name: "Webhooks",
    desc: "POST event payloads to your endpoints",
    status: "configured",
    icon: "🔗",
  },
  {
    id: "ocpp",
    name: "OCPP Server",
    desc: "Open Charge Point Protocol 1.6/2.0.1",
    status: "connected",
    icon: "⚡",
  },
  {
    id: "scada",
    name: "SCADA System",
    desc: "Industrial control system integration",
    status: "disconnected",
    icon: "🏭",
  },
];

const AUDIT_LOG = [
  {
    id: "ev1",
    user: "James Carter",
    action: "Updated pricing rule 'Airport Premium'",
    time: "2026-05-02 10:14",
  },
  {
    id: "ev2",
    user: "Sarah Kim",
    action: "Revoked access for user b.harris@evcharge.io",
    time: "2026-05-02 09:55",
  },
  {
    id: "ev3",
    user: "James Carter",
    action: "Generated new API key 'Mobile App Key'",
    time: "2026-05-01 17:30",
  },
  {
    id: "ev4",
    user: "Liam Torres",
    action: "Remote stopped session at SuperCharger North",
    time: "2026-05-01 14:22",
  },
  {
    id: "ev5",
    user: "Sarah Kim",
    action: "Updated company Stripe webhook URL",
    time: "2026-05-01 11:05",
  },
];

// ─── sub-sections ─────────────────────────────────────────────────────────────

function SectionHeader({
  title,
  subtitle,
}: { title: string; subtitle?: string }) {
  return (
    <div className="mb-5">
      <h2 className="text-sm font-semibold text-foreground">{title}</h2>
      {subtitle && (
        <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>
      )}
    </div>
  );
}

function FieldGroup({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{children}</div>
  );
}

function Field({
  label,
  children,
  full,
}: { label: string; children: React.ReactNode; full?: boolean }) {
  return (
    <div className={cn("space-y-1.5", full && "sm:col-span-2")}>
      <Label className="text-xs">{label}</Label>
      {children}
    </div>
  );
}

function Card({
  children,
  className,
}: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn("bg-card border border-border rounded-lg p-5", className)}
    >
      {children}
    </div>
  );
}

// ─── tab content ──────────────────────────────────────────────────────────────

function CompanyTab() {
  return (
    <Card data-ocid="settings.company_section">
      <SectionHeader
        title="Company Profile"
        subtitle="Your organization's public and billing information"
      />
      <div className="flex items-center gap-4 p-4 bg-secondary/40 rounded-lg mb-5">
        <div className="h-14 w-14 rounded-xl bg-primary/15 border-2 border-primary/30 flex items-center justify-center flex-shrink-0">
          <Zap className="h-7 w-7 text-primary" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold text-foreground">
            EV Charge Network Inc.
          </p>
          <p className="text-xs text-muted-foreground">
            ID: org_ev_001 · Active since Jan 2024
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => toast.info("Upload logo (UI only)")}
          data-ocid="settings.upload_logo_button"
        >
          Change Logo
        </Button>
      </div>
      <FieldGroup>
        <Field label="Company Name">
          <Input
            defaultValue="EV Charge Network Inc."
            className="h-8 text-sm"
            data-ocid="settings.company_name_input"
          />
        </Field>
        <Field label="Website">
          <Input
            defaultValue="https://evcharge.io"
            className="h-8 text-sm"
            data-ocid="settings.website_input"
          />
        </Field>
        <Field label="Business Email">
          <Input
            defaultValue="admin@evcharge.io"
            type="email"
            className="h-8 text-sm"
            data-ocid="settings.business_email_input"
          />
        </Field>
        <Field label="Phone">
          <Input
            defaultValue="+1 (800) 555-0100"
            className="h-8 text-sm"
            data-ocid="settings.phone_input"
          />
        </Field>
        <Field label="Address" full>
          <Input
            defaultValue="100 Electric Ave, San Francisco, CA 94105"
            className="h-8 text-sm"
            data-ocid="settings.address_input"
          />
        </Field>
        <Field label="Timezone">
          <select
            className="w-full h-8 rounded-md border border-input bg-card px-3 text-sm text-foreground"
            data-ocid="settings.timezone_select"
            defaultValue="America/Los_Angeles (UTC-8)"
          >
            <option>America/New_York (UTC-5)</option>
            <option>America/Los_Angeles (UTC-8)</option>
            <option>America/Chicago (UTC-6)</option>
            <option>UTC</option>
          </select>
        </Field>
        <Field label="Currency">
          <select
            className="w-full h-8 rounded-md border border-input bg-card px-3 text-sm text-foreground"
            data-ocid="settings.currency_select"
            defaultValue="USD — US Dollar"
          >
            <option>USD — US Dollar</option>
            <option>EUR — Euro</option>
            <option>GBP — British Pound</option>
            <option>CAD — Canadian Dollar</option>
          </select>
        </Field>
      </FieldGroup>
      <div className="mt-5 pt-4 border-t border-border flex justify-end">
        <Button
          size="sm"
          onClick={() => toast.success("Company profile saved (mock)")}
          data-ocid="settings.company_save_button"
        >
          <Save className="h-3.5 w-3.5 mr-1.5" /> Save Changes
        </Button>
      </div>
    </Card>
  );
}

function AppearanceTab() {
  const [density, setDensity] = useState<"Compact" | "Default" | "Comfortable">(
    "Default",
  );
  const [accent, setAccent] = useState(0);
  const ACCENTS = [
    { label: "Electric Green", color: "oklch(0.7 0.22 180)" },
    { label: "Ocean Blue", color: "oklch(0.6 0.18 220)" },
    { label: "Amber", color: "oklch(0.75 0.18 70)" },
    { label: "Rose", color: "oklch(0.65 0.22 10)" },
    { label: "Violet", color: "oklch(0.6 0.22 280)" },
    { label: "Cyan", color: "oklch(0.7 0.18 190)" },
  ];
  return (
    <Card data-ocid="settings.appearance_section">
      <SectionHeader
        title="Appearance"
        subtitle="Customize the look and feel of your admin panel"
      />
      <div className="space-y-6">
        <div className="flex items-center justify-between py-3 border-b border-border">
          <div>
            <p className="text-sm font-medium text-foreground">Color Scheme</p>
            <p className="text-xs text-muted-foreground">
              Dark mode is optimized for this dashboard
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Light</span>
            <Switch defaultChecked data-ocid="settings.dark_mode_switch" />
            <span className="text-xs text-primary font-medium">Dark</span>
          </div>
        </div>

        <div>
          <p className="text-sm font-medium text-foreground mb-2">
            Accent Color
          </p>
          <div className="flex gap-2 flex-wrap">
            {ACCENTS.map((a, i) => (
              <button
                key={a.label}
                type="button"
                onClick={() => setAccent(i)}
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-md border text-xs transition-colors",
                  accent === i
                    ? "border-foreground/50 bg-secondary"
                    : "border-border hover:border-border/80",
                )}
                data-ocid={`settings.accent.${a.label.toLowerCase().replace(/\s/g, "_")}_button`}
              >
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: a.color }}
                />
                <span className="text-muted-foreground">{a.label}</span>
                {accent === i && <Check className="h-3 w-3 text-foreground" />}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-sm font-medium text-foreground mb-2">
            Interface Density
          </p>
          <div className="flex gap-2">
            {(["Compact", "Default", "Comfortable"] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDensity(d)}
                className={cn(
                  "px-3 py-1.5 rounded-md border text-xs font-medium transition-colors",
                  density === d
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card border-border text-muted-foreground hover:text-foreground",
                )}
                data-ocid={`settings.density.${d.toLowerCase()}_button`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between py-3 border-t border-border">
          <div>
            <p className="text-sm font-medium text-foreground">Language</p>
            <p className="text-xs text-muted-foreground">
              Interface language for this admin session
            </p>
          </div>
          <select
            className="h-8 rounded-md border border-input bg-card px-3 text-sm text-foreground"
            data-ocid="settings.language_select"
            defaultValue="English (US)"
          >
            <option>English (US)</option>
            <option>Español</option>
            <option>Français</option>
            <option>Deutsch</option>
          </select>
        </div>
      </div>
    </Card>
  );
}

function PaymentTab() {
  const [gateway, setGateway] = useState<"Stripe" | "PayPal" | "Square">(
    "Stripe",
  );
  const [testMode, setTestMode] = useState(false);
  const [testing, setTesting] = useState(false);
  const [showSecret, setShowSecret] = useState(false);

  const testConnection = async () => {
    setTesting(true);
    await new Promise((r) => setTimeout(r, 1400));
    setTesting(false);
    toast.success(`${gateway} connection successful (mock)`);
  };

  return (
    <Card data-ocid="settings.payment_section">
      <SectionHeader
        title="Payment Configuration"
        subtitle="Gateway credentials and transaction settings"
      />
      <div className="space-y-5">
        <div>
          <Label className="text-xs">Payment Gateway</Label>
          <div className="flex gap-2 mt-1.5">
            {(["Stripe", "PayPal", "Square"] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGateway(g)}
                className={cn(
                  "px-4 py-2 rounded-md border text-sm font-medium transition-colors",
                  gateway === g
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card border-border text-muted-foreground hover:text-foreground",
                )}
                data-ocid={`settings.gateway.${g.toLowerCase()}_button`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        <FieldGroup>
          <Field label="Publishable Key">
            <Input
              defaultValue="pk_live_4a8f2b9c1d3e7f6a5b4c"
              className="h-8 text-sm font-mono"
              data-ocid="settings.pk_input"
            />
          </Field>
          <Field label="Secret Key">
            <div className="relative">
              <Input
                type={showSecret ? "text" : "password"}
                defaultValue="sk_live_9z8y7x6w5v4u3t2s1r0"
                className="h-8 text-sm font-mono pr-9"
                data-ocid="settings.sk_input"
              />
              <button
                type="button"
                onClick={() => setShowSecret(!showSecret)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showSecret ? (
                  <EyeOff className="h-3.5 w-3.5" />
                ) : (
                  <Eye className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </Field>
          <Field label="Webhook URL" full>
            <div className="flex gap-2">
              <Input
                defaultValue="https://evcharge.io/webhooks/payment"
                className="h-8 text-sm flex-1"
                data-ocid="settings.webhook_url_input"
              />
              <Button
                variant="outline"
                size="sm"
                className="h-8"
                onClick={() => toast.success("Webhook URL copied")}
                data-ocid="settings.copy_webhook_button"
              >
                <Copy className="h-3.5 w-3.5" />
              </Button>
            </div>
          </Field>
          <Field label="Default Currency">
            <select
              className="w-full h-8 rounded-md border border-input bg-card px-3 text-sm text-foreground"
              data-ocid="settings.payment_currency_select"
              defaultValue="USD"
            >
              <option>USD</option>
              <option>EUR</option>
              <option>GBP</option>
              <option>CAD</option>
            </select>
          </Field>
          <Field label="Tax Rate (%)">
            <Input
              defaultValue="8.5"
              className="h-8 text-sm"
              data-ocid="settings.tax_rate_input"
            />
          </Field>
        </FieldGroup>

        <div className="flex items-center justify-between py-3 border-t border-border">
          <div>
            <p className="text-sm font-medium text-foreground">Test Mode</p>
            <p className="text-xs text-muted-foreground">
              Use sandbox credentials — no real charges
            </p>
          </div>
          <Switch
            checked={testMode}
            onCheckedChange={setTestMode}
            data-ocid="settings.test_mode_switch"
          />
        </div>

        {testMode && (
          <div className="flex items-center gap-2 px-3 py-2 bg-amber-500/10 border border-amber-500/30 rounded-md">
            <span className="text-xs text-amber-400 font-medium">
              ⚠ Test mode active — transactions will not be processed
            </span>
          </div>
        )}

        <div className="flex justify-between pt-2">
          <Button
            variant="outline"
            size="sm"
            onClick={testConnection}
            disabled={testing}
            data-ocid="settings.test_connection_button"
          >
            {testing ? (
              <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
            ) : (
              <Zap className="h-3.5 w-3.5 mr-1.5" />
            )}
            {testing ? "Testing…" : "Test Connection"}
          </Button>
          <Button
            size="sm"
            onClick={() => toast.success("Payment config saved (mock)")}
            data-ocid="settings.save_payment_button"
          >
            <Save className="h-3.5 w-3.5 mr-1.5" /> Save Config
          </Button>
        </div>
      </div>
    </Card>
  );
}

function NotificationsTab() {
  const [prefs, setPrefs] = useState<NotifPrefs>(defaultNotifPrefs);
  const CHANNELS = ["email", "sms", "push", "inapp"] as const;
  const CHANNEL_LABELS: Record<(typeof CHANNELS)[number], string> = {
    email: "Email",
    sms: "SMS",
    push: "Push",
    inapp: "In-App",
  };

  return (
    <Card data-ocid="settings.notifications_section">
      <SectionHeader
        title="Notification Preferences"
        subtitle="Configure how and where you receive alerts"
      />
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="pb-2.5 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide min-w-[200px]">
                Notification Type
              </th>
              {CHANNELS.map((ch) => (
                <th
                  key={ch}
                  className="pb-2.5 px-4 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wide"
                >
                  {CHANNEL_LABELS[ch]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {NOTIFICATION_TYPES.map((n) => (
              <tr
                key={n.key}
                className="border-b border-border/50"
                data-ocid={`settings.notif.${n.key}_row`}
              >
                <td className="py-3 pr-4">
                  <p className="text-sm font-medium text-foreground">
                    {n.label}
                  </p>
                  <p className="text-xs text-muted-foreground">{n.desc}</p>
                </td>
                {CHANNELS.map((ch) => (
                  <td key={ch} className="py-3 px-4 text-center">
                    <Switch
                      checked={prefs[n.key][ch]}
                      onCheckedChange={(v) =>
                        setPrefs((prev) => ({
                          ...prev,
                          [n.key]: { ...prev[n.key], [ch]: v },
                        }))
                      }
                      data-ocid={`settings.notif.${n.key}.${ch}_switch`}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex justify-end">
        <Button
          size="sm"
          onClick={() => toast.success("Notification preferences saved (mock)")}
          data-ocid="settings.save_notifications_button"
        >
          <Save className="h-3.5 w-3.5 mr-1.5" /> Save Preferences
        </Button>
      </div>
    </Card>
  );
}

function ApiKeysTab() {
  const [keys, setKeys] = useState(API_KEYS);
  const [newKeyVisible, setNewKeyVisible] = useState<string | null>(null);

  const createKey = () => {
    const mockKey = `evck_live_${Math.random().toString(36).slice(2, 18)}`;
    setNewKeyVisible(mockKey);
    setKeys((prev) => [
      ...prev,
      {
        id: `k${prev.length + 1}`,
        name: "New API Key",
        key: mockKey,
        permissions: "Read + Write",
        created: "2026-05-02",
        lastUsed: "Never",
      },
    ]);
    toast.success("New API key created — copy it now, it won't be shown again");
  };

  const copyKey = (key: string) => {
    navigator.clipboard?.writeText(key);
    toast.success("Copied to clipboard");
  };

  const revokeKey = (id: string, name: string) => {
    setKeys((prev) => prev.filter((k) => k.id !== id));
    toast.success(`API key "${name}" revoked (mock)`);
  };

  return (
    <Card data-ocid="settings.api_keys_section">
      <div className="flex items-center justify-between mb-5">
        <SectionHeader
          title="API Keys"
          subtitle="Manage programmatic access credentials"
        />
        <Button
          size="sm"
          onClick={createKey}
          data-ocid="settings.create_key_button"
        >
          <Plus className="h-3.5 w-3.5 mr-1.5" /> Create Key
        </Button>
      </div>

      {newKeyVisible && (
        <div className="mb-4 p-3 bg-primary/10 border border-primary/30 rounded-lg flex items-start gap-3">
          <div className="flex-1">
            <p className="text-xs font-semibold text-primary mb-1">
              New key created — copy now, it won't be shown again:
            </p>
            <code className="text-xs font-mono text-foreground break-all">
              {newKeyVisible}
            </code>
          </div>
          <div className="flex gap-1">
            <Button
              size="icon"
              variant="outline"
              className="h-7 w-7"
              onClick={() => copyKey(newKeyVisible)}
              data-ocid="settings.new_key_copy_button"
            >
              <Copy className="h-3.5 w-3.5" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="h-7 w-7"
              onClick={() => setNewKeyVisible(null)}
              data-ocid="settings.new_key_dismiss_button"
            >
              <X className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {keys.map((k, i) => (
          <div
            key={k.id}
            className="p-3.5 bg-secondary/40 border border-border rounded-lg"
            data-ocid={`settings.api_key.item.${i + 1}`}
          >
            <div className="flex items-start gap-3">
              <div className="h-8 w-8 rounded bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Key className="h-3.5 w-3.5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-foreground">
                    {k.name}
                  </p>
                  <Badge variant="outline" className="text-xs">
                    {k.permissions}
                  </Badge>
                </div>
                <code className="text-xs font-mono text-muted-foreground mt-0.5 block truncate">
                  {k.id === newKeyVisible
                    ? k.key
                    : `${k.key.slice(0, 18)}••••••••${k.key.slice(-4)}`}
                </code>
                <div className="flex gap-3 mt-1 text-xs text-muted-foreground">
                  <span>Created {k.created}</span>
                  <span>·</span>
                  <span>Last used: {k.lastUsed}</span>
                </div>
              </div>
              <div className="flex gap-1">
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7"
                  onClick={() => copyKey(k.key)}
                  data-ocid={`settings.copy_key_button.${i + 1}`}
                >
                  <Copy className="h-3.5 w-3.5" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7 text-destructive hover:text-destructive"
                  onClick={() => revokeKey(k.id, k.name)}
                  data-ocid={`settings.revoke_key_button.${i + 1}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function IntegrationsTab() {
  const [integrations, setIntegrations] = useState(INTEGRATIONS);

  const toggle = (id: string) => {
    setIntegrations((prev) =>
      prev.map((it) =>
        it.id === id
          ? {
              ...it,
              status:
                it.status === "disconnected" ? "connected" : "disconnected",
            }
          : it,
      ),
    );
    const it = integrations.find((x) => x.id === id);
    if (it)
      toast.success(
        `${it.name} ${it.status === "disconnected" ? "connected" : "disconnected"} (mock)`,
      );
  };

  const statusColors: Record<string, string> = {
    connected: "text-primary bg-primary/10 border-primary/30",
    configured: "text-blue-400 bg-blue-400/10 border-blue-400/30",
    disconnected: "text-muted-foreground bg-secondary border-border",
  };

  return (
    <Card data-ocid="settings.integrations_section">
      <SectionHeader
        title="Integrations"
        subtitle="Connect third-party services and external systems"
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {integrations.map((it, i) => (
          <div
            key={it.id}
            className="p-4 bg-secondary/40 border border-border rounded-lg space-y-3"
            data-ocid={`settings.integration.item.${i + 1}`}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{it.icon}</span>
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {it.name}
                  </p>
                  <Badge
                    variant="outline"
                    className={cn("text-xs mt-0.5", statusColors[it.status])}
                  >
                    {it.status.charAt(0).toUpperCase() + it.status.slice(1)}
                  </Badge>
                </div>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">{it.desc}</p>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant={it.status === "disconnected" ? "default" : "outline"}
                className="flex-1 h-7 text-xs"
                onClick={() => toggle(it.id)}
                data-ocid={`settings.integration.${it.status === "disconnected" ? "connect" : "disconnect"}_button.${i + 1}`}
              >
                {it.status === "disconnected" ? "Connect" : "Disconnect"}
              </Button>
              {it.status !== "disconnected" && (
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 text-xs"
                  onClick={() => toast.info(`Configuring ${it.name}…`)}
                  data-ocid={`settings.integration.configure_button.${i + 1}`}
                >
                  Configure
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function SecurityTab() {
  const [twoFa, setTwoFa] = useState(true);
  const [sessionTimeout, setSessionTimeout] = useState("30");
  const [ipWhitelist, setIpWhitelist] = useState(false);
  const [ipList, setIpList] = useState("192.168.1.0/24\n10.0.0.1");

  return (
    <Card data-ocid="settings.security_section">
      <SectionHeader
        title="Security"
        subtitle="Authentication, sessions, and access controls"
      />
      <div className="space-y-5">
        <div className="flex items-center justify-between py-3 border-b border-border">
          <div>
            <p className="text-sm font-medium text-foreground">
              Two-Factor Authentication
            </p>
            <p className="text-xs text-muted-foreground">
              Enforce 2FA for all admin accounts (TOTP / Authenticator App)
            </p>
          </div>
          <Switch
            checked={twoFa}
            onCheckedChange={setTwoFa}
            data-ocid="settings.two_factor_switch"
          />
        </div>

        <div className="flex items-center justify-between py-3 border-b border-border">
          <div>
            <p className="text-sm font-medium text-foreground">
              Session Timeout
            </p>
            <p className="text-xs text-muted-foreground">
              Auto-logout after inactivity period
            </p>
          </div>
          <select
            value={sessionTimeout}
            onChange={(e) => setSessionTimeout(e.target.value)}
            className="h-8 rounded-md border border-input bg-card px-3 text-sm text-foreground"
            data-ocid="settings.session_timeout_select"
          >
            <option value="15">15 minutes</option>
            <option value="30">30 minutes</option>
            <option value="60">1 hour</option>
            <option value="240">4 hours</option>
            <option value="0">Never</option>
          </select>
        </div>

        <div className="space-y-3 py-3 border-b border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-foreground">
                IP Allowlist
              </p>
              <p className="text-xs text-muted-foreground">
                Restrict admin panel access to specific IP ranges
              </p>
            </div>
            <Switch
              checked={ipWhitelist}
              onCheckedChange={setIpWhitelist}
              data-ocid="settings.ip_allowlist_switch"
            />
          </div>
          {ipWhitelist && (
            <Textarea
              value={ipList}
              onChange={(e) => setIpList(e.target.value)}
              placeholder="One IP or CIDR per line…"
              className="h-20 text-xs font-mono"
              data-ocid="settings.ip_list_textarea"
            />
          )}
        </div>

        <div>
          <p className="text-sm font-medium text-foreground mb-3">Audit Log</p>
          <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
            {AUDIT_LOG.map((ev, i) => (
              <div
                key={ev.id}
                className="flex items-start gap-3 p-2.5 bg-secondary/40 rounded-md"
                data-ocid={`settings.audit_log.item.${i + 1}`}
              >
                <div className="h-6 w-6 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Shield className="h-3 w-3 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-foreground">
                    {ev.user}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {ev.action}
                  </p>
                </div>
                <span className="text-xs text-muted-foreground whitespace-nowrap">
                  {ev.time}
                </span>
              </div>
            ))}
          </div>
          <Button
            variant="outline"
            size="sm"
            className="mt-3"
            onClick={() => toast.info("Full audit log export coming soon")}
            data-ocid="settings.export_audit_log_button"
          >
            <Globe className="h-3.5 w-3.5 mr-1.5" /> Export Full Log
          </Button>
        </div>

        <div className="pt-2">
          <Label className="text-xs">Change Admin Password</Label>
          <div className="flex gap-2 mt-1.5">
            <Input
              type="password"
              placeholder="New password"
              className="h-8 text-sm flex-1"
              data-ocid="settings.new_password_input"
            />
            <Input
              type="password"
              placeholder="Confirm"
              className="h-8 text-sm flex-1"
              data-ocid="settings.confirm_password_input"
            />
            <Button
              size="sm"
              onClick={() => toast.success("Password updated (mock)")}
              data-ocid="settings.update_password_button"
            >
              Update
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}

// ─── main component ───────────────────────────────────────────────────────────

export function SettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingTab>("company");

  const tabContent: Record<SettingTab, React.ReactNode> = {
    company: <CompanyTab />,
    appearance: <AppearanceTab />,
    payment: <PaymentTab />,
    notifications: <NotificationsTab />,
    api: <ApiKeysTab />,
    integrations: <IntegrationsTab />,
    security: <SecurityTab />,
  };

  return (
    <div className="space-y-5" data-ocid="settings.page">
      <PageHeader
        title="Settings"
        description="Configure your organization, integrations, and system preferences"
      />

      <div className="flex gap-4" data-ocid="settings.layout">
        {/* Vertical sidebar nav */}
        <nav
          className="flex-shrink-0 w-48 space-y-0.5"
          data-ocid="settings.sidebar_nav"
        >
          {SETTING_TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  "w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors text-left",
                  activeTab === tab.key
                    ? "bg-primary/15 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/60",
                )}
                data-ocid={`settings.${tab.key}_tab`}
              >
                <Icon className="h-4 w-4 flex-shrink-0" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Content */}
        <div className="flex-1 min-w-0">{tabContent[activeTab]}</div>
      </div>
    </div>
  );
}
