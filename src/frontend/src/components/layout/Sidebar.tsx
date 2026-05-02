import { cn } from "@/lib/utils";
import { useUIStore } from "@/store/ui-store";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  BarChart3,
  BellRing,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  LayoutDashboard,
  Radio,
  Settings,
  ShieldCheck,
  Tag,
  Users,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

const navItems = [
  { path: "/", label: "Dashboard", icon: LayoutDashboard },
  { path: "/stations", label: "Stations", icon: Zap },
  { path: "/users", label: "Users", icon: Users },
  { path: "/transactions", label: "Transactions", icon: CreditCard },
  { path: "/pricing", label: "Pricing", icon: Tag },
  { path: "/remote-control", label: "Remote Control", icon: Radio },
  { path: "/alerts", label: "Alerts", icon: BellRing, hasBadge: true },
  { path: "/reports", label: "Reports", icon: BarChart3 },
  { path: "/admin", label: "Admin", icon: ShieldCheck },
  { path: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const { sidebarCollapsed, toggleSidebar, unreadCount } = useUIStore();
  const { location } = useRouterState();

  const isActive = (path: string) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  return (
    <motion.aside
      initial={false}
      animate={{ width: sidebarCollapsed ? 64 : 240 }}
      transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
      className="flex flex-col h-full bg-card border-r border-border overflow-hidden flex-shrink-0"
      data-ocid="sidebar.panel"
    >
      {/* Logo */}
      <div className="h-14 flex items-center px-4 border-b border-border flex-shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-7 w-7 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
            <Zap
              className="h-4 w-4 text-primary-foreground"
              fill="currentColor"
            />
          </div>
          <AnimatePresence initial={false}>
            {!sidebarCollapsed && (
              <motion.span
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.2 }}
                className="font-display font-bold text-sm text-foreground whitespace-nowrap"
              >
                EV Admin
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-3 overflow-y-auto overflow-x-hidden">
        <ul className="space-y-0.5 px-2">
          {navItems.map(({ path, label, icon: Icon, hasBadge }) => {
            const active = isActive(path);
            return (
              <li key={path}>
                <Link
                  to={path}
                  data-ocid={`sidebar.${label.toLowerCase().replace(/\s+/g, "_")}_link`}
                  title={sidebarCollapsed ? label : undefined}
                  className={cn(
                    "relative flex items-center gap-3 h-9 px-2.5 rounded-md text-sm font-medium transition-all duration-200 group",
                    active
                      ? "bg-primary/15 text-primary"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                  )}
                >
                  {active && (
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-0.5 rounded-r-full bg-primary" />
                  )}
                  <div className="relative flex-shrink-0">
                    <Icon className="h-4.5 w-4.5" />
                    {hasBadge && unreadCount > 0 && (
                      <span className="absolute -top-1.5 -right-1.5 h-3.5 w-3.5 rounded-full bg-destructive text-[9px] font-bold text-white flex items-center justify-center">
                        {unreadCount > 9 ? "9+" : unreadCount}
                      </span>
                    )}
                  </div>
                  <AnimatePresence initial={false}>
                    {!sidebarCollapsed && (
                      <motion.span
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -8 }}
                        transition={{ duration: 0.15 }}
                        className="whitespace-nowrap"
                      >
                        {label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Collapse toggle */}
      <div className="p-2 border-t border-border flex-shrink-0">
        <button
          type="button"
          onClick={toggleSidebar}
          className="w-full flex items-center justify-center h-8 rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground transition-smooth"
          aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          data-ocid="sidebar.toggle_button"
        >
          {sidebarCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>
      </div>
    </motion.aside>
  );
}
