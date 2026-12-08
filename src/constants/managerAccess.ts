import type { RolePermissions } from '../store/roleStore';

type PermKey = keyof RolePermissions;

export interface ManagerRouteRule {
  /** Every listed permission must be granted by Admin for the route to open. */
  requires: PermKey[];
  moduleName: string;
  urduModuleName: string;
}

/**
 * Single source of truth: which Admin-granted permission(s) each Manager screen needs.
 * Used by the manager sidebar/drawer, bottom nav AND the route guard in manager/_layout,
 * so a screen hidden from the menu can never be opened by direct URL either.
 *
 * Routes not listed here (only `/manager/dashboard` and `/manager`) are always open.
 */
export const MANAGER_ROUTE_RULES: Record<string, ManagerRouteRule> = {
  '/manager/pos': { requires: ['canAccessPOS'], moduleName: 'POS Terminal', urduModuleName: '' },
  '/manager/menu': { requires: ['canModifyMenuPrices'], moduleName: 'Menu Catalog', urduModuleName: '' },
  '/manager/app-orders': { requires: ['canAccessFloorPlan'], moduleName: 'App Orders Command', urduModuleName: '' },
  '/menu': { requires: ['canAccessFloorPlan'], moduleName: 'Customer Digital Menu', urduModuleName: '' },
  '/manager/floor-plan': { requires: ['canAccessFloorPlan'], moduleName: 'Floor Plan', urduModuleName: ' ' },
  '/manager/floors': { requires: ['canAccessFloorPlan'], moduleName: 'Floor Command', urduModuleName: ' ' },
  '/manager/shift': { requires: ['canStartCloseShift'], moduleName: 'Live Shift & Cash', urduModuleName: '  ' },
  '/manager/invoices': { requires: ['canAccessInvoices'], moduleName: 'Invoices & Orders', urduModuleName: '  ' },
  '/manager/returns': { requires: ['canProcessReturns'], moduleName: 'Sales Returns & Refunds', urduModuleName: ' ' },
  '/manager/discounts': { requires: ['canAccessDiscounts'], moduleName: 'Events & Discounts', urduModuleName: '  ' },
  '/manager/inventory': { requires: ['canAccessInventory'], moduleName: 'Inventory', urduModuleName: '' },
  '/manager/suppliers': { requires: ['canAccessInventory'], moduleName: 'Suppliers', urduModuleName: '' },
  '/manager/supplier-ledger': { requires: ['canAccessInventory'], moduleName: 'Supplier Ledger', urduModuleName: ' ' },
  '/manager/expenses': { requires: ['canAccessExpenses'], moduleName: 'Live Expenses', urduModuleName: '' },
  '/manager/reports': { requires: ['canAccessReports', 'canViewRevenue'], moduleName: 'Financial Reports', urduModuleName: ' ' },
  '/manager/accounts': { requires: ['canAccessExpenses', 'canViewRevenue'], moduleName: 'Accounts & COA', urduModuleName: '    ' },
  '/manager/damages': { requires: ['canAccessDamages'], moduleName: 'Damage Control', urduModuleName: ' ' },
  '/manager/assets': { requires: ['canAccessAssets'], moduleName: 'Assets & Capex', urduModuleName: ' ' },
  '/manager/playland': { requires: ['canAccessPlayland'], moduleName: 'Playland & Massage Counter', urduModuleName: '    ' },
  '/manager/kitchen-handover': { requires: ['canAccessKitchenHandover'], moduleName: 'Kitchen Handover', urduModuleName: '  ' },
  '/manager/kitchen-returns': { requires: ['canAccessKitchenHandover'], moduleName: 'Kitchen Returns', urduModuleName: ' ' },
  '/manager/recipes': { requires: ['canAccessRecipes'], moduleName: 'Recipe BOM', urduModuleName: '' },
  '/manager/costing': { requires: ['canAccessRecipes', 'canViewCostPrice'], moduleName: 'Dish Costing', urduModuleName: ' ' },
  '/manager/staff': { requires: ['canAccessStaff'], moduleName: 'Staff & HR', urduModuleName: '  ' },
};

/** Finds the rule for a pathname (also matches nested paths like `/manager/inventory/123`). */
export function getManagerRouteRule(pathname: string | null | undefined): ManagerRouteRule | undefined {
  if (!pathname) return undefined;
  const clean = pathname.split('?')[0].replace(/\/+$/, '');
  if (MANAGER_ROUTE_RULES[clean]) return MANAGER_ROUTE_RULES[clean];
  const key = Object.keys(MANAGER_ROUTE_RULES).find((r) => clean.startsWith(r + '/'));
  return key ? MANAGER_ROUTE_RULES[key] : undefined;
}

export function isManagerRouteAllowed(
  pathname: string | null | undefined,
  can: (perm: PermKey) => boolean
): boolean {
  const rule = getManagerRouteRule(pathname);
  if (!rule) return true;
  return rule.requires.every((perm) => can(perm));
}
