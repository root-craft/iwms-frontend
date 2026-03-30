import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import type { StockMovement } from "@/types";

export function useItemMovements(itemId: string) {
  return useQuery<StockMovement[]>({
    queryKey: ["movements", itemId],
    queryFn: async () => {
      const { data } = await api.get(`/movements/${itemId}`);
      return data;
    },
    enabled: !!itemId,
  });
}

export function useAllMovements() {
  return useQuery<StockMovement[]>({
    queryKey: ["movements"],
    queryFn: async () => {
      const { data } = await api.get("/movements");
      return data;
    },
  });
}

export function useCreateMovement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      item_id: string;
      type: "IN" | "OUT" | "ADJUST";
      quantity: number;
      note?: string;
    }) => {
      const { data } = await api.post("/movements", payload);
      if (data.error) throw new Error(data.error);
      return data;
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["movements", variables.item_id] });
      queryClient.invalidateQueries({ queryKey: ["movements"] });
      queryClient.invalidateQueries({ queryKey: ["items", variables.item_id] });
      queryClient.invalidateQueries({ queryKey: ["items"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}