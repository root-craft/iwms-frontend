"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
    ArrowDownCircle,
    ArrowUpCircle,
    SlidersHorizontal,
    Plus,
    ExternalLink,
} from "lucide-react";
import { useAllMovements, useCreateMovement } from "@/hooks/useMovements";
import { useItems } from "@/hooks/useItems";
import { RecordMovementModal } from "@/components/movements/RecordMovementModal";
import type { StockMovement, Item } from "@/types";

const TYPE_CONFIG = {
    IN: {
        label: "Stock In",
        icon: ArrowDownCircle,
        badgeCls:
            "bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300",
    },
    OUT: {
        label: "Stock Out",
        icon: ArrowUpCircle,
        badgeCls: "bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-300",
    },
    ADJUST: {
        label: "Adjust",
        icon: SlidersHorizontal,
        badgeCls:
            "bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300",
    },
} as const;

function formatDate(iso: string) {
    const d = new Date(iso);
    return (
        d.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        }) +
        " · " +
        d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
    );
}

type FilterType = "ALL" | "IN" | "OUT" | "ADJUST";

const FILTER_OPTIONS: { value: FilterType; label: string }[] = [
    { value: "ALL", label: "All" },
    { value: "IN", label: "Stock In" },
    { value: "OUT", label: "Stock Out" },
    { value: "ADJUST", label: "Adjust" },
];

