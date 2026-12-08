export type StationType = 'main' | 'coffee' | 'fryer' | 'juice';

/**
 * Canonical Coffee Bar / Beverage categories for Kanaf.
 * Routes strictly to the Coffee Bar LAN Thermal Printer.
 */
export const COFFEE_BAR_CATEGORIES = new Set<string>([
  'coffee bar',
  'hot coffee & tea',
  'hot coffee',
  'ice coffee',
  'iced coffee',
  'cold coffee',
  'specialty coffee',
  'espresso bar',
  'mocktail',
  'mocktails',
  'ice cream',
  'cold drinks & water',
  'cold drinks',
  'drinks',
  'beverages',
  'juice',
  'juices',
  'juice bar',
  'shakes',
  'milkshakes',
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
 * Canonical Fryer Bar categories for Kanaf.
 * Routes strictly to the Fryer Bar LAN Thermal Printer.
 */
export const FRYER_BAR_CATEGORIES = new Set<string>([
  'fryer',
  'fryer bar',
  'fried',
  'fries',
  'loaded fries',
  'broast',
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

export function normalizeStationKey(station?: string | null): 'main' | 'coffee' | 'fryer' {
  const s = String(station || '').trim().toLowerCase();
  if (s === 'coffee' || s === 'juice' || s === 'juicebar' || s === 'coffee_bar' || s === 'coffeebar') {
    return 'coffee';
  }
  if (s === 'fryer' || s === 'fryer_bar' || s === 'fryerbar') {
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
): 'main' | 'coffee' | 'fryer' {
  if (!autoRouteStations) return 'main';
  if (!item) return 'main';

  const explicit = String(item.station || '').trim().toLowerCase();
  if (explicit === 'coffee' || explicit === 'juice') return 'coffee';
  if (explicit === 'fryer') return 'fryer';
  if (explicit === 'main') return 'main';

  const cat = String(item.category || '').trim().toLowerCase();
  if (cat && COFFEE_BAR_CATEGORIES.has(cat)) return 'coffee';
  if (cat && FRYER_BAR_CATEGORIES.has(cat)) return 'fryer';

  const reg = String(item.region || '').trim().toLowerCase();
  if (reg === 'coffee bar' || reg === 'beverages' || reg === 'juice bar' || reg === 'drinks' || reg === 'coffee') {
    return 'coffee';
  }
  if (reg === 'fryer bar' || reg === 'fryer' || reg === 'fried') {
    return 'fryer';
  }

  return 'main';
}

export function resolveMenuCatalogStation(
  ticketItem: { id?: string; name?: string; station?: string; category?: string; region?: string },
  menuItems?: { id?: string; name?: string; station?: string; category?: string; region?: string }[],
  autoRouteStations: boolean = true
): 'main' | 'coffee' | 'fryer' {
  if (!autoRouteStations) return 'main';
  if (!ticketItem) return 'main';

  const explicit = String(ticketItem.station || '').trim().toLowerCase();
  if (explicit === 'coffee' || explicit === 'juice') return 'coffee';
  if (explicit === 'fryer') return 'fryer';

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
