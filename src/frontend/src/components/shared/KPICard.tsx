import { cn } from "@/lib/utils";
import { Minus, TrendingDown, TrendingUp } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { motion } from "motion/react";

interface KPICardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  trend?: number;
  trendLabel?: string;
  prefix?: string;
  suffix?: string;
  index?: number;
  className?: string;
  "data-ocid"?: string;
}

export function KPICard({
  label,
  value,
  icon: Icon,
  trend,
  trendLabel,
  prefix = "",
  suffix = "",
  index = 0,
  className,
  "data-ocid": dataOcid,
}: KPICardProps) {
  const isPositive = trend !== undefined && trend > 0;
  const isNegative = trend !== undefined && trend < 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.3,
        delay: index * 0.06,
        ease: [0.4, 0, 0.2, 1],
      }}
      className={cn(
        "bg-card border border-border rounded-lg p-4 shadow-card hover:shadow-elevated transition-smooth",
        className,
      )}
      data-ocid={dataOcid}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            {label}
          </p>
          <p className="mt-1.5 text-2xl font-display font-bold text-foreground tracking-tight">
            {prefix}
            {typeof value === "number" ? value.toLocaleString() : value}
            {suffix}
          </p>
          {trend !== undefined && (
            <div
              className={cn(
                "mt-1.5 flex items-center gap-1 text-xs font-medium",
                isPositive && "text-primary",
                isNegative && "text-destructive",
                !isPositive && !isNegative && "text-muted-foreground",
              )}
            >
              {isPositive ? (
                <TrendingUp className="h-3 w-3" />
              ) : isNegative ? (
                <TrendingDown className="h-3 w-3" />
              ) : (
                <Minus className="h-3 w-3" />
              )}
              <span>
                {isPositive ? "+" : ""}
                {trend}%
              </span>
              {trendLabel && (
                <span className="text-muted-foreground font-normal">
                  {trendLabel}
                </span>
              )}
            </div>
          )}
        </div>
        <div className="h-10 w-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0 ml-3">
          <Icon className="h-5 w-5 text-primary" />
        </div>
      </div>
    </motion.div>
  );
}
