export type StationType = 'main' | 'coffee' | 'fryer' | 'none' | 'juice' | 'pizza' | 'burger' | 'bar';

export const STATION_PRINTER_META: Record<
  'main' | 'fryer' | 'coffee' | 'none',
  { label: string; shortLabel: string; ip: string; port: number; color: string; bg: string }
> = {
  main: { label: 'Pizza Printer', shortLabel: 'Pizza', ip: '192.168.10.134', port: 9100, color: '#B91C1C', bg: '#FEE2E2' },
  fryer: { label: 'Burger Printer', shortLabel: 'Burger', ip: '192.168.10.133', port: 9100, color: '#B45309', bg: '#FEF3C7' },
  coffee: { label: 'Bar Printer', shortLabel: 'Bar', ip: '192.168.10.135', port: 9100, color: '#0369A1', bg: '#E0F2FE' },
  none: { label: 'No KOT (Front Desk)', shortLabel: 'No KOT', ip: 'Front Desk Only', port: 0, color: '#475569', bg: '#F1F5F9' },
};

/**
 * Front-desk bakery & sweets categories — billed normally in POS & Accounts, NEVER sent to kitchen KOT printers.
 */
export const NO_KOT_CATEGORIES = new Set<string>([
  'sweets',
  'sweet',
  'cakes',
  'cake',
  'mithai',
  'bakery',
  'front desk',
]);

/**
 * Canonical Bar / Beverage categories for Kanaf.
 * Routes strictly to the Bar LAN Thermal Printer (192.168.10.135:9100).
 */
export const COFFEE_BAR_CATEGORIES = new Set<string>([
  'bar',
  'coffee bar',
  'boba iced teas',
  'boba iced tea',
  'milk boba tea',
  'milk boba teas',
  'boba',
  'hot coffee & tea',
  'hot coffee',
  'ice coffee',
  'iced coffee',
  'cold coffee',
  'frappe cold coffee',
  'ice latte (non-blended)',
  'ice latte',
  'specialty coffee',
  'espresso bar',
  'mocktail',
  'mocktails',
  'ice cream',
  'ice cream shakes',
  'cold drinks & water',
  'cold drinks',
  'drinks',
  'beverages',
  'juice',
  'juices',
  'juice bar',
  'shakes',
  'shake',
  'milkshakes',
  'smoothie',
  'smoothies',
  'tea & coffee',
  'coffee',
  'tea',
  'chai',
  'frappe',
  'frappes',
  'mojito',
  'mojitos',
]);

// Alias preserved for any legacy imports
export const JUICE_BAR_CATEGORIES = COFFEE_BAR_CATEGORIES;

/**
 * Canonical Burger / Fryer / Sandwiches / Dips / Fries / Morning Breakfast categories for Kanaf.
 * Routes strictly to the Burger LAN Thermal Printer (192.168.10.133:9100).
 */
export const FRYER_BAR_CATEGORIES = new Set<string>([
  'burger',
  'burgers',
  'panini',
  'paninis',
  'sandwich',
  'sandwiches',
  'dips',
  'dip',
  'fryer',
  'fryer bar',
  'fried',
  'fried items',
  'fries',
  'loaded fries',
  'morning breakfast',
  'breakfast',
  'wings',
  'chicken wings',
  'tenders',
  'chicken tenders',
  'strips',
  'nuggets',
  'fried chicken',
  'crispy',
  'crispy chicken',
  'deep fry',
  'fried snacks',
  'onion rings',
  'mozzarella sticks',
]);

/**
 * Canonical Pizza / Pasta / Arabian Injected Broast categories for Kanaf.
 * Routes strictly to the Pizza LAN Thermal Printer (192.168.10.134:9100).
 */
export const PIZZA_STATION_CATEGORIES = new Set<string>([
  'pizza',
  'pizzas',
  'pasta',
  'pastas',
  'arabian injected broast',
  'broast',
]);

