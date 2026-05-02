import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronRight, Home } from "lucide-react";

const routeMap: Record<string, string> = {
  "": "Dashboard",
  stations: "Charging Stations",
  connectors: "Connectors",
  users: "Users",
  transactions: "Transactions",
  pricing: "Pricing & Tariffs",
  "remote-control": "Remote Control",
  alerts: "Alerts",
  reports: "Reports",
  admin: "Admin Management",
  settings: "Settings",
};

export function Breadcrumb() {
  const { location } = useRouterState();
  const segments = location.pathname.split("/").filter(Boolean);

  const crumbs = segments.map((seg, index) => {
    const path = `/${segments.slice(0, index + 1).join("/")}`;
    const label = routeMap[seg] ?? seg;
    const isLast = index === segments.length - 1;
    return { label, path, isLast };
  });

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm">
      <Link
        to="/"
        className="flex items-center text-muted-foreground hover:text-foreground transition-colors duration-200"
        data-ocid="breadcrumb.home_link"
      >
        <Home className="h-3.5 w-3.5" />
      </Link>
      {crumbs.map(({ label, path, isLast }) => (
        <span key={path} className="flex items-center gap-1">
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
          {isLast ? (
            <span className="text-foreground font-medium">{label}</span>
          ) : (
            <Link
              to={path}
              className="text-muted-foreground hover:text-foreground transition-colors duration-200"
              data-ocid={`breadcrumb.${label.toLowerCase().replace(/\s+/g, "_")}_link`}
            >
              {label}
            </Link>
          )}
        </span>
      ))}
    </nav>
  );
}
