export interface Item {
  _id: string;
  name: string;
  sku: string;
  quantity: number;
  low_stock_threshold: number;
  description?: string;
}

export interface StockMovement {
  _id: string;
  item_id: string;
  type: "IN" | "OUT" | "ADJUST";
  quantity: number;
  note?: string;
  created_at: string;
}

export interface DashboardSummary {
  total_items: number;
  low_stock_items: number;
  total_quantity: number;
}