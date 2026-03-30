"use client";

import { Package, AlertTriangle, Layers } from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";
import { LowStockTable } from "@/components/dashboard/LowStockTable";
import { useDashboardSummary, useLowStockItems } from "@/hooks/useDashboard";

export default function DashboardPage() {
  const { data: summary, isLoading: summaryLoading } = useDashboardSummary();
  const { data: lowStock = [], isLoading: lowStockLoading } = useLowStockItems();

  const hasLowStock = !lowStockLoading && lowStock.length > 0;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Total Items"
          value={summary?.total_items ?? 0}
          icon={Package}
          iconBg="bg-indigo-50 dark:bg-indigo-950"
          iconColor="text-indigo-600 dark:text-indigo-400"
          trend="Distinct SKUs in catalog"
          trendType="neutral"
          loading={summaryLoading}
        />
        <StatCard
          label="Low Stock Items"
          value={summary?.low_stock_items ?? 0}
          icon={AlertTriangle}
          iconBg={
            hasLowStock
              ? "bg-red-50 dark:bg-red-950"
              : "bg-slate-100 dark:bg-slate-800"
          }
          iconColor={
            hasLowStock
              ? "text-red-600 dark:text-red-400"
              : "text-slate-400 dark:text-slate-500"
          }
          trend={
            hasLowStock
              ? `${lowStock.length} item${lowStock.length > 1 ? "s" : ""} need restocking`
              : "All items sufficiently stocked"
          }
          trendType={hasLowStock ? "danger" : "neutral"}
          loading={summaryLoading}
        />
        <StatCard
          label="Total Quantity"
          value={summary?.total_quantity ?? 0}
          icon={Layers}
          iconBg="bg-teal-50 dark:bg-teal-950"
          iconColor="text-teal-600 dark:text-teal-400"
          trend="Units across all items"
          trendType="neutral"
          loading={summaryLoading}
        />
      </div>

      {/* Low stock alerts table */}
      <LowStockTable items={lowStock} loading={lowStockLoading} />
    </div>
  );
}