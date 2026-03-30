import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: number | string;
  icon: LucideIcon;
  iconColor: string;
  iconBg: string;
  trend?: string;
  trendType?: "neutral" | "warning" | "danger";
  loading?: boolean;
}

export function StatCard({
  label,
  value,
  icon: Icon,
  iconColor,
  iconBg,
  trend,
  trendType = "neutral",
  loading,
}: StatCardProps) {
  const trendColors = {
    neutral: "text-slate-400 dark:text-slate-500",
    warning: "text-amber-600 dark:text-amber-400",
    danger: "text-red-600 dark:text-red-400",
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex items-start gap-4">
      <div className={cn("p-2.5 rounded-lg shrink-0", iconBg)}>
        <Icon size={20} className={iconColor} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
          {label}
        </p>
        {loading ? (
          <div className="mt-1.5 h-7 w-20 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
        ) : (
          <p className="mt-0.5 text-2xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
            {value}
          </p>
        )}
        {trend && (
          <p className={cn("mt-1 text-xs", trendColors[trendType])}>{trend}</p>
        )}
      </div>
    </div>
  );
}