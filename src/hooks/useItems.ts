import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import type { Item } from "@/types";

export function useItems() {
  return useQuery<Item[]>({
    queryKey: ["items"],
    queryFn: async () => {
      const { data } = await api.get("/items");
      return data;
    },
  });
}

export function useSearchItems(query: string) {
  return useQuery<Item[]>({
    queryKey: ["items", "search", query],
    queryFn: async () => {
      if (!query.trim()) {
        const { data } = await api.get("/items");
        return data;
      }
      const { data } = await api.get(`/items/search/${encodeURIComponent(query)}`);
      return data;
    },
    enabled: true,
  });
}

export function useCreateItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (item: Omit<Item, "_id">) => {
      const { data } = await api.post("/items", item);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["items"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useUpdateItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, item }: { id: string; item: Omit<Item, "_id"> }) => {
      const { data } = await api.put(`/items/${id}`, item);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["items"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useDeleteItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.delete(`/items/${id}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["items"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useItem(id: string) {
  return useQuery<Item>({
    queryKey: ["items", id],
    queryFn: async () => {
      const { data } = await api.get(`/items/${id}`);
      return data;
    },
    enabled: !!id,
  });
}