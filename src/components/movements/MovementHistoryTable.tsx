import { ArrowDownCircle, ArrowUpCircle, SlidersHorizontal } from "lucide-react";
import type { StockMovement } from "@/types";

const TYPE_CONFIG = {
  IN: {
    label: "Stock In",
    icon: ArrowDownCircle,
    cls: "text-teal-600 dark:text-teal-400",
    badgeCls:
      "bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300",
  },
  OUT: {
    label: "Stock Out",
    icon: ArrowUpCircle,
    cls: "text-red-600 dark:text-red-400",
    badgeCls: "bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-300",
  },
  ADJUST: {
    label: "Adjust",
    icon: SlidersHorizontal,
    cls: "text-indigo-600 dark:text-indigo-400",
    badgeCls:
      "bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300",
  },
};

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }) + " · " + d.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

interface MovementHistoryTableProps {
  movements: StockMovement[];
  loading: boolean;
  showItemId?: boolean;
}

export function MovementHistoryTable({
  movements,
  loading,
  showItemId = false,
}: MovementHistoryTableProps) {
  if (loading) {
    return (
      <div className="divide-y divide-slate-100 dark:divide-slate-800">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="px-5 py-3.5 flex items-center gap-4">
            <div className="h-4 w-20 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
            <div className="h-4 w-28 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
            <div className="h-4 w-12 bg-slate-100 dark:bg-slate-800 rounded animate-pulse ml-auto" />
          </div>
        ))}
      </div>
    );
  }

  if (movements.length === 0) {
    return (
      <div className="py-12 text-center">
        <p className="text-sm text-slate-400 dark:text-slate-500">
          No movements recorded yet.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
            <th className="text-left text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wide px-5 py-2.5">
              Type
            </th>
            {showItemId && (
              <th className="text-left text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wide px-5 py-2.5">
                Item ID
              </th>
            )}
            <th className="text-right text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wide px-5 py-2.5">
              Quantity
            </th>
            <th className="text-left text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wide px-5 py-2.5">
              Note
            </th>
            <th className="text-right text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wide px-5 py-2.5">
              Date
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {movements.map((m) => {
            const cfg = TYPE_CONFIG[m.type] ?? TYPE_CONFIG.ADJUST;
            const Icon = cfg.icon;
            return (
              <tr
                key={m._id}
                className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
              >
                <td className="px-5 py-3 whitespace-nowrap">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-medium ${cfg.badgeCls}`}
                  >
                    <Icon size={11} />
                    {cfg.label}
                  </span>
                </td>
                {showItemId && (
                  <td className="px-5 py-3 font-mono text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap">
                    {m.item_id}
                  </td>
                )}
                <td className="px-5 py-3 text-right tabular-nums font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  {m.type === "IN" && (
                    <span className="text-teal-600 dark:text-teal-400">+</span>
                  )}
                  {m.type === "OUT" && (
                    <span className="text-red-600 dark:text-red-400">−</span>
                  )}
                  {m.quantity}
                </td>
                <td className="px-5 py-3 text-slate-500 dark:text-slate-400 max-w-xs truncate">
                  {m.note || (
                    <span className="text-slate-300 dark:text-slate-600 italic">
                      —
                    </span>
                  )}
                </td>
                <td className="px-5 py-3 text-right text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap tabular-nums">
                  {m.created_at ? formatDate(m.created_at) : "—"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}