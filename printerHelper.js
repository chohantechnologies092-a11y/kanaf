const fs = require('fs');
const path = require('path');
const net = require('net');
const { execFile } = require('child_process');

const RAW_PRINTER_EXE = path.join(__dirname, 'bin', 'RawPrinter.exe');
const DEFAULT_THERMAL_PRINTER = 'POS-80';
const ESCPOS_SULTAN_LOGO_BUF = Buffer.from('HXYwABUA4gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB/AAAAAAAAAAAAAAAAAAAAAAAAAD///gAAAAAAAAAAAAAAAAAAAAAAB////+AAAAAAAAAAAAAAAAAAAAAAP/////wAAAAAAAAAAAAAAAAAAAAA/+AAB/+AAAAAAAAAAAAAAAAAAAAD/gAAAD/gAAAAAAAAAAAAAAAAAAAP8AAAAAf4AAAAAAAAAAAAAAAAAAA/gB//+AH+AAAAAAAAAAAAAAAAAAD+AP///wA/AAAAAAAAAAAAAAAAAAP4B/////APwAAAAAAAAAAAAAAAAAfgP/wAP/wH4AAAAAAAAAAAAAAAAA+A/4AAAf8B+AAAAAAAAAAAAAAAAD8D/AAAAD/A/AAAAAAAAAAAAAAAAHwP4AAAAAfwPgAAAAAAAAAAAAAAAPgfgAAAAAH8HwAAAAAAAAAAAAAAAfB+AAAA/AB+D4AAAAAAAAAAAAAAA+D4AAAB/gAfg8AAAAAAAAAAAAAAB8HwAAADngAPweAAAAAAAAAAAAAAD4fAAH4GNgAP4PAAAAAAAAAAAAAAHw+AAP+GZgGH8HgAAAAAAAAAAAAAPh8AAOHMZgOH+DwAAAAAAAAAAAAAPD4AAfDMzAMHPD4AAAAAAAAAAAAAeH4AAbhnnAcHnh4AAAAAAAAAAAAA8P4AAZxn+AcDnw8AAAAAAAAAAAAA4fcAAM8z4AcDj4eAAAAAAAAAAAAB4ecAAMMwAAcDh4eAAAAAAAAAAAADw8MCAOHwAAcHA8PAAAAAAAAAAAADh4MDAHDh+AcHA+HgAAAAAAAAAAAHh4ODADzn/AcHA/HgAAAAAAAAAAAPDwfBgB/PHgcPA/DwAAAAAAAAAAAPHwfBgAecfgOOI/hwAAAAAAAAAAAOHwfhgAAY5gOeY7h4AAAAAAAAAAAeP4bhwAAwxgPcY7w4AAAAAAAAAAAcOY5xwAAxhgHo5548AAAAAAAAAAA8eY5wwABxjgDh5x48AAAAAAAAAAA4cYZwxABjjADxzw4cAAAAAAAAAAB48Yc4xAB/HAB5jh8eAAAAAAAAAAB44ccwxgA8eAM9nh8OAAAAAAAAAABw4cfxxgA/8AccPD+OAAAAAAAAAABx4MPzxgAfwA8eeD+PAAAAAAAAAADhyOH35gAAAB4MeHuHAAAAAAAAAADhyPzn5gAAADxg8PPHAAAAAAAAAADjzH5u5gAAAHjx4eHHAAAAAAAAAAHjjH8O5gAAAHHjwcHHgAAAAAAAAAHjhneM5gAAAPHHg8HDgAAAAAAAAAHDhnPc5gAAAOOHI4HjgAAAAAAAAAHHhzncxiAAAceOY4HjgAAAAAAAAAHHAzj/zjAAAccec4DjgAAAAAAAAAHHA5zvnjAAAcYcc4DjwAAAAAAAAAPHAZ/vvjAAAcYcc8DjwAAAAAAAAAPHAc/vfjAAAYY8OcDjwAAAAAAAAAPHAOPs/jAAAcY4OeDjwAAAAAAAAAOHAH7g7jAAAcY4OODhwAAAAAAAAAOHCH+BznAAAcY4OPDhwAAAAAAAAAOHBD/BznAAAcI4OPDhwAAAAAAAAAOHBjnhjmAAAOM4MPDhwAAAAAAAAAOHBjjznGAAAPA8MODhwAAAAAAAAAOHAxxznOAAAHAcYODhwAAAAAAAAAOHA547uOAAADgcQMDhwAAAAAAAAAOHAY8Z++AAABgOAYDhwAAAAAAAAAOHAcf99+AAAAAPAADgAAAAAAAAAAOHAOP9z+AAP//////gAAAAAAAAAAOHAHD8HuAYf//////wAAAAAAAAAAOHAD/APOA4f//////x4AAAAAAAAAOHAB/gOOB4eAAAAAD/+AAAAAAAAAOHAB/4McD4cAAAAAB//gAAAAAAAAOHABx8ccH4cAAAAAB//gAAAAAAAAOHAA4eccP4cwAAAAB8DwAAAAAAAAOHAA8Oc4e4c4AAAAB4B4AAAAAAAAOHAAeHd4c4c4AAAABwh4AAAAAAAAOHAAPH/w84c4AAAADxw4AAAAAAAAOHAAHz/h44c4AAAADxw4AAAAAAAAOHAAD//Bw4eYAAAADxx4AAAAAAAAOHAAA/8Dw4eYAAAADhx4AAAAAAAAOHAAAH4Dg4eYAAAADhxwAAAAAAAAOHAAAA8Dg4OcAAAADhjwAAAAAAAAOHf8AA8HA4OcAAAADhHgAAAAAAAAOHP/wAcHA4OcAAAADgPgAAAAAAAAOHH/8AcHI4OMAAAAHgfAAAAAAAAAOHDz/AeOY4PMAAAAHh+AAAAAAAAAOHDwfwOOZwHOAAAAHD8AAAAAAAAAOHB4H4OOZwHGAAAAHPwAAAAAAAAAOHA8B+POxwHmAAAAP/gAAAAAAAAAOHAcAfHOxwDgAAAAP+AAAAAAAAAAOHAeAPnOzgDwAAAAf4AAAAAAAAAAOHAPDH3MzgBxwAAAfgAAAAAAAAAAOHAHjh7tngB4wAAA+BwAAAAAAAAAOHADw4//nAA8YAAB8BwAAAAAAAAAOHAB4cf/vAAeAAAD4BwAAAAAAAAAOHAA8PP/uAAfAAAHxhwAAAAAAAAAOHAAeDv/8AAPwAAPjhwAAAAAAAAAOHAAPh3/8AAD8AA/DhwAAAAAAAAAOHAAH4//4AAB/AH8DhwAAAAAAAAAOHAAB+P/wAAAf////hwAAAAAAAAAOHAAA/v/wAAA/////hwAAAAAAAAAOH+AAP//gAA//////hwAAAAAAAAAOH/8AD//AAP///AD/hwAAAAAAAAAOH//gAP/AB//AAAADhwAAAAAAAAAOHD/8AA/AP/gAAAADhwAAAAAAAAAOHAP/AAHB/4AAAAA/hwAAAAAAAAAOHAA/wAHn/AAAAP//hwAAAAAAAAAPHAAP8AD/4AAAP///hwAAAAAAAAAPHAAB+AD/AAAD////jwAAAAAAAAAPHAAA/gH8AAAf/8ADjwAAAAAAAAAPHgAAPwfwAAD/4AADjwAAAAAAAAAHH8AAD9/AAAf+AAAHjwAAAAAAAAAHH/gAA/8AAD/wAAB/jgAAAAAAAAAHD/4AAfwIAP8AAA//jgAAAAAAAAAHDn+AAfg4A/wAAH//jgAAAAAAAAAHjg/AB+DgD+AAAf/HDgAAAAAAAAAHjgPwD4PAP4AAD/wHHgAAAAAAAAADjwH4Hw8AfgAAP+APHAAAAAAAAAADhwB+fhwB+AAA/wAPHAAAAAAAAAADhwAf+HgD8AAD+AB+HAAAAAAAAAADx4AP8PAPwwAP4AP+PAAAAAAAAAABw4AH4cAfDgAfgA/+OAAAAAAAAAABw4AHx4A+HAB+AD/8OAAAAAAAAAAB48APjwD4eAH4AP88eAAAAAAAAAAA4cAfHgHw4APwAfg4cAAAAAAAAAAA8eA8OAPjwAfAB+B48AAAAAAAAAAAcOB4cAfHgB+AD8Bw8AAAAAAAAAAAePD44A8OAD4AHwDw4AAAAAAAAAAAeHHxwB4cAHwAPgDh4AAAAAAAAAAAPHnhgDw4APgAeAHhwAAAAAAAAAAAHD/DAHhwAeAB8APDwAAAAAAAAAAAHh+GAPDgA8AD4APHgAAAAAAAAAAADh8EAeHAB4AHwAeHgAAAAAAAAAAADw8AA8OADwAHgA8PAAAAAAAAAAAAB4eAB4cAHgAPEB4eAAAAAAAAAAAAB4fAB44APAAeMD4eAAAAAAAAAAAAA8PgDxwAeEA8YHw8AAAAAAAAAAAAAeHwHjgA8MB44Ph4AAAAAAAAAAAAAPD4PDAB4YB5wfD4AAAAAAAAAAAAAPh8OGAB4wDxg+DwAAAAAAAAAAAAAHw+eMADxgDjB8HgAAAAAAAAAAAAAD4f8AAHjgHiD4PAAAAAAAAAAAAAAB8H4AAHHAPAPweAAAAAAAAAAAAAAA+D8AAPGAPAfB8AAAAAAAAAAAAAAAfB+AAeMAeB+D4AAAAAAAAAAAAAAAPgfgAcMAeH8HwAAAAAAAAAAAAAAAHwP4A8YAcfwPgAAAAAAAAAAAAAAAD8D/A4AA9/A/AAAAAAAAAAAAAAAAA+A/54AA/8B8AAAAAAAAAAAAAAAAAfgP/4AP/wH4AAAAAAAAAAAAAAAAAP4B/////APwAAAAAAAAAAAAAAAAAD+Af///4A/AAAAAAAAAAAAAAAAAAA/gA//+AH+AAAAAAAAAAAAAAAAAAAf8AAAAAf4AAAAAAAAAAAAAAAAAAAH/AAAAD/gAAAAAAAAAAAAAAAAAAAA/+AAB/+AAAAAAAAAAAAAAAAAAAAAP/////wAAAAAAAAAAAAAAAAAAAAAB////+AAAAAAAAAAAAAAAAAAAAAAAH///gAAAAAAAAAAAAAAAAAAAAAAAAD/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//wB+AAAAAAAAAAAAAAAAA/gAAAAf/AH/gAAAAAAAAAAAAAAAB3wAAAAP/AP/wAAAAAAAAAAAAAAADD4AAAAP+Af/wAAAAAAAAAAAAAAAHH4AAAAP+A5/4AAAAAAAAAAAAAAAGP4AAAAP+Bh/4AAAAAAAAAAAAAAAGf4AAAAP+BB/4AAAAAAAAAAAAAAAHf4AAAAP+DB/4AAAAAAAAAAAAAAAHPwAAAAP+GD/wAAAAAAAAAAAAAAAHjAAAAAP+OD/wAAAAAAAAAAAAAAAH4AAAAAP+OD/gD/8AABwH8AAf/gAH/gAAAAP+fB/Afx/gAPwf/AH+P8AH/AAAAAP+fAMB/AfwB/w//gP4D+AH/AAAAAP+/gAD+Af4D/z//gf4D/AH+AAAAAP//wAD+Af8B/3H/gfwD/gH+AAAAAP//wAH+A/8B/8B/w/4H/wH+AAAAAP//4AH/Bv+A/4B/wf8O/wH+AAAAAP//4AD/jn+A/wB/wf8c/wH+AAAAAP//8AB+PH+A/wB/wP54/wH+AAAAAP+/8AAA+H+A/wB/wBHw/wH+AAAAAP+f+AAD8H+A/wB/wAfg/4H+AAAAAP+f/AAP4H+A/wB/wB/A/4H+AAAAAP+P/AAfwH+A/wB/wD+A/4H+AAAAAP+P/gB/gH+A/wB/wP8A/4H+AAAAAP+H/gD/AH+A/wB/wP4A/4H+AAAAAP+H/wD/AH+A/wB/wf4A/4H+AAAAAP+D/wH/AH+A/wB/wf4A/4H+AAAAAP+D/4H+AH+A/wB/w/4A/4H+AAAAAP+B/8H+AH+A/wB/w/4A/4H+AAAAAP+A/8H/AP+A/wB/w/4A/4H+AAAAAP+A/+H/AP+A/wB/w/4B/4H+AAAAAP+Af+H/gf+B/wB/wf8D/4H+AAAAAP+Af/D/w3+B/wA/wf+G/4H/AAAAAf/AP/h//n/B/wA/wP/8/4P/AAAAAf/gP/w//D/j/gAf4H/4f8P/gAAAA//gH/4P8B/j/AAP8B/gP+f/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=', 'base64');

