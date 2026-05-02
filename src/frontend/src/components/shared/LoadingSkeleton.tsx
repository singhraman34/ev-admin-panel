import { cn } from "@/lib/utils";

interface LoadingSkeletonProps {
  className?: string;
  rows?: number;
  variant?: "table" | "cards" | "detail" | "line";
}

function Skeleton({
  className,
  widthPx,
}: { className?: string; widthPx?: number }) {
  return (
    <div
      className={cn("animate-pulse rounded bg-secondary", className)}
      style={widthPx ? { width: widthPx } : undefined}
    />
  );
}

const CARD_SLOTS = ["a", "b", "c", "d"] as const;
const COL_WIDTHS: [string, number][] = [
  ["col-name", 120],
  ["col-label", 200],
  ["col-status", 80],
  ["col-date", 100],
  ["col-action", 80],
];

export function LoadingSkeleton({
  className,
  rows = 5,
  variant = "table",
}: LoadingSkeletonProps) {
  if (variant === "line") {
    return <Skeleton className={cn("h-4", className)} />;
  }

  if (variant === "cards") {
    return (
      <div
        className={cn(
          "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4",
          className,
        )}
      >
        {CARD_SLOTS.map((slot) => (
          <div
            key={slot}
            className="bg-card border border-border rounded-lg p-4 space-y-3"
          >
            <div className="flex justify-between">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-8 w-8 rounded-lg" />
            </div>
            <Skeleton className="h-7 w-32" />
            <Skeleton className="h-3 w-20" />
          </div>
        ))}
      </div>
    );
  }

  if (variant === "detail") {
    const detailRows = Array.from({ length: rows }, (_, i) => `detail-${i}`);
    return (
      <div className={cn("space-y-4", className)}>
        <div className="flex items-center gap-4">
          <Skeleton className="h-16 w-16 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-3 w-28" />
          </div>
        </div>
        {detailRows.map((rowKey) => (
          <div key={rowKey} className="flex gap-4">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-3 w-48" />
          </div>
        ))}
      </div>
    );
  }

  // table variant
  const tableRows = Array.from({ length: rows }, (_, i) => `row-${i}`);
  return (
    <div
      className={cn(
        "rounded-md border border-border overflow-hidden",
        className,
      )}
    >
      <div className="bg-secondary/50 px-3 py-2.5 flex gap-3">
        {COL_WIDTHS.map(([id, w]) => (
          <Skeleton key={id} className="h-3" widthPx={w} />
        ))}
      </div>
      {tableRows.map((rowKey) => (
        <div
          key={rowKey}
          className="px-3 py-3 border-t border-border/50 flex gap-3"
        >
          {COL_WIDTHS.map(([id, w]) => (
            <Skeleton key={id} className="h-3" widthPx={w} />
          ))}
        </div>
      ))}
    </div>
  );
}
