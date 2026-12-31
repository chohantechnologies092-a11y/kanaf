import { Platform } from 'react-native';
import { printOrderSlip } from '../components/OrderSlip';
import { Ticket, useRestaurantStore } from '../store/restaurantStore';
import { normalizeStationKey, resolveMenuCatalogStation } from './stationRouting';

export type KdsStation = 'main' | 'coffee' | 'fryer' | 'juice';

export type KdsTestPrintResult = {
  success: boolean;
  printer?: string;
  agentOffline?: boolean;
  error?: string;
};

const AUTO_PRINT_KEY_PREFIX = 'kanaf_kds_autoprint_v1_';
const PRINTED_REGISTRY_KEY = 'kanaf_kds_printed_tickets_v1';
const REGISTRY_TTL_MS = 18 * 60 * 60 * 1000; // 18 hours

type PrintQueueJob = {
  forceReprint?: boolean;
  ticket: Ticket;
  station: 'main' | 'coffee' | 'fryer';
  stationLabel: string;
  onComplete?: (ticketId: string) => void;
};

const printQueue: PrintQueueJob[] = [];
let isProcessingQueue = false;
const inMemoryPrintedKeys = new Set<string>();

function getStationLabel(station: KdsStation): string {
  const norm = normalizeStationKey(station);
  if (norm === 'coffee') return 'BAR KOT';
  if (norm === 'fryer') return 'BURGER KOT';
  return 'PIZZA KOT';
}

function readPrintedRegistry(): Record<string, number> {
  if (Platform.OS !== 'web' || typeof window === 'undefined' || !window.localStorage) {
    return {};
  }
  try {
    const raw = window.localStorage.getItem(PRINTED_REGISTRY_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    const now = Date.now();
    const pruned: Record<string, number> = {};
    for (const [key, ts] of Object.entries(parsed)) {
      if (typeof ts === 'number' && now - ts < REGISTRY_TTL_MS) {
        pruned[key] = ts;
      }
    }
    return pruned;
  } catch {
    return {};
  }
}

function writePrintedRegistry(registry: Record<string, number>) {
  if (Platform.OS !== 'web' || typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(PRINTED_REGISTRY_KEY, JSON.stringify(registry));
  } catch {
    // Ignore storage quota issues
  }
}

function buildTicketPrintKeys(station: KdsStation, ticket: Ticket): string[] {
  const st = normalizeStationKey(station);
  const keys: string[] = [];
  if (ticket.id) {
    keys.push(`${st}:id:${ticket.id}`);
  }
  if (ticket.unifiedOrderSeq && Number(ticket.unifiedOrderSeq) > 0 && !ticket.isMinusKot) {
    keys.push(`${st}:useq:${ticket.unifiedOrderSeq}:r${ticket.roundNumber || 1}:tbl:${ticket.tableId || 'order'}`);
  }
  if (ticket.orderId) {
    keys.push(`${st}:oid:${ticket.orderId}:r${ticket.roundNumber || 1}`);
  } else if (ticket.orderNumber) {
    keys.push(`${st}:onum:${ticket.orderNumber}:r${ticket.roundNumber || 1}`);
  }
  return keys;
}

export function isKdsTicketPrinted(station: KdsStation, ticket: Ticket): boolean {
  const keys = buildTicketPrintKeys(station, ticket);
  if (keys.length === 0) return false;
  for (const k of keys) {
    if (inMemoryPrintedKeys.has(k)) return true;
  }
  const registry = readPrintedRegistry();
  for (const k of keys) {
    if (registry[k]) {
      inMemoryPrintedKeys.add(k);
      return true;
    }
  }
  return false;
}

export function markKdsTicketPrinted(station: KdsStation, ticket: Ticket) {
  const keys = buildTicketPrintKeys(station, ticket);
  if (keys.length === 0) return;
  const now = Date.now();
  const registry = readPrintedRegistry();
  for (const k of keys) {
    inMemoryPrintedKeys.add(k);
    registry[k] = now;
  }
  writePrintedRegistry(registry);
}

export function seedExistingKdsTicketsAsPrinted(station: KdsStation, tickets: Ticket[]) {
  if (!Array.isArray(tickets) || tickets.length === 0) return;
  const now = Date.now();
  const registry = readPrintedRegistry();
  let changed = false;
  for (const t of tickets) {
    if (!t || !t.id) continue;
    const keys = buildTicketPrintKeys(station, t);
    for (const k of keys) {
      if (!inMemoryPrintedKeys.has(k)) {
        inMemoryPrintedKeys.add(k);
      }
      if (!registry[k]) {
        registry[k] = now;
        changed = true;
      }
    }
  }
  if (changed) {
    writePrintedRegistry(registry);
  }
}

export function getKdsAutoPrintEnabled(station: KdsStation): boolean {
  const st = normalizeStationKey(station);
  if (Platform.OS !== 'web' || typeof window === 'undefined' || !window.localStorage) {
    return true;
  }
  try {
    const val = window.localStorage.getItem(`${AUTO_PRINT_KEY_PREFIX}${st}`);
    if (val === null) return true;
    return val === 'true';
  } catch {
    return true;
  }
}

export function setKdsAutoPrintEnabled(station: KdsStation, enabled: boolean) {
  const st = normalizeStationKey(station);
  if (Platform.OS !== 'web' || typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(`${AUTO_PRINT_KEY_PREFIX}${st}`, enabled ? 'true' : 'false');
  } catch {
    // Ignore storage quota issues
  }
}

function processNextPrintJob() {
  if (isProcessingQueue) return;
  const next = printQueue.shift();
  if (!next) return;

  isProcessingQueue = true;

  const tryDirectPrint = async (): Promise<boolean> => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      try {
        const origin = window.location.origin;
        const res = await fetch(`${origin}/api/print/kot`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ticket: next.ticket,
            station: next.station,
            forceReprint: !!next.forceReprint,
            autoPrint: !next.forceReprint,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data && (data.success || data.queued)) {
            return true;
          }
        }
      } catch (e) {
        console.warn('[Kanaf KDS AutoPrint] Direct thermal print error:', e);
      }
    }
    return false;
  };

  tryDirectPrint().then((directSuccess) => {
    if (directSuccess) {
      next.onComplete?.(next.ticket.id);
    }

    if (!directSuccess) {
      console.warn(`[Kanaf KDS AutoPrint] Station print pending/unavailable for ticket ${next.ticket.id} (${next.station})`);
    }

    setTimeout(() => {
      isProcessingQueue = false;
      processNextPrintJob();
    }, 300);
  });
}