/**
 * Canonical Juice Bar / Beverage categories.
 * Items in these categories ALWAYS route strictly to the Juice Bar station & printer.
 * Front-desk bakery & sweets categories — billed normally, NEVER sent to kitchen KOT printers.
 */
const NO_KOT_CATEGORIES = new Set([
  'sweets',
  'sweet',
  'cakes',
  'cake',
  'mithai',
  'bakery',
  'front desk',
]);

/**
 * Canonical Bar / Beverage categories.
 * Items in these categories ALWAYS route strictly to the Bar station & printer (.31).
 */
const COFFEE_BAR_CATEGORIES = new Set([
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

const FRYER_BAR_CATEGORIES = new Set([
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
  'broast',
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

const PIZZA_STATION_CATEGORIES = new Set([
  'pizza',
  'pizzas',
  'pasta',
  'pastas',
  'arabian injected broast',
  'broast',
]);

function normalizeStationKey(station) {
  const s = String(station || '').trim().toLowerCase();
  if (s === 'none' || s === 'no_kot' || s === 'nokot' || s === 'front_desk' || s === 'frontdesk' || s === 'desk') return 'none';
  if (s === 'coffee' || s === 'bar' || s === 'juice' || s === 'juicebar' || s === 'coffee_bar' || s === 'coffeebar') return 'coffee';
  if (s === 'fryer' || s === 'burger' || s === 'burgers' || s === 'fryer_bar' || s === 'fryerbar') return 'fryer';
  return 'main';
}

function resolveSingleItemExplicitOrCategory(target) {
  if (!target) return null;
  // Priority 1: Explicit station set in Menu Catalog ALWAYS wins (so owner can reassign any item to Bar/Burger/Pizza)
  // Priority 1: Explicit station set in Menu Catalog ALWAYS wins (including 'none' for Sweets/Cakes Front Desk!)
  const explicit = String(target.station || '').trim().toLowerCase();
  if (explicit === 'none' || explicit === 'no_kot' || explicit === 'nokot' || explicit === 'front_desk' || explicit === 'desk') return 'none';
  if (explicit === 'coffee' || explicit === 'bar' || explicit === 'juice') return 'coffee';
  if (explicit === 'fryer' || explicit === 'burger') return 'fryer';
  if (explicit === 'main' || explicit === 'pizza') return 'main';

  // Priority 2: Category default
  const cat = String(target.category || '').trim().toLowerCase();
  if (cat && NO_KOT_CATEGORIES.has(cat)) return 'none';
  if (cat && PIZZA_STATION_CATEGORIES.has(cat)) return 'main';
  if (cat && FRYER_BAR_CATEGORIES.has(cat)) return 'fryer';
  if (cat && COFFEE_BAR_CATEGORIES.has(cat)) return 'coffee';
  if (cat && FRYER_BAR_CATEGORIES.has(cat)) return 'fryer';
  if (cat && PIZZA_STATION_CATEGORIES.has(cat)) return 'main';

  // Priority 3: Region fallback
  const reg = String(target.region || '').trim().toLowerCase();
  if (reg === 'front desk' || reg === 'no kot' || reg === 'bakery' || reg === 'sweets' || reg === 'cakes') return 'none';
  if (reg === 'bar' || reg === 'coffee bar' || reg === 'beverages' || reg === 'juice bar' || reg === 'drinks' || reg === 'coffee') return 'coffee';
  if (reg === 'burger' || reg === 'burgers' || reg === 'fryer bar' || reg === 'fryer' || reg === 'fried') return 'fryer';
  if (reg === 'pizza' || reg === 'pizzas') return 'main';
  return null;
}

/**
 * Resolve the canonical station ('main' [Pizza] | 'coffee' [Bar] | 'fryer' [Burger]) for a menu or ticket item.
 * Live Menu Catalog ALWAYS takes highest priority so any station change in Menu Catalog takes effect immediately!
 */
function resolveItemStation(item, menuItems = [], autoRouteStations = true) {
  if (!autoRouteStations) return 'main';
  if (!item) return 'main';

  if (Array.isArray(menuItems) && menuItems.length > 0) {
    const rawId = String(item.id || '').trim();
    const rawName = String(item.name || '').trim().toLowerCase();
    const baseName = rawName.includes('(') ? rawName.split('(')[0].trim() : rawName;

    const matched = menuItems.find((m) => {
      if (!m) return false;
      if (rawId && m.id && (m.id === rawId || rawId.startsWith(`${m.id}-`))) return true;
      const mName = String(m.name || '').trim().toLowerCase();
      if (mName && (mName === rawName || mName === baseName)) return true;
      return false;
    });

    if (matched) {
      const fromCatalog = resolveSingleItemExplicitOrCategory(matched);
      if (fromCatalog) return fromCatalog;
    }
  }

  const fromTicketItem = resolveSingleItemExplicitOrCategory(item);
  if (fromTicketItem) return fromTicketItem;

  return normalizeStationKey(item.station);
}

/**
 * Normalize every item's station on a ticket & compute accurate station presence
 * across Kitchen ('main'), Coffee Bar ('coffee'), and Fryer Bar ('fryer').
 */
function normalizeTicketStations(ticket, menuItems = [], autoRouteStations = true) {
  if (!ticket || !Array.isArray(ticket.items)) {
    return {
      hasMain: false,
      hasCoffee: false,
      hasFryer: false,
      hasJuice: false,
      mainItems: [],
      coffeeItems: [],
      fryerItems: [],
      juiceItems: [],
    };
  }

  const mainItems = [];
  const coffeeItems = [];
  const fryerItems = [];
  const noKotItems = [];

  for (const it of ticket.items) {
    if (!it) continue;
    const resolved = resolveItemStation(it, menuItems, autoRouteStations);
    it.station = resolved;
    if (resolved === 'coffee') {
      if (resolved === 'none') {
        noKotItems.push(it);
      } else if (resolved === 'coffee') {
        coffeeItems.push(it);
      } else if (resolved === 'fryer') {
        fryerItems.push(it);
      } else {
        mainItems.push(it);
      }
    }

    const hasMain = mainItems.length > 0;
    const hasCoffee = coffeeItems.length > 0;
    const hasFryer = fryerItems.length > 0;

    const prevStatuses = ticket.stationStatuses || {};
    const fallbackStatus = ticket.status || 'pending';
    const STATUS_RANK = { pending: 0, cooking: 1, ready: 2, served: 3 };
    const deriveStationFromItems = (itemsList) => {
      if (!Array.isArray(itemsList) || itemsList.length === 0) return fallbackStatus;
      if (itemsList.every((it) => it && (it.itemStatus === 'served'))) return 'served';
      if (itemsList.every((it) => it && (it.itemStatus === 'ready' || it.itemStatus === 'served' || it.completed))) return 'ready';
      if (itemsList.some((it) => it && (it.itemStatus === 'cooking' || it.itemStatus === 'ready' || it.itemStatus === 'served' || it.completed))) return 'cooking';
      return fallbackStatus;
    };
    const pickHigherStatus = (a, b) => {
      const rA = a && STATUS_RANK[a] !== undefined ? STATUS_RANK[a] : -1;
      const rB = b && STATUS_RANK[b] !== undefined ? STATUS_RANK[b] : -1;
      return rA >= rB ? (a || b || 'pending') : (b || a || 'pending');
    };
    const nextStatuses = {};
    if (hasMain) {
      nextStatuses.main = pickHigherStatus(prevStatuses.main, deriveStationFromItems(mainItems));
    }
    if (hasCoffee) {
      nextStatuses.coffee = pickHigherStatus(prevStatuses.coffee || prevStatuses.juice, deriveStationFromItems(coffeeItems));
    }
    if (hasFryer) {
      nextStatuses.fryer = pickHigherStatus(prevStatuses.fryer, deriveStationFromItems(fryerItems));
    }
    ticket.stationStatuses = nextStatuses;

    const activeVals = Object.values(nextStatuses).filter(Boolean);
    if (activeVals.length > 0) {
      if (activeVals.every((s) => s === 'served')) {
        ticket.status = 'served';
      } else if (activeVals.every((s) => s === 'ready' || s === 'served')) {
        ticket.status = 'ready';
        if (!ticket.readyAt) ticket.readyAt = Date.now();
      } else if (activeVals.some((s) => s === 'cooking' || s === 'ready' || s === 'served')) {
        if (ticket.status === 'pending') ticket.status = 'cooking';
      }
    }

    return {
      hasMain,
      hasCoffee,
      hasFryer,
      hasJuice: hasCoffee,
      hasNoKot: noKotItems.length > 0,
      mainItems,
      coffeeItems,
      fryerItems,
      juiceItems: coffeeItems,
      noKotItems,
    };
  }

  /**
   * Filter ticket items strictly for a specific station ('main' | 'coffee' | 'fryer' | 'all').
   * Front-desk items (`station: 'none'`, e.g. Sweets & Cakes) are ALWAYS excluded from KOT slips!
   */
  function filterItemsForStation(items, station = 'all') {
    const list = Array.isArray(items) ? items : [];
    if (station === 'all') return list;
    if (station === 'all') {
      return list.filter((i) => normalizeStationKey(i?.station) !== 'none');
    }
    const norm = normalizeStationKey(station);
    if (norm === 'none') return [];
    return list.filter((i) => normalizeStationKey(i?.station) === norm);
  }

  /**
   * Format a ticket into ESC/POS binary buffer for 80mm thermal printers.
   * Returns null if there are ZERO items matching the requested station (prevents cross-station slip leaks).
   */
  function sanitizeThermalAscii(text) {
    return String(text || '')
      .replace(/[\u2022\u00B7]/g, '-')
      .replace(/[\u2013\u2014]/g, '-')
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/[^\x20-\x7E]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function wrapThermalText(text, maxChars = 36) {
    const clean = sanitizeThermalAscii(text);
    if (!clean) return [''];
    if (clean.length <= maxChars) return [clean];
    const words = clean.split(' ');
    const lines = [];
    let cur = '';
    for (const w of words) {
      if (!cur) {
        cur = w.length > maxChars ? w.slice(0, maxChars) : w;
      } else if (cur.length + 1 + w.length <= maxChars) {
        cur += ' ' + w;
      } else {
        lines.push(cur);
        cur = w.length > maxChars ? w.slice(0, maxChars) : w;
      }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function cleanOrderTakerDisplayName(ticket) {
    const raw = String(ticket?.orderTakenBy || ticket?.server || 'Staff').trim();
    // Strip any accidental customer suffix like "Sharjeel • Ali" while keeping clean staff name
    const beforeBullet = raw.includes('•') ? raw.split('•')[0].trim() : raw;
    return beforeBullet
      .replace(/\s*\((pos|staff)\)\s*$/i, '')
      .trim()
      .substring(0, 24) || 'Staff';
  }

  function buildEscPosKotBuffer(ticket, station = 'all') {
    const items = Array.isArray(ticket?.items) ? ticket.items : [];
    const activeItems = filterItemsForStation(items, station);

    // STRICT STATION ISOLATION: Never print an empty slip or fall back to other station's items!
    if (activeItems.length === 0) {
      return null;
    }

    const esc = '\x1b';
    const gs = '\x1d';
    const parts = [];

    // Init printer: pure universal ESC @ reset so EVERY 80mm POS-80 head (512-dot or 576-dot) uses its
    // own native full printable width (never rejected by non-standard GS L / GS W firmware limits!).
    // ESC a 1 centers all headers across the true full 80mm roll; left-aligned body lines use a 2-space indent.
    parts.push(Buffer.from(esc + '@', 'ascii'));
    parts.push(Buffer.from(esc + 'M\x00', 'ascii')); // Font A (12x24 crisp bitmap)
    parts.push(Buffer.from(esc + 'E\x01', 'ascii')); // Emphasized ON
    parts.push(Buffer.from(esc + 'G\x01', 'ascii')); // Double-strike ON

    const isMinus = !!(
      ticket.isMinusKot ||
      ticket.kotType === 'MINUS' ||
      String(ticket.id || '').toUpperCase().startsWith('MINUS') ||
      String(ticket.id || '').toUpperCase().startsWith('CANCEL')
    );
    const isAdd = !isMinus && !!(ticket.isAddOn || ticket.kotType === 'ADD');
    const isDuplicate = !!(ticket.isDuplicate || ticket.isReprint);

    const kotId = String(ticket.id || 'N/A').toUpperCase().substring(0, 14);
    const normStation = station === 'all' ? 'all' : normalizeStationKey(station);
    const stationSeq =
      normStation === 'coffee'
        ? Number(ticket.coffeeKotSeq || ticket.juiceKotSeq || 0)
        : normStation === 'fryer'
          ? Number(ticket.fryerKotSeq || 0)
          : Number(ticket.kitchenKotSeq || 0);
    const unifiedSeq = Number(ticket.unifiedOrderSeq || stationSeq || 0);
    const seqToken = unifiedSeq > 0 ? `${unifiedSeq}` : kotId.replace(/^(KOT|MINUS|CANCEL)-?/i, '');
    const invoiceLabel = ticket.invoiceNumber
      ? String(ticket.invoiceNumber)
      : (unifiedSeq > 0 ? `INV-${unifiedSeq}` : `INV-${seqToken}`);
    const kotHeading = isMinus
      ? `CANCEL KOT #${seqToken}`
      : isAdd
        ? `ADD KOT #${seqToken}`
        : `KOT #${seqToken}`;

    const tableText = String(ticket.tableName || ticket.tableId || 'Takeaway')
      .replace(/\s*\(Add-on\s*#\d+\)\s*/i, '')
      .toUpperCase()
      .substring(0, 28);
    const orderTakerName = cleanOrderTakerDisplayName(ticket);
    const totalQty = activeItems.reduce((sum, it) => sum + (it?.qty || 1), 0);

    // Center: Station Title
    parts.push(Buffer.from(esc + 'a\x01', 'ascii')); // Align center
    if (isDuplicate) {
      parts.push(Buffer.from(gs + 'B\x01', 'ascii')); // White-on-Black Reverse Print ON
      parts.push(Buffer.from(esc + '!\x38', 'ascii')); // Double-Width + Double-Height + Bold
      parts.push(Buffer.from('  *** DUPLICATE ***  \n', 'ascii'));
      parts.push(Buffer.from(gs + 'B\x00', 'ascii')); // Reverse Print OFF
      parts.push(Buffer.from(esc + '!\x18', 'ascii'));
      parts.push(Buffer.from('*** REPRINT COPY ***\n', 'ascii'));
    }
    parts.push(Buffer.from(esc + '!\x18', 'ascii')); // Double-height + Bold
    let stationTitle = 'KANAF KOT';
    if (normStation === 'coffee') stationTitle = 'BAR KOT';
    else if (normStation === 'fryer') stationTitle = 'BURGER KOT';
    else if (normStation === 'main') stationTitle = 'PIZZA KOT';
    parts.push(Buffer.from(stationTitle + '\n', 'ascii'));

    // Prominent High-Contrast Action Banner for ITEM ADDED / ITEM CANCELLED
    if (isMinus) {
      parts.push(Buffer.from(gs + 'B\x01', 'ascii')); // White-on-Black Reverse Print ON
      parts.push(Buffer.from(esc + '!\x38', 'ascii')); // Double-Width + Double-Height + Bold
      parts.push(Buffer.from(' ITEM CANCELLED \n', 'ascii'));
      parts.push(Buffer.from(gs + 'B\x00', 'ascii')); // Reverse Print OFF
      parts.push(Buffer.from(esc + '!\x18', 'ascii'));
      parts.push(Buffer.from('*** DO NOT PREPARE ***\n', 'ascii'));
    } else if (isAdd) {
      parts.push(Buffer.from(gs + 'B\x01', 'ascii')); // White-on-Black Reverse Print ON
      parts.push(Buffer.from(esc + '!\x38', 'ascii')); // Double-Width + Double-Height + Bold
      parts.push(Buffer.from(' + ITEM ADDED + \n', 'ascii'));
      parts.push(Buffer.from(gs + 'B\x00', 'ascii')); // Reverse Print OFF
      parts.push(Buffer.from(esc + '!\x18', 'ascii'));
      parts.push(Buffer.from(`ROUND #${ticket.roundNumber || 2} (ADD-ON ORDER)\n`, 'ascii'));
    } else {
      parts.push(Buffer.from(esc + '!\x08', 'ascii'));
      parts.push(Buffer.from('--- NEW ORDER ---\n', 'ascii'));
    }

    parts.push(Buffer.from(esc + '!\x08', 'ascii'));
    parts.push(Buffer.from('========================================\n', 'ascii'));

    // 1. BARA SA (HUGE): KOT Number (Double-Width + Double-Height + Bold)
    parts.push(Buffer.from(esc + '!\x38', 'ascii'));
    parts.push(Buffer.from(`${kotHeading}\n`, 'ascii'));

    // 2. LARGE: Table / Takeaway Name (Double-Height + Bold)
    parts.push(Buffer.from(esc + '!\x18', 'ascii'));
    parts.push(Buffer.from(`TABLE: ${tableText}\n`, 'ascii'));

    parts.push(Buffer.from(esc + '!\x08', 'ascii'));
    parts.push(Buffer.from('----------------------------------------\n', 'ascii'));

    // 3. MEDIUM PROMINENT: Invoice No & Order Taker (2-space indent for balanced centering on all 80mm rolls)
    parts.push(Buffer.from(esc + 'a\x00', 'ascii')); // Align left
    parts.push(Buffer.from(esc + '!\x18', 'ascii')); // Medium-Large Double-Height + Bold
    parts.push(Buffer.from(`  INVOICE : ${invoiceLabel}\n`, 'ascii'));
    parts.push(Buffer.from(`  TAKER   : ${orderTakerName}\n`, 'ascii'));
    if (isDuplicate) {
      parts.push(Buffer.from(`  COPY    : DUPLICATE (REPRINT)\n`, 'ascii'));
    }
    if (isAdd) {
      parts.push(Buffer.from(`  TYPE    : + ITEM ADDED\n`, 'ascii'));
    } else if (isMinus) {
      parts.push(Buffer.from(`  TYPE    : X ITEM CANCELLED\n`, 'ascii'));
    }

    const dateStr = new Date(ticket.timePlaced || Date.now()).toLocaleString('en-PK', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: 'short',
    });
    parts.push(Buffer.from(esc + '!\x08', 'ascii')); // Crisp Bold Font A
    parts.push(Buffer.from(`  Time: ${dateStr}`.padEnd(28) + `Qty: ${isMinus ? '-' : isAdd ? '+' : ''}${totalQty}\n`, 'ascii'));

    const orderNoteText = sanitizeThermalAscii(ticket.notes || ticket.orderNotes || '');
    if (orderNoteText) {
      parts.push(Buffer.from('  ----------------------------------------\n', 'ascii'));
      parts.push(Buffer.from(esc + '!\x18', 'ascii')); // Double-Height + Bold
      const noteLines = wrapThermalText(`ORDER NOTE: ${orderNoteText}`, 36);
      for (const nl of noteLines) {
        parts.push(Buffer.from(`  ${nl}\n`, 'ascii'));
      }
      parts.push(Buffer.from(esc + '!\x08', 'ascii'));
    }
    parts.push(Buffer.from('  ========================================\n', 'ascii'));
    parts.push(Buffer.from('  QTY   ITEM DESCRIPTION\n', 'ascii'));
    parts.push(Buffer.from('  ----------------------------------------\n', 'ascii'));

    // 4. CRISP LARGE ITEMS LIST (Full word-wrap so Half/Full/Variant is NEVER cut off!)
    for (const item of activeItems) {
      const qtyPrefix = isMinus ? `-${item.qty || 1}x` : isAdd ? `+${item.qty || 1}x` : `${item.qty || 1}x`;
      const qtyStr = qtyPrefix.padEnd(6);
      const stationBadge = (station === 'all' && item.station === 'juice') ? ' [J]' : '';
      const fullItemTitle = `${item.name || ''}${stationBadge}`;
      const wrappedName = wrapThermalText(fullItemTitle, 30);

      parts.push(Buffer.from(esc + '!\x18', 'ascii')); // Double-Height + Bold
      parts.push(Buffer.from(`  ${qtyStr}${wrappedName[0]}\n`, 'ascii'));
      for (let wi = 1; wi < wrappedName.length; wi++) {
        parts.push(Buffer.from(`        ${wrappedName[wi]}\n`, 'ascii'));
      }

      if (isAdd) {
        parts.push(Buffer.from(esc + '!\x08', 'ascii'));
        parts.push(Buffer.from('        >>> [ + ITEM ADDED ] <<<\n', 'ascii'));
      } else if (isMinus) {
        parts.push(Buffer.from(esc + '!\x08', 'ascii'));
        parts.push(Buffer.from('        >>> [ X ITEM CANCELLED ] <<<\n', 'ascii'));
      }

      const itemNoteText = sanitizeThermalAscii(item.notes || item.specialInstructions || '');
      if (itemNoteText) {
        parts.push(Buffer.from(esc + '!\x18', 'ascii')); // Double-Height + Bold so chefs NEVER miss item instructions
        const itemNoteLines = wrapThermalText(`>> NOTE: ${itemNoteText}`, 32);
        for (const inl of itemNoteLines) {
          parts.push(Buffer.from(`     ${inl}\n`, 'ascii'));
        }
        parts.push(Buffer.from(esc + '!\x08', 'ascii'));
      }
    }

    parts.push(Buffer.from(esc + '!\x08', 'ascii'));
    parts.push(Buffer.from('  ========================================\n', 'ascii'));

    // Footer: Centered & Bold (NOTE: \x08 is Bold in Font A — never \x01 which switched to tiny blurry Font B!)
    parts.push(Buffer.from(esc + 'a\x01', 'ascii'));
    parts.push(Buffer.from(esc + '!\x18', 'ascii'));
    const totalLabel = isMinus
      ? `CANCELLED QTY: -${totalQty}`
      : isAdd
        ? `ADDED QTY: +${totalQty}`
        : `TOTAL QTY: ${totalQty}`;
    parts.push(Buffer.from(`${totalLabel}\n`, 'ascii'));
    if (isDuplicate) {
      parts.push(Buffer.from('*** DUPLICATE COPY ***\n', 'ascii'));
    }
    parts.push(Buffer.from(esc + '!\x08', 'ascii'));
    parts.push(Buffer.from('Kanaf POS\n', 'ascii'));

    // Feed 4 lines & cut
    parts.push(Buffer.from('\n\n\n\n', 'ascii'));
    parts.push(Buffer.from(gs + 'V\x00', 'ascii')); // Full cut

    return Buffer.concat(parts);
  }

  /**
   * Format a ticket into clean 80mm plain-text lines for Windows GDI PrintDocument fallback.
   * Uses the exact same strict station isolation as buildEscPosKotBuffer (returns null if 0 matching items).
   */
  function buildPlainTextKot(ticket, station = 'all') {
    const items = Array.isArray(ticket?.items) ? ticket.items : [];
    const activeItems = filterItemsForStation(items, station);

    if (activeItems.length === 0) {
      return null;
    }

    const normStation = station === 'all' ? 'all' : normalizeStationKey(station);
    let stationTitle = 'KANAF KOT';
    if (normStation === 'coffee') stationTitle = 'BAR KOT';
    else if (normStation === 'fryer') stationTitle = 'BURGER KOT';
    else if (normStation === 'main') stationTitle = 'PIZZA KOT';

    const isMinus = !!(
      ticket.isMinusKot ||
      ticket.kotType === 'MINUS' ||
      String(ticket.id || '').toUpperCase().startsWith('MINUS') ||
      String(ticket.id || '').toUpperCase().startsWith('CANCEL')
    );
    const isAdd = !isMinus && !!(ticket.isAddOn || ticket.kotType === 'ADD');
    const isDuplicate = !!(ticket.isDuplicate || ticket.isReprint);

    const tableText = String(ticket.tableName || ticket.tableId || 'Takeaway')
      .replace(/\s*\(Add-on\s*#\d+\)\s*/i, '')
      .toUpperCase();
    const dateStr = new Date(ticket.timePlaced || Date.now()).toLocaleString('en-PK', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: 'short',
    });
    const kotId = String(ticket.id || 'N/A').toUpperCase().substring(0, 14);
    const stationSeq =
      normStation === 'coffee'
        ? Number(ticket.coffeeKotSeq || ticket.juiceKotSeq || 0)
        : normStation === 'fryer'
          ? Number(ticket.fryerKotSeq || 0)
          : Number(ticket.kitchenKotSeq || 0);
    const unifiedSeq = Number(ticket.unifiedOrderSeq || stationSeq || 0);
    const seqToken = unifiedSeq > 0 ? `${unifiedSeq}` : kotId.replace(/^(KOT|MINUS|CANCEL)-?/i, '');
    const invoiceLabel = ticket.invoiceNumber
      ? String(ticket.invoiceNumber)
      : (unifiedSeq > 0 ? `INV-${unifiedSeq}` : `INV-${seqToken}`);
    const kotHeading = isMinus
      ? `CANCEL KOT #${seqToken}`
      : isAdd
        ? `ADD KOT #${seqToken}`
        : `KOT #${seqToken}`;
    const orderTakerName = cleanOrderTakerDisplayName(ticket);
    const totalQty = activeItems.reduce((sum, it) => sum + (it?.qty || 1), 0);

    const lines = [
      ...(isDuplicate ? ['*** [ DUPLICATE KOT ] ***', '*** REPRINT COPY ***'] : []),
      stationTitle,
      isMinus
        ? '*** [ ITEM CANCELLED ] ***'
        : isAdd
          ? '*** [ + ITEM ADDED + ] ***'
          : '--- NEW ORDER ---',
      ...(isMinus ? ['*** DO NOT PREPARE ***'] : isAdd ? [`ROUND #${ticket.roundNumber || 2} (ADD-ON ORDER)`] : []),
      '====================================',
      kotHeading,
      `TABLE: ${tableText.substring(0, 28)}`,
      '------------------------------------',
      `INVOICE : ${invoiceLabel}`,
      `TAKER   : ${orderTakerName}`,
      ...(isDuplicate ? ['COPY    : DUPLICATE (REPRINT)'] : []),
      ...(isAdd ? ['TYPE    : + ITEM ADDED'] : isMinus ? ['TYPE    : X ITEM CANCELLED'] : []),
      `Time: ${dateStr}  Qty: ${isMinus ? '-' : isAdd ? '+' : ''}${totalQty}`,
      ...(sanitizeThermalAscii(ticket.notes || ticket.orderNotes || '')
        ? ['------------------------------------', ...wrapThermalText(`ORDER NOTE: ${sanitizeThermalAscii(ticket.notes || ticket.orderNotes || '').substring(0, 140)}`, 36)]
        : []),
      '====================================',
      'QTY   ITEM DESCRIPTION',
      '------------------------------------',
    ];

    for (const item of activeItems) {
      const qtyPrefix = isMinus ? `-${item.qty || 1}x` : isAdd ? `+${item.qty || 1}x` : `${item.qty || 1}x`;
      const qtyStr = qtyPrefix.padEnd(6);
      const stationBadge = (station === 'all' && item.station === 'juice') ? ' [J]' : '';
      const wrapped = wrapThermalText(`${item.name || ''}${stationBadge}`, 28);
      lines.push(`${qtyStr}${wrapped[0]}`);
      for (let wi = 1; wi < wrapped.length; wi++) {
        lines.push(`      ${wrapped[wi]}`);
      }
      if (isAdd) {
        lines.push('      >>> [ + ITEM ADDED ] <<<');
      } else if (isMinus) {
        lines.push('      >>> [ X ITEM CANCELLED ] <<<');
      }
      const plainItemNote = sanitizeThermalAscii(item.notes || item.specialInstructions || '');
      if (plainItemNote) {
        for (const inl of wrapThermalText(`>> NOTE: ${plainItemNote.substring(0, 80)}`, 32)) {
          lines.push(`   ${inl}`);
        }
      }
    }

    lines.push('====================================');
    lines.push(
      isMinus
        ? `CANCELLED QTY: -${totalQty}`
        : isAdd
          ? `ADDED QTY: +${totalQty}`
          : `TOTAL QTY: ${totalQty}`
    );
    if (isDuplicate) {
      lines.push('*** DUPLICATE COPY ***');
    }
    lines.push('Kanaf POS');

    return lines.join('\n');
  }

  function buildEscPosBillBuffer(invoice) {
    if (!invoice) return null;
    const esc = '\x1b';
    const gs = '\x1d';
    const parts = [];
    const isUnpaid = Boolean(invoice.isUnpaidBill || invoice.status === 'unpaid');
    const items = Array.isArray(invoice.items) ? invoice.items : [];
    const dateStr = new Date(invoice.timeSettled || invoice.timePlaced || Date.now()).toLocaleString('en-PK', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: 'short',
    });

    const invDisplay = String(invoice.dailyInvoiceNumber || invoice.id || '').trim();
    const seqFallbackMatch = /^(?:INV|PND|KOT)-?(\d+)$/i.exec(invDisplay);
    const kotListStr = Array.isArray(invoice.kotNumbers) && invoice.kotNumbers.length > 0
      ? invoice.kotNumbers.filter(Boolean).join(', ')
      : invoice.kotNumber && String(invoice.kotNumber).trim()
        ? String(invoice.kotNumber).trim()
        : Number(invoice.invoiceSeq || 0) > 0
          ? `#${Number(invoice.invoiceSeq)}`
          : seqFallbackMatch && seqFallbackMatch[1]
            ? `#${seqFallbackMatch[1]}`
            : '';
    const billedByText = String(invoice.cashier || invoice.server || 'Cashier').replace(/\(Manager\)/i, '(Cashier)');
    const orderTakerText = String(invoice.orderTakenBy || invoice.server || billedByText).replace(/\(Manager\)/i, '(Cashier)');

    parts.push(Buffer.from(esc + '@', 'ascii'));
    parts.push(Buffer.from(esc + 'M\x00', 'ascii'));
    parts.push(Buffer.from(esc + 'E\x01', 'ascii'));
    parts.push(Buffer.from(esc + 'G\x01', 'ascii'));

    parts.push(Buffer.from(esc + 'a\x01', 'ascii'));
    if (isUnpaid) {
      parts.push(Buffer.from('====================================\n', 'ascii'));
      parts.push(Buffer.from(esc + '!\x38', 'ascii'));
      parts.push(Buffer.from('UNPAID BILL\n', 'ascii'));
      parts.push(Buffer.from(esc + '!\x18', 'ascii'));
      parts.push(Buffer.from('KINDLY TAKE YOUR PAID\n', 'ascii'));
      parts.push(Buffer.from('SLIP FROM COUNTER /\n', 'ascii'));
      parts.push(Buffer.from('ORDER TAKER\n', 'ascii'));
      parts.push(Buffer.from(esc + '!\x08', 'ascii'));
      parts.push(Buffer.from('====================================\n', 'ascii'));
    }
    parts.push(Buffer.from(esc + '!\x18', 'ascii'));
    parts.push(Buffer.from('KANAF\n', 'ascii'));
    parts.push(Buffer.from(esc + '!\x08', 'ascii'));
    parts.push(Buffer.from('KANAF SWEETS & BAKERS\n', 'ascii'));
    parts.push(Buffer.from('------------------------------------\n', 'ascii'));

    parts.push(Buffer.from(esc + 'a\x00', 'ascii'));
    parts.push(Buffer.from(`INVOICE NO: ${invDisplay.substring(0, 22)}\n`, 'ascii'));
    if (kotListStr) {
      parts.push(Buffer.from(`KOT NO    : ${kotListStr.substring(0, 22)}\n`, 'ascii'));
    }
    parts.push(Buffer.from(`TAKER     : ${orderTakerText.substring(0, 24)}\n`, 'ascii'));
    if (orderTakerText !== billedByText) {
      parts.push(Buffer.from(`BILLED BY : ${billedByText.substring(0, 24)}\n`, 'ascii'));
    }
    parts.push(Buffer.from(`Type: ${String(invoice.orderType || 'DINE-IN').toUpperCase()}`.padEnd(18) + `${invoice.tableName ? String(invoice.tableName).substring(0, 17) : dateStr}\n`, 'ascii'));
    parts.push(Buffer.from(`Date: ${dateStr}\n`, 'ascii'));
    parts.push(Buffer.from('====================================\n', 'ascii'));
    parts.push(Buffer.from('ITEM             QTY  PRICE    TOTAL\n', 'ascii'));
    parts.push(Buffer.from('------------------------------------\n', 'ascii'));

    for (const it of items) {
      const nm = sanitizeThermalAscii(it.name || '').substring(0, 16).padEnd(17);
      const q = `${it.qty || 1}x`.padEnd(4);
      const rate = String(Number(it.price || 0).toLocaleString()).padStart(6);
      const amt = String(((it.price || 0) * (it.qty || 1)).toLocaleString()).padStart(9);
      parts.push(Buffer.from(`${nm}${q}${rate}${amt}\n`, 'ascii'));
      const itNote = sanitizeThermalAscii(it.notes || it.specialInstructions || '');
      if (itNote) {
        for (const nl of wrapThermalText(`* Note: ${itNote}`, 34)) {
          parts.push(Buffer.from(`  ${nl}\n`, 'ascii'));
        }
      }
    }

    parts.push(Buffer.from('------------------------------------\n', 'ascii'));
    parts.push(Buffer.from(`Sub Total:`.padEnd(24) + `Rs. ${Number(invoice.subTotal || 0).toLocaleString()}\n`, 'ascii'));
    if ((invoice.discount || 0) > 0) {
      parts.push(Buffer.from(`Discount:`.padEnd(24) + `-Rs. ${Number(invoice.discount || 0).toLocaleString()}\n`, 'ascii'));
    }
    if ((invoice.extraCharge || 0) > 0) {
      const reasonLabel = sanitizeThermalAscii(invoice.extraChargeReason || '');
      const extraLbl = reasonLabel ? `Extra (${reasonLabel.substring(0, 14)}):` : 'Extra:';
      parts.push(Buffer.from(extraLbl.padEnd(24) + `+Rs. ${Number(invoice.extraCharge || 0).toLocaleString()}\n`, 'ascii'));
    }
    if ((invoice.tax || 0) > 0) {
      parts.push(Buffer.from(`Tax:`.padEnd(24) + `Rs. ${Number(invoice.tax || 0).toLocaleString()}\n`, 'ascii'));
    }
    if (Number(invoice.roundOff || 0) !== 0) {
      const ro = Number(invoice.roundOff || 0);
      parts.push(Buffer.from(`Round Off:`.padEnd(24) + `${ro < 0 ? '-' : '+'}Rs. ${Math.abs(ro).toLocaleString()}\n`, 'ascii'));
    }
    const billNoteText = sanitizeThermalAscii([invoice.notes, invoice.packagingNotes].filter(Boolean).join(' | '));
    if (billNoteText) {
      parts.push(Buffer.from('------------------------------------\n', 'ascii'));
      for (const nl of wrapThermalText(`ORDER NOTE: ${billNoteText}`, 36)) {
        parts.push(Buffer.from(`${nl}\n`, 'ascii'));
      }
    }
    parts.push(Buffer.from('====================================\n', 'ascii'));
    parts.push(Buffer.from(esc + '!\x18', 'ascii'));
    parts.push(Buffer.from(`TOTAL: Rs. ${Number(invoice.total || 0).toLocaleString()}\n`, 'ascii'));
    parts.push(Buffer.from(esc + '!\x00', 'ascii'));
    parts.push(Buffer.from('====================================\n', 'ascii'));
    if (invoice.referenceHeadName || invoice.referenceHeadId) {
      const refName = sanitizeThermalAscii(invoice.referenceHeadName || invoice.referenceHeadId || '');
      const refStatus = invoice.referencePaymentStatus === 'paid' ? 'PAID' : 'PENDING (UNPAID)';
      parts.push(Buffer.from(`REFERENCE : ${refName.substring(0, 24)}\n`, 'ascii'));
      parts.push(Buffer.from(`REF STATUS: ${refStatus}\n`, 'ascii'));
      const refNote = sanitizeThermalAscii(invoice.referenceNote || '');
      if (refNote) {
        for (const nl of wrapThermalText(`REF NOTE: ${refNote}`, 36)) {
          parts.push(Buffer.from(`${nl}\n`, 'ascii'));
        }
      }
      parts.push(Buffer.from('------------------------------------\n', 'ascii'));
    }
    parts.push(Buffer.from(esc + 'a\x01', 'ascii'));
    parts.push(Buffer.from('Thank you for visiting Kanaf Sweets & Bakers!\n', 'ascii'));
    parts.push(Buffer.from('Powered & Designed by Nizaam Digital Solution\n\n\n\n', 'ascii'));
    parts.push(Buffer.from(gs + 'V\x00', 'ascii'));

    return Buffer.concat(parts);
  }

  /**
   * Send raw ESC/POS buffer directly to a local/shared Windows printer via RawPrinter.exe
   */
  function printRawBufferToWindows(buffer, printerName = DEFAULT_THERMAL_PRINTER, ticketId = '') {
    return new Promise((resolve, reject) => {
      if (!fs.existsSync(RAW_PRINTER_EXE)) {
        return reject(new Error(`RawPrinter binary not found at ${RAW_PRINTER_EXE}`));
      }

      const tempFile = path.join(__dirname, `temp_kot_${Date.now()}_${Math.random().toString(36).substr(2, 5)}.bin`);
      fs.writeFile(tempFile, buffer, (writeErr) => {
        if (writeErr) return reject(writeErr);

        execFile(RAW_PRINTER_EXE, [printerName, tempFile], (execErr, stdout, stderr) => {
          try { fs.unlinkSync(tempFile); } catch (_) { }

          if (execErr) {
            console.warn(`[PrinterHelper] Windows direct print to ${printerName} failed:`, stderr || execErr.message);
            return reject(execErr);
          }

          console.log(`[PrinterHelper] Direct KOT printed successfully to ${printerName} (ticket: ${ticketId})`);
          resolve({ success: true, printer: printerName, ticketId });
        });
      });
    });
  }

  // Per-IP FIFO serializer so only ONE TCP connection writes to a POS-80 printer at any instant
  // (eliminates byte interleaving, ECONNREFUSED under burst load, and paper-cutter collisions)
  const tcpPrinterQueues = new Map();

  function enqueueForPrinterEndpoint(endpointKey, taskFn) {
    const prev = tcpPrinterQueues.get(endpointKey) || Promise.resolve();
    const next = prev
      .catch(() => { })
      .then(async () => {
        try {
          return await taskFn();
        } finally {
          // 180ms hardware-cutter cooldown before allowing the next TCP SYN to the same POS-80 printer
          await new Promise((r) => setTimeout(r, 180));
        }
      });
    tcpPrinterQueues.set(endpointKey, next);
    next.finally(() => {
      if (tcpPrinterQueues.get(endpointKey) === next) {
        tcpPrinterQueues.delete(endpointKey);
      }
    }).catch(() => { });
    return next;
  }

  /**
   * Single attempt raw TCP 9100 delivery with strict IPv4 pinning, TCP_NODELAY, graceful FIN flush,
   * and `bytesDispatched` tracking so we NEVER double-print after bytes hit the wire!
   */
  function attemptSingleNetworkTcpPrint(buffer, host, port = 9100, ticketId = '', connectTimeoutMs = 4500) {
    return new Promise((resolve, reject) => {
      const cleanHost = String(host || '').trim();
      const cleanPort = Number(port) || 9100;
      if (!cleanHost) {
        const e = new Error('Network printer IP/host not configured');
        e.bytesDispatched = false;
        return reject(e);
      }

      const socket = new net.Socket();
      let settled = false;
      let connected = false;
      let bytesDispatched = false;
      let flushTimer = null;

      const finish = (err, result) => {
        if (settled) return;
        settled = true;
        if (flushTimer) {
          clearTimeout(flushTimer);
          flushTimer = null;
        }
        try { socket.destroy(); } catch (_) { }
        if (err) {
          err.bytesDispatched = bytesDispatched;
          reject(err);
        } else {
          resolve(result);
        }
      };

      socket.setTimeout(connectTimeoutMs);
      socket.on('timeout', () => {
        finish(new Error(`Network printer ${cleanHost}:${cleanPort} timed out (${connected ? 'during write' : 'connect'})`));
      });
      socket.on('error', (err) => {
        // If printer abruptly closed socket AFTER full buffer flush, treat as printed (do NOT retry -> zero double-print!)
        if (bytesDispatched && (err.code === 'ECONNRESET' || err.code === 'EPIPE')) {
          return finish(null, { success: true, printer: `${cleanHost}:${cleanPort}`, ticketId, gracefulReset: true });
        }
        finish(err);
      });
      socket.on('close', (hadError) => {
        if (!settled && bytesDispatched && !hadError) {
          finish(null, { success: true, printer: `${cleanHost}:${cleanPort}`, ticketId });
        }
      });

      socket.connect({ host: cleanHost, port: cleanPort, family: 4 }, () => {
        connected = true;
        try { socket.setNoDelay(true); } catch (_) { }
        // Extend socket timeout slightly for large thermal payloads / slow paper roll
        socket.setTimeout(8000);
        // Graceful socket.end(buffer) sends all ESC/POS bytes + TCP FIN (never truncates half-slips!)
        socket.end(buffer, () => {
          bytesDispatched = true;
          console.log(`[PrinterHelper] Network TCP KOT flushed to ${cleanHost}:${cleanPort} (ticket: ${ticketId}, ${buffer.length} bytes)`);
          // Wait up to 350ms for printer's TCP FIN/ACK close; then resolve cleanly
          flushTimer = setTimeout(() => {
            finish(null, { success: true, printer: `${cleanHost}:${cleanPort}`, ticketId });
          }, 350);
        });
      });
    });
  }

  /**
   * Send raw ESC/POS buffer reliably to a LAN Thermal Printer over raw TCP (Port 9100).
   * - Serialized FIFO per printer IP (zero packet collision / garbled slips)
   * - Auto-retries up to 3 times ONLY on pre-transmission connect failure (0% double-print risk!)
   */
  function printRawBufferToNetworkTcp(buffer, host, port = 9100, ticketId = '') {
    const cleanHost = String(host || '').trim();
    const cleanPort = Number(port) || 9100;
    if (!cleanHost) return Promise.reject(new Error('Network printer IP/host not configured'));

    const endpointKey = `${cleanHost}:${cleanPort}`;
    return enqueueForPrinterEndpoint(endpointKey, async () => {
      const retryDelays = [350, 850, 1600];
      let lastErr = null;
      for (let attempt = 0; attempt <= retryDelays.length; attempt++) {
        try {
          const res = await attemptSingleNetworkTcpPrint(buffer, cleanHost, cleanPort, ticketId);
          return { ...res, attempts: attempt + 1 };
        } catch (err) {
          lastErr = err;
          // CRITICAL SAFETY: If bytes already left the socket, NEVER retry (guarantees ZERO double-printing!)
          if (err && err.bytesDispatched) {
            throw err;
          }
          if (attempt < retryDelays.length) {
            console.warn(
              `[PrinterHelper] Connect attempt ${attempt + 1} failed for ${endpointKey} (ticket: ${ticketId}): ${err.message}. Retrying in ${retryDelays[attempt]}ms...`
            );
            await new Promise((r) => setTimeout(r, retryDelays[attempt]));
          }
        }
      }
      throw lastErr || new Error(`Failed to reach printer ${endpointKey}`);
    });
  }

  /**
   * Fast non-printing TCP health probe for a LAN thermal printer (checks reachability on Port 9100).
   */
  function checkNetworkPrinterHealth(host, port = 9100, timeoutMs = 1500) {
    return new Promise((resolve) => {
      const cleanHost = String(host || '').trim();
      const cleanPort = Number(port) || 9100;
      if (!cleanHost) return resolve({ online: false, host: '', port: cleanPort, error: 'IP not set' });
      const start = Date.now();
      const socket = new net.Socket();
      let done = false;
      const finish = (online, error) => {
        if (done) return;
        done = true;
        try { socket.destroy(); } catch (_) { }
        resolve({ online, host: cleanHost, port: cleanPort, latencyMs: Date.now() - start, error: error || null });
      };
      socket.setTimeout(timeoutMs);
      socket.on('timeout', () => finish(false, 'Timeout'));
      socket.on('error', (err) => finish(false, err.code || err.message));
      socket.connect({ host: cleanHost, port: cleanPort, family: 4 }, () => finish(true, null));
    });
  }

  /**
   * Print a ticket directly to a Windows or Network TCP printer.
   * Safely skips if there are no items matching the requested station.
   */
  function printTicketDirect(ticket, options = {}) {
    const station = options.station || 'main';
    const buffer = buildEscPosKotBuffer(ticket, station);

    if (!buffer) {
      return Promise.resolve({
        success: true,
        skipped: true,
        reason: `No ${station} items on ticket #${ticket?.id || ''}`,
        ticketId: ticket?.id,
        station,
      });
    }

    if (options.mode === 'network' && options.host) {
      return printRawBufferToNetworkTcp(buffer, options.host, options.port || 9100, ticket?.id);
    }

    const printerName = options.printerName || DEFAULT_THERMAL_PRINTER;
    return printRawBufferToWindows(buffer, printerName, ticket?.id);
  }

  // Cache installed Windows printers on Server PC for 20s
  let cachedServerPrinters = [];
  let cachedServerPrintersAt = 0;

  function getLocalWindowsPrinters() {
    return new Promise((resolve) => {
      if (Date.now() - cachedServerPrintersAt < 20000 && cachedServerPrinters.length > 0) {
        return resolve(cachedServerPrinters);
      }
      execFile(
        'powershell.exe',
        ['-NoProfile', '-Command', 'Get-Printer | Select-Object -ExpandProperty Name'],
        { timeout: 5000 },
        (err, stdout) => {
          if (!err && stdout) {
            const list = stdout
              .split(/\r?\n/)
              .map((s) => s.trim())
              .filter(Boolean);
            if (list.length > 0) {
              cachedServerPrinters = list;
              cachedServerPrintersAt = Date.now();
              return resolve(list);
            }
          }
          resolve(cachedServerPrinters.length > 0 ? cachedServerPrinters : [DEFAULT_THERMAL_PRINTER]);
        }
      );
    });
  }

  /**
   * Pure zero-dependency PKZIP archive builder (Store method + standard IEEE CRC32)
   * Used to serve the 1-click downloadable Sultan-JuiceBar-Printer-Setup.zip directly from server.js!
   */
  const CRC32_TABLE = (() => {
    const table = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) {
        c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      }
      table[i] = c >>> 0;
    }
    return table;
  })();

  function crc32(buf) {
    let crc = 0xffffffff;
    for (let i = 0; i < buf.length; i++) {
      crc = CRC32_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function buildZipBuffer(files) {
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    for (const file of files) {
      const nameBuf = Buffer.from(file.name, 'utf8');
      const dataBuf = Buffer.isBuffer(file.data) ? file.data : Buffer.from(String(file.data), 'utf8');
      const checksum = crc32(dataBuf);
      const size = dataBuf.length;

      // Local File Header (30 bytes + filename)
      const localHeader = Buffer.alloc(30);
      localHeader.writeUInt32LE(0x04034b50, 0); // signature
      localHeader.writeUInt16LE(20, 4);         // version needed
      localHeader.writeUInt16LE(0, 6);          // flags
      localHeader.writeUInt16LE(0, 8);          // method: 0 (STORE)
      localHeader.writeUInt16LE(0, 10);         // mod time
      localHeader.writeUInt16LE(0x5421, 12);    // mod date
      localHeader.writeUInt32LE(checksum, 14);  // crc32
      localHeader.writeUInt32LE(size, 18);      // compressed size
      localHeader.writeUInt32LE(size, 22);      // uncompressed size
      localHeader.writeUInt16LE(nameBuf.length, 26); // filename length
      localHeader.writeUInt16LE(0, 28);         // extra length

      localParts.push(localHeader, nameBuf, dataBuf);

      // Central Directory Header (46 bytes + filename)
      const centralHeader = Buffer.alloc(46);
      centralHeader.writeUInt32LE(0x02014b50, 0); // signature
      centralHeader.writeUInt16LE(20, 4);         // version made by
      centralHeader.writeUInt16LE(20, 6);         // version needed
      centralHeader.writeUInt16LE(0, 8);          // flags
      centralHeader.writeUInt16LE(0, 10);         // method: 0 (STORE)
      centralHeader.writeUInt16LE(0, 12);         // mod time
      centralHeader.writeUInt16LE(0x5421, 14);    // mod date
      centralHeader.writeUInt32LE(checksum, 16);  // crc32
      centralHeader.writeUInt32LE(size, 20);      // compressed size
      centralHeader.writeUInt32LE(size, 24);      // uncompressed size
      centralHeader.writeUInt16LE(nameBuf.length, 28); // filename length
      centralHeader.writeUInt16LE(0, 30);         // extra length
      centralHeader.writeUInt16LE(0, 32);         // comment length
      centralHeader.writeUInt16LE(0, 34);         // disk number
      centralHeader.writeUInt16LE(0, 36);         // internal attrs
      centralHeader.writeUInt32LE(0, 38);         // external attrs
      centralHeader.writeUInt32LE(offset, 42);    // relative offset of local header

      centralParts.push(centralHeader, nameBuf);
      offset += localHeader.length + nameBuf.length + dataBuf.length;
    }

    const centralDirBuf = Buffer.concat(centralParts);
    const eocd = Buffer.alloc(22);
    eocd.writeUInt32LE(0x06054b50, 0);          // signature
    eocd.writeUInt16LE(0, 4);                   // disk number
    eocd.writeUInt16LE(0, 6);                   // disk with central dir
    eocd.writeUInt16LE(files.length, 8);        // entries on this disk
    eocd.writeUInt16LE(files.length, 10);       // total entries
    eocd.writeUInt32LE(centralDirBuf.length, 12); // central dir size
    eocd.writeUInt32LE(offset, 16);             // central dir offset
    eocd.writeUInt16LE(0, 20);                  // comment length

    return Buffer.concat([...localParts, centralDirBuf, eocd]);
  }

  module.exports = {
    COFFEE_BAR_CATEGORIES,
    FRYER_BAR_CATEGORIES,
    PIZZA_STATION_CATEGORIES,
    JUICE_BAR_CATEGORIES: COFFEE_BAR_CATEGORIES,
    normalizeStationKey,
    resolveItemStation,
    normalizeTicketStations,
    filterItemsForStation,
    buildEscPosKotBuffer,
    buildPlainTextKot,
    buildEscPosBillBuffer,
    printRawBufferToWindows,
    printRawBufferToNetworkTcp,
    checkNetworkPrinterHealth,
    printTicketDirect,
    getLocalWindowsPrinters,
    buildZipBuffer,
    DEFAULT_THERMAL_PRINTER,
  };
