"use client";

import Link from "next/link";
import { AlertTriangle, ArrowRight } from "lucide-react";
import type { Item } from "@/types";

interface LowStockTableProps {
  items: Item[];
  loading: boolean;
}

function StockBadge({ qty, threshold }: { qty: number; threshold: number }) {
  const isEmpty = qty === 0;
  return (
    <span
      className={
        isEmpty
          ? "inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-400"
          : "inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-400"
      }
    >
      {isEmpty ? "Out of stock" : "Low stock"}
    </span>
  );
}

export function LowStockTable({ items, loading }: LowStockTableProps) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <AlertTriangle size={16} className="text-amber-500" />
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Low Stock Alerts
          </h2>
          {!loading && items.length > 0 && (
            <span className="ml-1 inline-flex items-center justify-center w-5 h-5 rounded-full bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-400 text-[10px] font-semibold">
              {items.length}
            </span>
          )}
        </div>
        <Link
          href="/items"
          className="flex items-center gap-1 text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-medium"
        >
          View all items <ArrowRight size={12} />
        </Link>
      </div>

      {/* Loading skeleton */}
      {loading && (
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="px-5 py-3.5 flex items-center gap-4">
              <div className="h-4 w-32 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
              <div className="h-4 w-20 bg-slate-100 dark:bg-slate-800 rounded animate-pulse ml-auto" />
            </div>
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && items.length === 0 && (
        <div className="px-5 py-10 text-center">
          <p className="text-sm text-slate-400 dark:text-slate-500">
            All items are sufficiently stocked.
          </p>
        </div>
      )}

      {/* Table */}
      {!loading && items.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                <th className="text-left text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wide px-5 py-2.5">
                  Item
                </th>
                <th className="text-left text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wide px-5 py-2.5">
                  SKU
                </th>
                <th className="text-right text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wide px-5 py-2.5">
                  Qty
                </th>
                <th className="text-right text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wide px-5 py-2.5">
                  Threshold
                </th>
                <th className="text-right text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wide px-5 py-2.5">
                  Status
                </th>
                <th className="px-5 py-2.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {items.map((item) => (
                <tr
                  key={item._id}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                >
                  <td className="px-5 py-3 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {item.name}
                  </td>
                  <td className="px-5 py-3 text-slate-400 dark:text-slate-500 font-mono text-xs whitespace-nowrap">
                    {item.sku}
                  </td>
                  <td className="px-5 py-3 text-right tabular-nums font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {item.quantity}
                  </td>
                  <td className="px-5 py-3 text-right tabular-nums text-slate-400 dark:text-slate-500 whitespace-nowrap">
                    {item.low_stock_threshold}
                  </td>
                  <td className="px-5 py-3 text-right whitespace-nowrap">
                    <StockBadge
                      qty={item.quantity}
                      threshold={item.low_stock_threshold}
                    />
                  </td>
                  <td className="px-5 py-3 text-right whitespace-nowrap">
                    <Link
                      href={`/items/${item._id}`}
                      className="text-indigo-600 dark:text-indigo-400 hover:underline text-xs font-medium"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}