export default function MovementsPage() {
    const { data: movements = [], isLoading: movementsLoading } = useAllMovements();
    const { data: items = [], isLoading: itemsLoading } = useItems();
    const createMovement = useCreateMovement();

    const [filter, setFilter] = useState<FilterType>("ALL");
    const [movementOpen, setMovementOpen] = useState(false);
    const [selectedItemId, setSelectedItemId] = useState("");

    // Build id → item map for name resolution
    const itemMap = useMemo<Record<string, Item>>(() => {
        return items.reduce((acc, item) => {
            acc[item._id] = item;
            return acc;
        }, {} as Record<string, Item>);
    }, [items]);

    const selectedItem = itemMap[selectedItemId];

    const filtered = useMemo(
        () =>
            filter === "ALL"
                ? movements
                : movements.filter((m) => m.type === filter),
        [movements, filter]
    );

    const isLoading = movementsLoading || itemsLoading;

    async function handleMovement(values: {
        type: "IN" | "OUT" | "ADJUST";
        quantity: number;
        note?: string;
    }) {
        await createMovement.mutateAsync({ item_id: selectedItemId, ...values });
        setMovementOpen(false);
        setSelectedItemId("");
    }

    const inputCls =
        "px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition";

    return (
        <div className="max-w-6xl mx-auto space-y-4">
            {/* Toolbar */}
            <div className="flex items-center gap-3 flex-wrap">
                {/* Type filter pills */}
                <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                    {FILTER_OPTIONS.map(({ value, label }) => (
                        <button
                            key={value}
                            onClick={() => setFilter(value)}
                            className={
                                filter === value
                                    ? "px-3 py-1.5 text-xs font-semibold rounded-md bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm transition-colors"
                                    : "px-3 py-1.5 text-xs font-medium rounded-md text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                            }
                        >
                            {label}
                        </button>
                    ))}
                </div>

                {/* Item picker + Record button */}
                <div className="ml-auto flex items-center gap-2">
                    <select
                        value={selectedItemId}
                        onChange={(e) => setSelectedItemId(e.target.value)}
                        className={inputCls + " max-w-[220px]"}
                        disabled={itemsLoading}
                    >
                        <option value="">Select item…</option>
                        {items.map((item) => (
                            <option key={item._id} value={item._id}>
                                {item.name} ({item.sku})
                            </option>
                        ))}
                    </select>
                    <button
                        onClick={() => setMovementOpen(true)}
                        disabled={!selectedItemId}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        <Plus size={16} />
                        Record Movement
                    </button>
                </div>
            </div>

            {/* Table card */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                {/* Loading */}
                {isLoading && (
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {[...Array(6)].map((_, i) => (
                            <div key={i} className="px-5 py-3.5 flex items-center gap-4">
                                <div className="h-4 w-20 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
                                <div className="h-4 w-32 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
                                <div className="h-4 w-12 bg-slate-100 dark:bg-slate-800 rounded animate-pulse ml-auto" />
                            </div>
                        ))}
                    </div>
                )}

                {/* Empty */}
                {!isLoading && filtered.length === 0 && (
                    <div className="py-16 text-center">
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                            {filter === "ALL"
                                ? "No movements recorded yet"
                                : `No "${filter}" movements found`}
                        </p>
                        <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                            {filter === "ALL"
                                ? "Select an item above and record your first movement."
                                : "Try a different filter."}
                        </p>
                    </div>
                )}

                {/* Table */}
                {!isLoading && filtered.length > 0 && (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                                    {[
                                        "Type",
                                        "Item",
                                        "SKU",
                                        "Quantity",
                                        "Note",
                                        "Date",
                                        "",
                                    ].map((h, i) => (
                                        <th
                                            key={i}
                                            className={`text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wide px-5 py-2.5 whitespace-nowrap ${h === "Quantity" || h === "Date"
                                                    ? "text-right"
                                                    : "text-left"
                                                }`}
                                        >
                                            {h}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {filtered.map((m) => {
                                    const cfg =
                                        TYPE_CONFIG[m.type as keyof typeof TYPE_CONFIG] ??
                                        TYPE_CONFIG.ADJUST;
                                    const Icon = cfg.icon;
                                    const item = itemMap[m.item_id];

                                    return (
                                        <tr
                                            key={m._id}
                                            className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group"
                                        >
                                            {/* Type badge */}
                                            <td className="px-5 py-3 whitespace-nowrap">
                                                <span
                                                    className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-medium ${cfg.badgeCls}`}
                                                >
                                                    <Icon size={11} />
                                                    {cfg.label}
                                                </span>
                                            </td>

                                            {/* Item name */}
                                            <td className="px-5 py-3 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                                                {item ? (
                                                    item.name
                                                ) : (
                                                    <span className="text-slate-400 dark:text-slate-500 italic text-xs">
                                                        Unknown item
                                                    </span>
                                                )}
                                            </td>

                                            {/* SKU */}
                                            <td className="px-5 py-3 font-mono text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap">
                                                {item?.sku ?? "—"}
                                            </td>

                                            {/* Quantity */}
                                            <td className="px-5 py-3 text-right tabular-nums font-semibold whitespace-nowrap">
                                                {m.type === "IN" && (
                                                    <span className="text-teal-600 dark:text-teal-400">
                                                        +
                                                    </span>
                                                )}
                                                {m.type === "OUT" && (
                                                    <span className="text-red-600 dark:text-red-400">
                                                        −
                                                    </span>
                                                )}
                                                <span className="text-slate-900 dark:text-slate-100">
                                                    {m.quantity}
                                                </span>
                                            </td>

                                            {/* Note */}
                                            <td className="px-5 py-3 text-slate-500 dark:text-slate-400 max-w-xs truncate">
                                                {m.note ? (
                                                    m.note
                                                ) : (
                                                    <span className="italic text-slate-300 dark:text-slate-600">
                                                        —
                                                    </span>
                                                )}
                                            </td>

                                            {/* Date */}
                                            <td className="px-5 py-3 text-right text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap tabular-nums">
                                                {m.created_at ? formatDate(m.created_at) : "—"}
                                            </td>

                                            {/* Link to item */}
                                            <td className="px-5 py-3 whitespace-nowrap">
                                                {item && (
                                                    <Link
                                                        href={`/items/${item._id}`}
                                                        className="opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1 text-xs text-indigo-600 dark:text-indigo-400 hover:underline"
                                                    >
                                                        <ExternalLink size={11} />
                                                        View
                                                    </Link>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Result count */}
            {!isLoading && filtered.length > 0 && (
                <div className="flex items-center justify-between">
                    <p className="text-xs text-slate-400 dark:text-slate-500">
                        {filtered.length} movement{filtered.length !== 1 ? "s" : ""}
                        {filter !== "ALL" ? ` · filtered by "${filter}"` : ""}
                    </p>
                </div>
            )}

            {/* Record movement modal */}
            {selectedItem && (
                <RecordMovementModal
                    open={movementOpen}
                    onClose={() => {
                        setMovementOpen(false);
                    }}
                    onSubmit={handleMovement}
                    loading={createMovement.isPending}
                    itemName={selectedItem.name}
                    currentQty={selectedItem.quantity}
                />
            )}
        </div>
    );
}