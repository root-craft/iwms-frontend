"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  AlertTriangle,
  ChevronRight,
  X,
} from "lucide-react";
import { useSearchItems, useCreateItem, useUpdateItem, useDeleteItem } from "@/hooks/useItems";
import { ItemFormModal } from "@/components/items/ItemFormModal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import type { Item } from "@/types";

function StockBadge({ qty, threshold }: { qty: number; threshold: number }) {
  if (qty === 0)
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-400">
        Out of stock
      </span>
    );
  if (qty <= threshold)
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-400">
        <AlertTriangle size={10} /> Low stock
      </span>
    );
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-400">
      In stock
    </span>
  );
}

export default function ItemsPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query), 300);
    return () => clearTimeout(t);
  }, [query]);

  const { data: items = [], isLoading } = useSearchItems(debouncedQuery);
  const createItem = useCreateItem();
  const updateItem = useUpdateItem();
  const deleteItem = useDeleteItem();

  const [addOpen, setAddOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Item | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Item | null>(null);

  async function handleCreate(values: Omit<Item, "_id">) {
    await createItem.mutateAsync(values);
    setAddOpen(false);
  }

  async function handleUpdate(values: Omit<Item, "_id">) {
    if (!editTarget) return;
    await updateItem.mutateAsync({ id: editTarget._id, item: values });
    setEditTarget(null);
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    await deleteItem.mutateAsync(deleteTarget._id);
    setDeleteTarget(null);
  }

  return (
    <div className="max-w-6xl mx-auto space-y-4">
      {/* Toolbar */}
      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
          />
          <input
            type="text"
            placeholder="Search by name or SKU…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-9 pr-9 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="ml-auto">
          <button
            onClick={() => setAddOpen(true)}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition-colors"
          >
            <Plus size={16} />
            Add Item
          </button>
        </div>
      </div>

      {/* Table card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        {/* Loading skeletons */}
        {isLoading && (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="px-5 py-3.5 flex items-center gap-4">
                <div className="h-4 w-40 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
                <div className="h-4 w-24 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
                <div className="h-4 w-12 bg-slate-100 dark:bg-slate-800 rounded animate-pulse ml-auto" />
              </div>
            ))}
          </div>
        )}

        {/* Empty state */}
        {!isLoading && items.length === 0 && (
          <div className="py-16 text-center">
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
              {debouncedQuery ? `No results for "${debouncedQuery}"` : "No items yet"}
            </p>
            <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
              {debouncedQuery
                ? "Try a different search term."
                : "Click \"Add Item\" to create your first inventory item."}
            </p>
          </div>
        )}

        {/* Table */}
        {!isLoading && items.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                  {["Item", "SKU", "Description", "Qty", "Threshold", "Status", ""].map(
                    (h) => (
                      <th
                        key={h}
                        className="text-left text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wide px-5 py-2.5 whitespace-nowrap"
                      >
                        {h}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {items.map((item) => (
                  <tr
                    key={item._id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group"
                  >
                    <td className="px-5 py-3 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      <Link
                        href={`/items/${item._id}`}
                        className="hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center gap-1"
                      >
                        {item.name}
                        <ChevronRight
                          size={13}
                          className="opacity-0 group-hover:opacity-100 transition-opacity text-indigo-400"
                        />
                      </Link>
                    </td>
                    <td className="px-5 py-3 font-mono text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap">
                      {item.sku}
                    </td>
                    <td className="px-5 py-3 text-slate-500 dark:text-slate-400 max-w-xs truncate">
                      {item.description || (
                        <span className="text-slate-300 dark:text-slate-600 italic">
                          —
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3 tabular-nums font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {item.quantity}
                    </td>
                    <td className="px-5 py-3 tabular-nums text-slate-400 dark:text-slate-500 whitespace-nowrap">
                      {item.low_stock_threshold}
                    </td>
                    <td className="px-5 py-3 whitespace-nowrap">
                      <StockBadge
                        qty={item.quantity}
                        threshold={item.low_stock_threshold}
                      />
                    </td>
                    <td className="px-5 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-1 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => setEditTarget(item)}
                          className="p-1.5 rounded-md text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950 transition-colors"
                          title="Edit"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(item)}
                          className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950 transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Result count */}
      {!isLoading && items.length > 0 && (
        <p className="text-xs text-slate-400 dark:text-slate-500 text-right">
          {items.length} item{items.length !== 1 ? "s" : ""}
          {debouncedQuery ? ` matching "${debouncedQuery}"` : " total"}
        </p>
      )}

      {/* Modals */}
      <ItemFormModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSubmit={handleCreate}
        loading={createItem.isPending}
      />
      <ItemFormModal
        open={!!editTarget}
        onClose={() => setEditTarget(null)}
        onSubmit={handleUpdate}
        loading={updateItem.isPending}
        initial={editTarget}
      />
      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleteItem.isPending}
        title="Delete Item"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
      />
    </div>
  );
}