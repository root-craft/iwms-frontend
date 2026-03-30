"use client";

import { useEffect, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import type { Item } from "@/types";

interface ItemFormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (values: Omit<Item, "_id">) => void;
  loading?: boolean;
  initial?: Item | null;
}

const empty = {
  name: "",
  sku: "",
  quantity: 0,
  low_stock_threshold: 0,
  description: "",
};

export function ItemFormModal({
  open,
  onClose,
  onSubmit,
  loading,
  initial,
}: ItemFormModalProps) {
  const [form, setForm] = useState(empty);

  useEffect(() => {
    if (open) {
      setForm(
        initial
          ? {
              name: initial.name,
              sku: initial.sku,
              quantity: initial.quantity,
              low_stock_threshold: initial.low_stock_threshold ?? 0,
              description: initial.description ?? "",
            }
          : empty
      );
    }
  }, [open, initial]);

  const isEdit = !!initial;

  function field(key: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit({
      name: form.name.trim(),
      sku: form.sku.trim(),
      quantity: Number(form.quantity),
      low_stock_threshold: Number(form.low_stock_threshold),
      description: form.description.trim() || undefined,
    });
  }

  const inputCls =
    "w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition";

  const labelCls =
    "block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1";

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? "Edit Item" : "Add New Item"}
      description={
        isEdit
          ? "Update the details for this item."
          : "Fill in the details to add a new item to your inventory."
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Name + SKU */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Name *</label>
            <input
              className={inputCls}
              placeholder="e.g. Hydraulic Filter"
              value={form.name}
              onChange={(e) => field("name", e.target.value)}
              required
            />
          </div>
          <div>
            <label className={labelCls}>SKU *</label>
            <input
              className={inputCls}
              placeholder="e.g. HPF-0041"
              value={form.sku}
              onChange={(e) => field("sku", e.target.value)}
              required
            />
          </div>
        </div>

        {/* Quantity + Threshold */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Quantity *</label>
            <input
              type="number"
              min={0}
              className={inputCls}
              value={form.quantity}
              onChange={(e) => field("quantity", e.target.value)}
              required
            />
          </div>
          <div>
            <label className={labelCls}>Low Stock Threshold</label>
            <input
              type="number"
              min={0}
              className={inputCls}
              value={form.low_stock_threshold}
              onChange={(e) => field("low_stock_threshold", e.target.value)}
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <label className={labelCls}>Description</label>
          <textarea
            rows={3}
            className={inputCls + " resize-none"}
            placeholder="Optional notes about this item…"
            value={form.description}
            onChange={(e) => field("description", e.target.value)}
          />
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading || !form.name.trim() || !form.sku.trim()}
            className="px-4 py-2 text-sm font-medium rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition-colors disabled:opacity-60"
          >
            {loading
              ? isEdit
                ? "Saving…"
                : "Adding…"
              : isEdit
              ? "Save Changes"
              : "Add Item"}
          </button>
        </div>
      </form>
    </Modal>
  );
}