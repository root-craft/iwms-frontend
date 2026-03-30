import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import type { DashboardSummary, Item } from "@/types";

export function useDashboardSummary() {
  return useQuery<DashboardSummary>({
    queryKey: ["dashboard", "summary"],
    queryFn: async () => {
      const { data } = await api.get("/dashboard/summary");
      return data;
    },
  });
}

export function useLowStockItems() {
  return useQuery<Item[]>({
    queryKey: ["items", "low-stock"],
    queryFn: async () => {
      const { data } = await api.get("/items/low-stock");
      return data;
    },
  });
}