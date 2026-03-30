"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  Package,
  AlertTriangle,
  Hash,
  FileText,
  BarChart2,
} from "lucide-react";
import { useItem } from "@/hooks/useItems";
import { useItemMovements, useCreateMovement } from "@/hooks/useMovements";
import { useUpdateItem, useDeleteItem } from "@/hooks/useItems";
import { RecordMovementModal } from "@/components/movements/RecordMovementModal";
import { MovementHistoryTable } from "@/components/movements/MovementHistoryTable";
import { ItemFormModal } from "@/components/items/ItemFormModal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { cn } from "@/lib/utils";
import type { Item } from "@/types";

function StockBadge({ qty, threshold }: { qty: number; threshold: number }) {
  if (qty === 0)
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-400">
        Out of stock
      </span>
    );
  if (qty <= threshold)
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-400">
        <AlertTriangle size={11} /> Low stock
      </span>
    );
  return (
    <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-400">
      In stock
    </span>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3 py-3 border-b border-slate-100 dark:border-slate-800 last:border-0">
      <div className="p-1.5 rounded-md bg-slate-100 dark:bg-slate-800 mt-0.5 shrink-0">
        <Icon size={13} className="text-slate-500 dark:text-slate-400" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
          {label}
        </p>
        <p className="mt-0.5 text-sm text-slate-900 dark:text-slate-100 break-words">
          {value}
        </p>
      </div>
    </div>
  );
}

export default function ItemDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const { data: item, isLoading: itemLoading } = useItem(id);
  const { data: movements = [], isLoading: movementsLoading } = useItemMovements(id);
  const createMovement = useCreateMovement();
  const updateItem = useUpdateItem();
  const deleteItem = useDeleteItem();

  const [movementOpen, setMovementOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [movementError, setMovementError] = useState("");

  async function handleMovement(values: {
    type: "IN" | "OUT" | "ADJUST";
    quantity: number;
    note?: string;
  }) {
    try {
      setMovementError("");
      await createMovement.mutateAsync({ item_id: id, ...values });
      setMovementOpen(false);
    } catch (e: any) {
      setMovementError(e.message ?? "Something went wrong.");
    }
  }

  async function handleUpdate(values: Omit<Item, "_id">) {
    await updateItem.mutateAsync({ id, item: values });
    setEditOpen(false);
  }

  async function handleDelete() {
    await deleteItem.mutateAsync(id);
    router.push("/items");
  }

  if (itemLoading) {
    return (
      <div className="max-w-5xl mx-auto space-y-4">
        <div className="h-8 w-32 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
        <div className="h-48 bg-slate-100 dark:bg-slate-800 rounded-xl animate-pulse" />
        <div className="h-64 bg-slate-100 dark:bg-slate-800 rounded-xl animate-pulse" />
      </div>
    );
  }

  if (!item || (item as any).error) {
    return (
      <div className="max-w-5xl mx-auto text-center py-20">
        <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
          Item not found
        </p>
        <Link
          href="/items"
          className="mt-3 inline-block text-xs text-indigo-600 dark:text-indigo-400 hover:underline"
        >
          ← Back to Items
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      {/* Back + actions */}
      <div className="flex items-center gap-3">
        <Link
          href="/items"
          className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
        >
          <ArrowLeft size={14} />
          Items
        </Link>
        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={() => setEditOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <Pencil size={13} /> Edit
          </button>
          <button
            onClick={() => setDeleteOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950 transition-colors"
          >
            <Trash2 size={13} /> Delete
          </button>
          <button
            onClick={() => setMovementOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition-colors"
          >
            <Plus size={13} /> Record Movement
          </button>
        </div>
      </div>

      {/* Item header card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950 shrink-0">
              <Package size={22} className="text-indigo-600 dark:text-indigo-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 leading-tight">
                {item.name}
              </h2>
              <p className="mt-0.5 font-mono text-xs text-slate-400 dark:text-slate-500">
                {item.sku}
              </p>
            </div>
          </div>
          <StockBadge qty={item.quantity} threshold={item.low_stock_threshold} />
        </div>

        {/* Stats row */}
        <div className="mt-6 grid grid-cols-3 gap-4">
          {[
            {
              label: "Current Stock",
              value: item.quantity,
              color:
                item.quantity === 0
                  ? "text-red-600 dark:text-red-400"
                  : item.quantity <= item.low_stock_threshold
                    ? "text-amber-600 dark:text-amber-400"
                    : "text-teal-600 dark:text-teal-400",
            },
            {
              label: "Low Stock Threshold",
              value: item.low_stock_threshold,
              color: "text-slate-900 dark:text-slate-100",
            },
            {
              label: "Total Movements",
              value: movements.length,
              color: "text-slate-900 dark:text-slate-100",
            },
          ].map(({ label, value, color }) => (
            <div
              key={label}
              className="bg-slate-50 dark:bg-slate-800/50 rounded-lg px-4 py-3"
            >
              <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
                {label}
              </p>
              <p className={cn("mt-1 text-2xl font-semibold tabular-nums", color)}>
                {value}
              </p>
            </div>
          ))}
        </div>

        {/* Info rows */}
        <div className="mt-5">
          <InfoRow icon={Hash} label="Item ID" value={item._id} />
          <InfoRow
            icon={BarChart2}
            label="Stock level"
            value={
              <span className="tabular-nums">
                {item.quantity} units (threshold: {item.low_stock_threshold})
              </span>
            }
          />
          <InfoRow
            icon={FileText}
            label="Description"
            value={
              item.description ? (
                item.description
              ) : (
                <span className="italic text-slate-400 dark:text-slate-500">
                  No description provided.
                </span>
              )
            }
          />
        </div>
      </div>

      {/* Movement history */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Movement History
          </h3>
          {!movementsLoading && movements.length > 0 && (
            <span className="text-xs text-slate-400 dark:text-slate-500">
              {movements.length} record{movements.length !== 1 ? "s" : ""}
            </span>
          )}
        </div>
        <MovementHistoryTable movements={movements} loading={movementsLoading} />
      </div>

      {/* Modals */}
      <RecordMovementModal
        open={movementOpen}
        onClose={() => { setMovementOpen(false); setMovementError(""); }}
        onSubmit={handleMovement}
        loading={createMovement.isPending}
        itemName={item.name}
        currentQty={item.quantity}
      />
      <ItemFormModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        onSubmit={handleUpdate}
        loading={updateItem.isPending}
        initial={item}
      />
      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        loading={deleteItem.isPending}
        title="Delete Item"
        message={`Are you sure you want to delete "${item.name}"? All movement history for this item will be lost.`}
      />
    </div>
  );
}