export function normalizeStationKey(station?: string | null): 'main' | 'coffee' | 'fryer' | 'none' {
  const s = String(station || '').trim().toLowerCase();
  if (s === 'none' || s === 'no_kot' || s === 'nokot' || s === 'front_desk' || s === 'frontdesk' || s === 'desk') {
    return 'none';
  }
  if (s === 'coffee' || s === 'bar' || s === 'juice' || s === 'juicebar' || s === 'coffee_bar' || s === 'coffeebar') {
    return 'coffee';
  }
  if (s === 'fryer' || s === 'burger' || s === 'burgers' || s === 'fryer_bar' || s === 'fryerbar') {
    return 'fryer';
  }
  return 'main';
}

export function resolveItemStation(
  item: {
    id?: string;
    name?: string;
    station?: string;
    category?: string;
    region?: string;
  } | null | undefined,
  autoRouteStations: boolean = true
): 'main' | 'coffee' | 'fryer' | 'none' {
  if (!item) return 'main';

  // Priority 1: Explicit station set in Menu Catalog ALWAYS wins (including 'none' for Front Desk / No KOT!)
  const explicit = String(item.station || '').trim().toLowerCase();
  if (explicit === 'none' || explicit === 'no_kot' || explicit === 'nokot' || explicit === 'front_desk' || explicit === 'desk') return 'none';
  if (!autoRouteStations) return 'main';
  if (explicit === 'coffee' || explicit === 'bar' || explicit === 'juice') return 'coffee';
  if (explicit === 'fryer' || explicit === 'burger') return 'fryer';
  if (explicit === 'main' || explicit === 'pizza') return 'main';

  // Priority 2: Category default routing
  const cat = String(item.category || '').trim().toLowerCase();
  if (cat && NO_KOT_CATEGORIES.has(cat)) return 'none';
  if (cat && PIZZA_STATION_CATEGORIES.has(cat)) return 'main';
  if (cat && FRYER_BAR_CATEGORIES.has(cat)) return 'fryer';
  if (cat && COFFEE_BAR_CATEGORIES.has(cat)) return 'coffee';

  // Priority 3: Region fallback
  const reg = String(item.region || '').trim().toLowerCase();
  if (reg === 'front desk' || reg === 'no kot' || reg === 'bakery' || reg === 'sweets' || reg === 'cakes') {
    return 'none';
  }
  if (reg === 'bar' || reg === 'coffee bar' || reg === 'beverages' || reg === 'juice bar' || reg === 'drinks' || reg === 'coffee') {
    return 'coffee';
  }
  if (reg === 'burger' || reg === 'burgers' || reg === 'fryer bar' || reg === 'fryer' || reg === 'fried') {
    return 'fryer';
  }
  if (reg === 'pizza' || reg === 'pizzas') {
    return 'main';
  }

  return 'main';
}

export function resolveMenuCatalogStation(
  ticketItem: { id?: string; name?: string; station?: string; category?: string; region?: string },
  menuItems?: { id?: string; name?: string; station?: string; category?: string; region?: string }[],
  autoRouteStations: boolean = true
): 'main' | 'coffee' | 'fryer' | 'none' {
  if (!ticketItem) return 'main';

  // Priority 1: Check live Menu Catalog first so any station change in Menu Catalog takes effect immediately
  if (Array.isArray(menuItems) && menuItems.length > 0) {
    const rawId = String(ticketItem.id || '').trim();
    const rawName = String(ticketItem.name || '').trim().toLowerCase();
    const baseName = rawName.includes('(') ? rawName.split('(')[0].trim() : rawName;

    const matched = menuItems.find((m) => {
      if (!m) return false;
      if (rawId && m.id && (m.id === rawId || rawId.startsWith(`${m.id}-`))) return true;
      const mName = String(m.name || '').trim().toLowerCase();
      if (mName && (mName === rawName || mName === baseName)) return true;
      return false;
    });

    if (matched) {
      return resolveItemStation(matched, autoRouteStations);
    }
  }

  return resolveItemStation(ticketItem, autoRouteStations);
}