export function enqueueKdsAutoPrint(
  ticket: Ticket,
  station: KdsStation,
  options?: {
    enabled?: boolean;
    forceReprint?: boolean;
    onPrinted?: (ticketId: string) => void;
  }
): boolean {
  if (!ticket || !ticket.id) return false;
  const rawNorm = normalizeStationKey(station);
  if (rawNorm === 'none') return false;
  const normStation: 'main' | 'coffee' | 'fryer' = rawNorm;

  const autoEnabled = options?.enabled ?? getKdsAutoPrintEnabled(normStation);
  if (!options?.forceReprint && !autoEnabled) return false;

  const allItems = Array.isArray(ticket.items) ? ticket.items : [];
  const catalogMenuItems = useRestaurantStore.getState().menuItems || [];
  const stationItems = allItems
    .filter((i) => resolveMenuCatalogStation(i, catalogMenuItems, true) === normStation)
    .map((i) => ({ ...i, station: normStation }));
  if (stationItems.length === 0) return false;

  if (!options?.forceReprint && isKdsTicketPrinted(normStation, ticket)) {
    return false;
  }

  const hubStationStatus = ticket.kotDelivery?.[normStation]?.status;
  if (
    !options?.forceReprint &&
    (hubStationStatus === 'queued' || hubStationStatus === 'sent_to_agent' || hubStationStatus === 'printed')
  ) {
    markKdsTicketPrinted(normStation, ticket);
    options?.onPrinted?.(ticket.id);
    return false;
  }

  markKdsTicketPrinted(normStation, ticket);

  const stationLabel = getStationLabel(normStation);
  const filteredTicket: Ticket = {
    ...ticket,
    items: stationItems,
  };

  printQueue.push({
    ticket: filteredTicket,
    station: normStation,
    stationLabel,
    forceReprint: !!options?.forceReprint,
    onComplete: options?.onPrinted,
  });

  processNextPrintJob();
  return true;
}

export async function printKdsTestSlip(station: KdsStation): Promise<KdsTestPrintResult> {
  const normStation = normalizeStationKey(station);
  if (normStation === 'none') {
    return { success: true, printer: 'Front Desk (No KOT)' };
  }
  const stationLabel = getStationLabel(normStation);
  const testItemName =
    normStation === 'coffee'
      ? 'Iced Spanish Latte (Bar Test)'
      : normStation === 'fryer'
        ? 'Zinger Burger (Burger Test)'
        : 'Chicken Fajita Pizza (Pizza Test)';
  const testTableName =
    normStation === 'coffee'
      ? 'BAR PRINTER TEST (192.168.10.135)'
      : normStation === 'fryer'
        ? 'BURGER PRINTER TEST (192.168.10.133)'
        : 'PIZZA PRINTER TEST (192.168.10.134)';

  const testTicket: Ticket = {
    id: `TEST-${Date.now().toString().slice(-4)}`,
    tableId: 'TEST',
    tableName: testTableName,
    server: 'Kanaf Printer Check',
    status: 'pending',
    timePlaced: Date.now(),
    items: [
      {
        id: 'test-1',
        name: testItemName,
        qty: 1,
        price: 0,
        completed: false,
        itemStatus: 'pending',
        station: normStation,
        notes: `${stationLabel} Dedicated LAN Printer Verified`,
      },
    ],
  };

  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    try {
      const res = await fetch(`${window.location.origin}/api/print/kot`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticket: testTicket, station: normStation, forceReprint: true }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.success) {
        return { success: true, printer: data.printer };
      }
      return {
        success: false,
        agentOffline: !!data?.agentOffline,
        error: data?.error || 'Printer did not respond',
      };
    } catch (e: any) {
      return { success: false, error: e?.message || 'Unable to contact server' };
    }
  }

  printOrderSlip(testTicket, { stationLabel });
  return { success: true };
}
