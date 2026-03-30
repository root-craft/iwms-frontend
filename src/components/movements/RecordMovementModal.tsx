"use client";

import { useState, useEffect } from "react";
import { Modal } from "@/components/ui/Modal";
import { ArrowDownCircle, ArrowUpCircle, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

type MovementType = "IN" | "OUT" | "ADJUST";

interface RecordMovementModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (values: {
    type: MovementType;
    quantity: number;
    note?: string;
  }) => void;
  loading?: boolean;
  itemName: string;
  currentQty: number;
}

const TYPES: {
  value: MovementType;
  label: string;
  description: string;
  icon: React.ElementType;
  active: string;
  inactive: string;
}[] = [
    {
      value: "IN",
      label: "Stock In",
      description: "Add received units",
      icon: ArrowDownCircle,
      active:
        "border-teal-500 bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300",
      inactive:
        "border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600",
    },
    {
      value: "OUT",
      label: "Stock Out",
      description: "Deduct dispatched units",
      icon: ArrowUpCircle,
      active:
        "border-red-500 bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-300",
      inactive:
        "border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600",
    },
    {
      value: "ADJUST",
      label: "Adjust",
      description: "Set exact quantity",
      icon: SlidersHorizontal,
      active:
        "border-indigo-500 bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300",
      inactive:
        "border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600",
    },
  ];

export function RecordMovementModal({
  open,
  onClose,
  onSubmit,
  loading,
  itemName,
  currentQty,
}: RecordMovementModalProps) {
  const [type, setType] = useState<MovementType>("IN");
  const [quantity, setQuantity] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setType("IN");
      setQuantity("");
      setNote("");
      setError("");
    }
  }, [open]);

  const qty = Number(quantity);

  const preview =
    quantity && !isNaN(qty) && qty > 0
      ? type === "IN"
        ? currentQty + qty
        : type === "OUT"
          ? currentQty - qty
          : qty
      : null;

  const previewInvalid =
    preview !== null && (type === "OUT" ? currentQty - qty < 0 : false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!quantity || isNaN(qty) || qty <= 0) {
      setError("Please enter a valid quantity greater than 0.");
      return;
    }
    if (type === "OUT" && qty > currentQty) {
      setError(`Cannot deduct ${qty} — only ${currentQty} in stock.`);
      return;
    }
    onSubmit({ type, quantity: qty, note: note.trim() || undefined });
  }

  const inputCls =
    "w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition";

  const submitColors: Record<MovementType, string> = {
    IN: "bg-teal-600 hover:bg-teal-700",
    OUT: "bg-red-600 hover:bg-red-700",
    ADJUST: "bg-indigo-600 hover:bg-indigo-700",
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Record Stock Movement"
      description={`Item: ${itemName} · Current qty: ${currentQty}`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Type selector */}
        <div className="grid grid-cols-3 gap-2">
          {TYPES.map(({ value, label, description, icon: Icon, active, inactive }) => (
            <button
              key={value}
              type="button"
              onClick={() => { setType(value); setError(""); }}
              className={cn(
                "flex flex-col items-center gap-1.5 px-3 py-3 rounded-lg border text-center transition-colors",
                type === value ? active : inactive
              )}
            >
              <Icon size={18} />
              <span className="text-xs font-semibold leading-none">{label}</span>
              <span className="text-[10px] leading-tight opacity-70">{description}</span>
            </button>
          ))}
        </div>

        {/* Quantity */}
        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            {type === "ADJUST" ? "Set quantity to" : "Quantity"}
            <span className="text-red-500 ml-0.5">*</span>
          </label>
          <input
            type="number"
            min={1}
            className={inputCls}
            placeholder={type === "ADJUST" ? "Enter new quantity" : "Enter units"}
            value={quantity}
            onChange={(e) => { setQuantity(e.target.value); setError(""); }}
            required
          />

          {/* Live preview */}
          {preview !== null && (
            <p
              className={cn(
                "mt-1.5 text-xs font-medium",
                previewInvalid
                  ? "text-red-600 dark:text-red-400"
                  : "text-slate-500 dark:text-slate-400"
              )}
            >
              {previewInvalid
                ? `Insufficient stock — would result in ${preview} units`
                : `New quantity will be → ${preview}`}
            </p>
          )}
        </div>

        {/* Note */}
        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            Note <span className="text-slate-400 font-normal">(optional)</span>
          </label>
          <input
            type="text"
            className={inputCls}
            placeholder="e.g. Received from supplier, PO #1042"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>

        {/* Inline error */}
        {error && (
          <p className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-900 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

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
            disabled={loading || previewInvalid}
            className={cn(
              "px-4 py-2 text-sm font-medium rounded-lg text-white transition-colors disabled:opacity-60",
              submitColors[type]
            )}
          >
            {loading ? "Recording…" : "Record Movement"}
          </button>
        </div>
      </form>
    </Modal>
  );
}