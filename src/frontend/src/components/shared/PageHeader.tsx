import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface Action {
  label: string;
  icon?: LucideIcon;
  onClick: () => void;
  variant?: "default" | "outline" | "ghost" | "destructive" | "secondary";
  "data-ocid"?: string;
}

interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: Action[];
  className?: string;
}

export function PageHeader({
  title,
  description,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <div
      className={cn("flex items-start justify-between gap-4 mb-6", className)}
    >
      <div>
        <h1 className="text-xl font-display font-bold text-foreground">
          {title}
        </h1>
        {description && (
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {actions && actions.length > 0 && (
        <div className="flex items-center gap-2 flex-shrink-0">
          {actions.map((action, i) => {
            const Icon = action.icon;
            return (
              <Button
                key={action.label ?? i}
                variant={action.variant ?? "default"}
                size="sm"
                onClick={action.onClick}
                data-ocid={action["data-ocid"]}
              >
                {Icon && <Icon className="h-3.5 w-3.5 mr-1.5" />}
                {action.label}
              </Button>
            );
          })}
        </div>
      )}
    </div>
  );
}
