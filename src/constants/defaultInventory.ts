import type { InventoryItem } from '../store/opsStore';

/**
 * Kanaf Inventory Categories (clean starter list — 0 initial inventory items)
 */
export const KANAF_INVENTORY_CATEGORIES = [
  'Kitchen Ingredients',
  'Coffee Bar Supplies',
  'Fryer Bar Supplies',
  'Dairy',
  'Beverages',
  'Sauces & Syrups',
  'Spices',
  'Baking & Desserts',
  'Meat & Poultry',
  'Vegetables & Produce',
  'Oil & Ghee',
  'Packaging',
  'Housekeeping',
] as const;

export const KANAF_DEFAULT_INVENTORY: InventoryItem[] = [];

// Legacy symbol aliases kept for internal compatibility across stores
export const SULTAN_INVENTORY_CATEGORIES = KANAF_INVENTORY_CATEGORIES;
export const SULTAN_DEFAULT_INVENTORY = KANAF_DEFAULT_INVENTORY;
