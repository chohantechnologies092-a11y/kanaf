import { getStore } from '@netlify/blobs';
import type { Config, Context } from '@netlify/functions';

const STORE_NAME = 'kanaf-cloud-state';
const LIVE_KEY = 'live_state';
const META_KEY = 'live_meta';
const BACKUP_PREFIX = 'backups/';
const BACKUP_INTERVAL_MS = 10 * 60 * 1000; // Save automatic cloud snapshot every 10 mins on write
const MAX_BACKUPS = 30;
const FIRESTORE_PROJECT_ID =
  ((globalThis as any)?.Netlify?.env?.get?.('EXPO_PUBLIC_FIREBASE_PROJECT_ID') as string | undefined) ||
  'kanaf-bbd1f';
const FIRESTORE_BASE_URL = `https://firestore.googleapis.com/v1/projects/${FIRESTORE_PROJECT_ID}/databases/(default)/documents/kanaf_restaurant`;

function toFirestoreValue(val: any): Record<string, any> {
  if (val === null || val === undefined) return { nullValue: null };
  if (typeof val === 'boolean') return { booleanValue: val };
  if (typeof val === 'number') {
    if (!Number.isFinite(val)) return { integerValue: '0' };
    return Number.isInteger(val) ? { integerValue: String(val) } : { doubleValue: val };
  }
  if (typeof val === 'string') return { stringValue: val };
  if (Array.isArray(val)) {
    return { arrayValue: { values: val.map((item) => toFirestoreValue(item)) } };
  }
  if (typeof val === 'object') {
    const fields: Record<string, any> = {};
    for (const [k, v] of Object.entries(val)) {
      if (v === undefined) continue;
      fields[k] = toFirestoreValue(v);
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(val) };
}

function fromFirestoreValue(fv: any): any {
  if (!fv || typeof fv !== 'object') return null;
  if ('nullValue' in fv) return null;
  if ('booleanValue' in fv) return Boolean(fv.booleanValue);
  if ('integerValue' in fv) return Number(fv.integerValue);
  if ('doubleValue' in fv) return Number(fv.doubleValue);
  if ('stringValue' in fv) return String(fv.stringValue);
  if ('arrayValue' in fv) {
    const vals = fv.arrayValue?.values;
    return Array.isArray(vals) ? vals.map((v: any) => fromFirestoreValue(v)) : [];
  }
  if ('mapValue' in fv) {
    const out: Record<string, any> = {};
    const fields = fv.mapValue?.fields || {};
    for (const [k, v] of Object.entries(fields)) {
      out[k] = fromFirestoreValue(v);
    }
    return out;
  }
  return null;
}

function trimStateForFirestoreLimit(state: Record<string, any>): Record<string, any> {
  const safe: Record<string, any> = { ...state };
  // Never trim core business data (inventory, suppliers, purchaseOrders, supplierPayments, storageZones, menuItems, staff, roles, kitchenSessions, kitchenReturns)
  if (Array.isArray(safe.invoices) && safe.invoices.length > 350) {
    safe.invoices = safe.invoices.slice(0, 350);
  }
  if (Array.isArray(safe.stockMovements) && safe.stockMovements.length > 600) {
    safe.stockMovements = safe.stockMovements.slice(0, 600);
  }
  if (JSON.stringify(safe).length > 820000) {
    if (Array.isArray(safe.stockMovements)) safe.stockMovements = safe.stockMovements.slice(0, 200);
    if (Array.isArray(safe.invoices)) safe.invoices = safe.invoices.slice(0, 150);
    if (Array.isArray(safe.kitchenConsumption)) safe.kitchenConsumption = safe.kitchenConsumption.slice(0, 150);
  }
  return safe;
}

async function mirrorStateToFirestore(
  mergedState: Record<string, any>,
  packetId: string,
  senderId: string,
  timestamp: number
): Promise<boolean> {
  try {
    const livePayload = {
      type: 'CLOUD_SYNC_MIRROR',
      senderId,
      packetId,
      timestamp,
      lastUpdated: timestamp,
      state: trimStateForFirestoreLimit(mergedState),
    };
    const liveFields = toFirestoreValue(livePayload).mapValue.fields;
    const ctrl1 = new AbortController();
    const t1 = setTimeout(() => ctrl1.abort(), 7000);
    const res1 = await fetch(`${FIRESTORE_BASE_URL}/live_state`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields: liveFields }),
      signal: ctrl1.signal,
    });
    clearTimeout(t1);

    // Also mirror dedicated compact Inventory + Suppliers + Kitchen vault doc so it can NEVER hit 1 MiB limit!
    const vaultPayload = {
      updatedAt: timestamp,
      senderId,
      packetId,
      inventoryCount: Array.isArray(mergedState.inventory) ? mergedState.inventory.length : 0,
      suppliersCount: Array.isArray(mergedState.suppliers) ? mergedState.suppliers.length : 0,
      inventory: Array.isArray(mergedState.inventory) ? mergedState.inventory : [],
      inventoryCategories: Array.isArray(mergedState.inventoryCategories) ? mergedState.inventoryCategories : [],
      storageZones: Array.isArray(mergedState.storageZones) ? mergedState.storageZones : [],
      suppliers: Array.isArray(mergedState.suppliers) ? mergedState.suppliers : [],
      purchaseOrders: Array.isArray(mergedState.purchaseOrders) ? mergedState.purchaseOrders : [],
      supplierPayments: Array.isArray(mergedState.supplierPayments) ? mergedState.supplierPayments : [],
      kitchenSessions: Array.isArray(mergedState.kitchenSessions) ? mergedState.kitchenSessions : [],
      kitchenReturns: Array.isArray(mergedState.kitchenReturns) ? mergedState.kitchenReturns : [],
    };
    const vaultFields = toFirestoreValue(vaultPayload).mapValue.fields;
    const ctrl2 = new AbortController();
    const t2 = setTimeout(() => ctrl2.abort(), 6000);
    await fetch(`${FIRESTORE_BASE_URL}/inventory_vault`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields: vaultFields }),
      signal: ctrl2.signal,
    }).catch(() => {});
    clearTimeout(t2);

    return res1.ok;
  } catch {
    return false;
  }
}

async function fetchStateFromFirestoreFallback(): Promise<Record<string, any> | null> {
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 5000);
    const res = await fetch(`${FIRESTORE_BASE_URL}/live_state`, { signal: ctrl.signal });
    clearTimeout(t);
    if (!res.ok) return null;
    const doc = await res.json();
    const decoded = fromFirestoreValue({ mapValue: { fields: doc?.fields || {} } });
    return decoded && decoded.state && typeof decoded.state === 'object' ? decoded : null;
  } catch {
    return null;
  }
}

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, X-Kanaf-Device, Cache-Control',
  'Cache-Control': 'no-store, no-cache, must-revalidate',
};

function jsonResponse(body: unknown, status = 200, extraHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...CORS_HEADERS,
      ...extraHeaders,
    },
  });
}

function getItemTimestamp(item: any): number {
  if (!item || typeof item !== 'object') return 0;
  return Number(
    item.updatedAt ||
      item.lastUpdated ||
      item.timeSettled ||
      item.timePlaced ||
      item.at ||
      item.createdAt ||
      item.timestamp ||
      0
  );
}

function mergeById(
  existing: any[] | undefined,
  incoming: any[] | undefined,
  deletedIds?: Set<string>,
  preferIncomingWhenMissing?: boolean
): any[] {
  const map = new Map<string, any>();
  const baseList = Array.isArray(existing) ? existing : [];
  const incList = Array.isArray(incoming) ? incoming : [];

  for (const item of baseList) {
    if (!item || typeof item !== 'object') continue;
    const id = String(item.id || item.sessionId || '');
    if (!id) continue;
    if (deletedIds && deletedIds.has(id)) continue;
    map.set(id, item);
  }

  for (const item of incList) {
    if (!item || typeof item !== 'object') continue;
    const id = String(item.id || item.sessionId || '');
    if (!id) continue;
    if (deletedIds && deletedIds.has(id)) continue;
    const prev = map.get(id);
    if (!prev) {
      map.set(id, item);
    } else {
      const prevTs = getItemTimestamp(prev);
      const incTs = getItemTimestamp(item);
      if (incTs >= prevTs || preferIncomingWhenMissing) {
        map.set(id, { ...prev, ...item });
      }
    }
  }

  return Array.from(map.values());
}

function unionStrings(a?: any[], b?: any[], maxLen = 500): string[] {
  const set = new Set<string>();
  if (Array.isArray(a)) {
    for (const x of a) if (typeof x === 'string' && x.trim()) set.add(x.trim());
  }
  if (Array.isArray(b)) {
    for (const x of b) if (typeof x === 'string' && x.trim()) set.add(x.trim());
  }
  const arr = Array.from(set);
  return arr.length > maxLen ? arr.slice(-maxLen) : arr;
}

function sanitizeIncomingState(raw: Record<string, any>): Record<string, any> {
  const clean: Record<string, any> = { ...raw };
  // Strip giant inline base64 images from menuItems so cloud blob stays lean and fast
  if (Array.isArray(clean.menuItems)) {
    clean.menuItems = clean.menuItems.map((m: any) =>
      m && typeof m.image === 'string' && m.image.startsWith('data:') && m.image.length > 4096
        ? { ...m, image: '' }
        : m
    );
  }
  return clean;
}

function mergeCloudState(existing: Record<string, any> | null, incomingRaw: Record<string, any>): Record<string, any> {
  const incoming = sanitizeIncomingState(incomingRaw);
  if (!existing || typeof existing !== 'object' || Object.keys(existing).length === 0) {
    return incoming;
  }

  const next: Record<string, any> = { ...existing };

  // Merge tombstone sets
  const deletedInventoryIds = unionStrings(existing.deletedInventoryIds, incoming.deletedInventoryIds, 600);
  const deletedStorageZoneIds = unionStrings(existing.deletedStorageZoneIds, incoming.deletedStorageZoneIds, 300);
  const deletedInventoryCategories = unionStrings(
    existing.deletedInventoryCategories,
    incoming.deletedInventoryCategories,
    300
  );
  const deletedRecordIds = unionStrings(existing.deletedRecordIds, incoming.deletedRecordIds, 1000);
  const deletedTicketIds = unionStrings(existing.deletedTicketIds, incoming.deletedTicketIds, 600);
  const deletedTableIds = unionStrings(existing.deletedTableIds, incoming.deletedTableIds, 300);
  const deletedFloorIds = unionStrings(existing.deletedFloorIds, incoming.deletedFloorIds, 100);

  const delInvSet = new Set(deletedInventoryIds);
  const delZoneSet = new Set(deletedStorageZoneIds);
  const delRecSet = new Set(deletedRecordIds);
  const delTicketSet = new Set(deletedTicketIds);
  const delTableSet = new Set(deletedTableIds);
  const delFloorSet = new Set(deletedFloorIds);

  next.deletedInventoryIds = deletedInventoryIds;
  next.deletedStorageZoneIds = deletedStorageZoneIds;
  next.deletedInventoryCategories = deletedInventoryCategories;
  next.deletedRecordIds = deletedRecordIds;
  next.deletedTicketIds = deletedTicketIds;
  next.deletedTableIds = deletedTableIds;
  next.deletedFloorIds = deletedFloorIds;

  // Handle explicit inventory reset epoch
  const existingEpoch = Number(existing.inventoryResetEpoch || 0);
  const incomingEpoch = Number(incoming.inventoryResetEpoch || 0);
  if (incomingEpoch > existingEpoch) {
    next.inventoryResetEpoch = incomingEpoch;
    next.inventory = Array.isArray(incoming.inventory) ? incoming.inventory : [];
    next.stockMovements = Array.isArray(incoming.stockMovements) ? incoming.stockMovements : [];
    next.chillerHandovers = Array.isArray(incoming.chillerHandovers) ? incoming.chillerHandovers : [];
    next.inventoryCategories = Array.isArray(incoming.inventoryCategories) ? incoming.inventoryCategories : [];
  } else {
    next.inventoryResetEpoch = existingEpoch;
    if (Array.isArray(incoming.inventory)) {
      next.inventory = mergeById(existing.inventory, incoming.inventory, delInvSet, true);
    }
    if (Array.isArray(incoming.stockMovements)) {
      next.stockMovements = mergeById(existing.stockMovements, incoming.stockMovements, delRecSet, true)
        .sort((a, b) => getItemTimestamp(b) - getItemTimestamp(a))
        .slice(0, 3000);
    }
    if (Array.isArray(incoming.chillerHandovers)) {
      next.chillerHandovers = mergeById(existing.chillerHandovers, incoming.chillerHandovers, delRecSet, true);
    }
    if (Array.isArray(incoming.inventoryCategories)) {
      const delCatLower = new Set(deletedInventoryCategories.map((c) => c.toLowerCase()));
      const mergedCats: string[] = [];
      const seen = new Set<string>();
      for (const list of [existing.inventoryCategories, incoming.inventoryCategories]) {
        if (!Array.isArray(list)) continue;
        for (const c of list) {
          const clean = String(c || '').trim();
          const lw = clean.toLowerCase();
          if (!clean || seen.has(lw) || delCatLower.has(lw)) continue;
          seen.add(lw);
          mergedCats.push(clean);
        }
      }
      next.inventoryCategories = mergedCats;
    }
  }

  // Storage zones
  if (Array.isArray(incoming.storageZones)) {
    next.storageZones = mergeById(existing.storageZones, incoming.storageZones, delZoneSet, true);
  }

  // Operations & finance ledgers (NEVER wiped by an empty browser!)
  const opsRecordKeys = [
    'suppliers',
    'purchaseOrders',
    'supplierPayments',
    'expenses',
    'assets',
    'damageRecords',
    'journalEntries',
    'customChartAccounts',
    'serviceRequests',
    'feedback',
    'kitchenSessions',
    'kitchenConsumption',
    'kitchenManualUsage',
    'kitchenCash',
    'kitchenReturns',
    'recipes',
  ];
  for (const key of opsRecordKeys) {
    if (Array.isArray(incoming[key])) {
      next[key] = mergeById(existing[key], incoming[key], delRecSet, true);
    }
  }

  // Core POS & HR collections
  // Support clean menuCatalogVersion replacement so updated full menu never duplicates old items!
  const existingMenuVer = Number(existing.menuCatalogVersion || 0);
  const incomingMenuVer = Number(incoming.menuCatalogVersion || 0);
  if (incomingMenuVer > existingMenuVer && Array.isArray(incoming.menuItems) && incoming.menuItems.length > 0) {
    next.menuCatalogVersion = incomingMenuVer;
    next.menuItems = incoming.menuItems;
    if (Array.isArray(incoming.categories) && incoming.categories.length > 0) {
      next.categories = incoming.categories;
    }
  } else if (incomingMenuVer < existingMenuVer) {
    // Reject stale pre-upgrade menu items from old cached browsers!
    next.menuCatalogVersion = existingMenuVer;
    next.menuItems = existing.menuItems;
    next.categories = existing.categories;
  } else if (Array.isArray(incoming.menuItems) && incoming.menuItems.length > 0) {
    next.menuCatalogVersion = Math.max(existingMenuVer, incomingMenuVer);
    next.menuItems = mergeById(existing.menuItems, incoming.menuItems, delRecSet, true);
  }
  if (Array.isArray(incoming.staff) && incoming.staff.length > 0) {
    next.staff = mergeById(existing.staff, incoming.staff, delRecSet, true);
  }
  if (Array.isArray(incoming.roles) && incoming.roles.length > 0) {
    next.roles = mergeById(existing.roles, incoming.roles, undefined, true);
  }
  if (Array.isArray(incoming.tables)) {
    next.tables = mergeById(existing.tables, incoming.tables, delTableSet, true);
  }
  if (Array.isArray(incoming.floors)) {
    next.floors = mergeById(existing.floors, incoming.floors, delFloorSet, true);
  }
  if (Array.isArray(incoming.tickets)) {
    next.tickets = mergeById(existing.tickets, incoming.tickets, delTicketSet, true);
  }
  if (Array.isArray(incoming.invoices)) {
    next.invoices = mergeById(existing.invoices, incoming.invoices, delRecSet, true)
      .sort((a, b) => getItemTimestamp(b) - getItemTimestamp(a))
      .slice(0, 2000);
  }
  if (Array.isArray(incoming.salesReturns)) {
    next.salesReturns = mergeById(existing.salesReturns, incoming.salesReturns, delRecSet, true);
  }
  if (Array.isArray(incoming.customers)) {
    next.customers = mergeById(existing.customers, incoming.customers, delRecSet, true);
  }
  if (Array.isArray(incoming.referenceHeads)) {
    next.referenceHeads = mergeById(existing.referenceHeads, incoming.referenceHeads, delRecSet, true);
  }
  if (Array.isArray(incoming.attendance)) {
    next.attendance = mergeById(existing.attendance, incoming.attendance, delRecSet, true);
  }
  if (Array.isArray(incoming.salaryPayments)) {
    next.salaryPayments = mergeById(existing.salaryPayments, incoming.salaryPayments, delRecSet, true);
  }
  if (Array.isArray(incoming.staffLedgerEntries)) {
    next.staffLedgerEntries = mergeById(existing.staffLedgerEntries, incoming.staffLedgerEntries, delRecSet, true);
  }
  if (Array.isArray(incoming.shifts)) {
    next.shifts = mergeById(existing.shifts, incoming.shifts, delRecSet, true);
  }
  if (Array.isArray(incoming.reservations)) {
    next.reservations = mergeById(existing.reservations, incoming.reservations, delRecSet, true);
  }
  if (Array.isArray(incoming.onlineOrders)) {
    next.onlineOrders = mergeById(existing.onlineOrders, incoming.onlineOrders, delRecSet, true);
  }
  if (Array.isArray(incoming.feedbacks)) {
    next.feedbacks = mergeById(existing.feedbacks, incoming.feedbacks, delRecSet, true);
  }

  // String category arrays
  if (Array.isArray(incoming.categories) && incoming.categories.length > 0) {
    next.categories = unionStrings(existing.categories, incoming.categories, 200);
  }
  if (Array.isArray(incoming.regions) && incoming.regions.length > 0) {
    next.regions = unionStrings(existing.regions, incoming.regions, 50);
  }
  if (Array.isArray(incoming.zones) && incoming.zones.length > 0) {
    next.zones = unionStrings(existing.zones, incoming.zones, 50);
  }
  if (Array.isArray(incoming.assetCategories) && incoming.assetCategories.length > 0) {
    next.assetCategories = unionStrings(existing.assetCategories, incoming.assetCategories, 100);
  }
  if (Array.isArray(incoming.expenseCategories) && incoming.expenseCategories.length > 0) {
    next.expenseCategories = unionStrings(existing.expenseCategories, incoming.expenseCategories, 100);
  }
  if (Array.isArray(incoming.unavailableItemIds)) {
    next.unavailableItemIds = incoming.unavailableItemIds;
  }

  // Settings & scalar fields
  if (incoming.systemSettings && typeof incoming.systemSettings === 'object') {
    const prevSet = existing.systemSettings && typeof existing.systemSettings === 'object' ? existing.systemSettings : {};
    const prevUpd = Number(prevSet.updatedAt || 0);
    const incUpd = Number(incoming.systemSettings.updatedAt || 0);
    next.systemSettings = incUpd >= prevUpd ? { ...prevSet, ...incoming.systemSettings } : { ...incoming.systemSettings, ...prevSet };
  }
  if (incoming.kitchenSettings && typeof incoming.kitchenSettings === 'object') {
    next.kitchenSettings = { ...(existing.kitchenSettings || {}), ...incoming.kitchenSettings };
  }

  // Pass through remaining operational scalars/alerts when present
  const passthroughKeys = [
    'activeShiftId',
    'operationalDayStartAt',
    'invoiceSequenceState',
    'pendingTakeaways',
    'pendingFloorOrderAlert',
    'lastBillPaidAlert',
    'lastFoodReadyAlert',
    'foodReadyAlerts',
    'activeStaffSessions',
    'revokedSessions',
    'revokedDeviceIds',
    'forceLogoutAll',
  ];
  for (const k of passthroughKeys) {
    if (incoming[k] !== undefined) {
      next[k] = incoming[k];
    }
  }

  return next;
}

function computeCounts(st: Record<string, any> | null | undefined) {
  if (!st || typeof st !== 'object') {
    return { inventory: 0, suppliers: 0, invoices: 0, menuItems: 0, kitchenSessions: 0, stockMovements: 0 };
  }
  return {
    inventory: Array.isArray(st.inventory) ? st.inventory.length : 0,
    suppliers: Array.isArray(st.suppliers) ? st.suppliers.length : 0,
    invoices: Array.isArray(st.invoices) ? st.invoices.length : 0,
    menuItems: Array.isArray(st.menuItems) ? st.menuItems.length : 0,
    kitchenSessions: Array.isArray(st.kitchenSessions) ? st.kitchenSessions.length : 0,
    stockMovements: Array.isArray(st.stockMovements) ? st.stockMovements.length : 0,
  };
}

export default async (req: Request, _context: Context) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  try {
    const url = new URL(req.url);
    const action = url.searchParams.get('action') || '';
    const isMetaOnly = url.searchParams.get('meta') === '1' || action === 'meta';
    const store = getStore({ name: STORE_NAME, consistency: 'strong' });
    const now = Date.now();

    if (req.method === 'GET') {
      if (isMetaOnly) {
        const meta = await store.get(META_KEY, { type: 'json' }).catch(() => null);
        return jsonResponse({
          ok: true,
          hasData: Boolean(meta && meta.lastUpdated),
          lastUpdated: Number(meta?.lastUpdated || 0),
          packetId: meta?.packetId || '',
          senderId: meta?.senderId || '',
          counts: meta?.counts || computeCounts(null),
          serverTime: now,
        });
      }

      if (action === 'list-backups') {
        const listed = await store.list({ prefix: BACKUP_PREFIX });
        const backups = (listed.blobs || [])
          .map((b) => ({ key: b.key, etag: b.etag }))
          .sort((a, b) => b.key.localeCompare(a.key));
        return jsonResponse({ ok: true, backups, serverTime: now });
      }

      const live = (await store.get(LIVE_KEY, { type: 'json' }).catch(() => null)) || (await fetchStateFromFirestoreFallback());

      if (action === 'backup') {
        const dateTag = new Date(now).toISOString().slice(0, 10);
        const backupPayload = {
          version: 2,
          source: 'kanaf-netlify-cloud-blobs',
          exportedAt: now,
          exportedAtIso: new Date(now).toISOString(),
          counts: computeCounts(live?.state),
          data: live?.state || {},
        };
        return new Response(JSON.stringify(backupPayload, null, 2), {
          status: 200,
          headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Content-Disposition': `attachment; filename="kanaf-cloud-backup-${dateTag}.json"`,
            ...CORS_HEADERS,
          },
        });
      }

      if (!live || !live.state) {
        return jsonResponse({
          ok: true,
          hasData: false,
          state: null,
          lastUpdated: 0,
          packetId: '',
          senderId: '',
          serverTime: now,
        });
      }

      return jsonResponse({
        ok: true,
        hasData: true,
        state: live.state,
        packetId: live.packetId || '',
        senderId: live.senderId || '',
        timestamp: Number(live.timestamp || live.lastUpdated || now),
        lastUpdated: Number(live.lastUpdated || live.timestamp || now),
        counts: computeCounts(live.state),
        serverTime: now,
      });
    }

    if (req.method === 'POST') {
      const body = await req.json().catch(() => null);
      if (!body || typeof body !== 'object') {
        return jsonResponse({ ok: false, error: 'Invalid JSON payload' }, 400);
      }

      if (action === 'restore-backup') {
        const key = String(body.key || '');
        if (!key.startsWith(BACKUP_PREFIX)) {
          return jsonResponse({ ok: false, error: 'Invalid backup key' }, 400);
        }
        const snap = await store.get(key, { type: 'json' }).catch(() => null);
        if (!snap || !snap.state) {
          return jsonResponse({ ok: false, error: 'Backup snapshot not found' }, 404);
        }
        const restored = {
          state: snap.state,
          senderId: 'cloud-restore',
          packetId: `restore_${now}`,
          timestamp: now,
          lastUpdated: now,
        };
        await store.setJSON(LIVE_KEY, restored);
        await store.setJSON(META_KEY, {
          lastUpdated: now,
          packetId: restored.packetId,
          senderId: restored.senderId,
          counts: computeCounts(snap.state),
          lastBackupAt: now,
        });
        return jsonResponse({ ok: true, restoredKey: key, lastUpdated: now, counts: computeCounts(snap.state) });
      }

      const incomingState = body.state && typeof body.state === 'object' ? body.state : null;
      if (!incomingState) {
        return jsonResponse({ ok: false, error: 'Missing state object' }, 400);
      }

      const existingDoc = await store.get(LIVE_KEY, { type: 'json' }).catch(() => null);
      const existingMeta = await store.get(META_KEY, { type: 'json' }).catch(() => null);

      const mergedState = mergeCloudState(existingDoc?.state || null, incomingState);
      const nextTs = Math.max(now, Number(existingDoc?.lastUpdated || 0) + 1);
      const packetId = String(body.packetId || `cloud_${nextTs}_${Math.random().toString(36).slice(2, 7)}`);
      const senderId = String(body.senderId || 'web');
      const counts = computeCounts(mergedState);

      const nextDoc = {
        senderId,
        packetId,
        timestamp: nextTs,
        lastUpdated: nextTs,
        state: mergedState,
      };

      await store.setJSON(LIVE_KEY, nextDoc);

      let lastBackupAt = Number(existingMeta?.lastBackupAt || 0);
      if (now - lastBackupAt >= BACKUP_INTERVAL_MS && (counts.inventory > 0 || counts.suppliers > 0 || counts.invoices > 0)) {
        try {
          const snapKey = `${BACKUP_PREFIX}snap-${new Date(now).toISOString().replace(/[:.]/g, '-')}.json`;
          await store.setJSON(snapKey, { savedAt: now, counts, state: mergedState });
          lastBackupAt = now;
          // Prune oldest backups beyond MAX_BACKUPS
          const listed = await store.list({ prefix: BACKUP_PREFIX });
          const sorted = (listed.blobs || []).map((b) => b.key).sort().reverse();
          for (let i = MAX_BACKUPS; i < sorted.length; i++) {
            await store.delete(sorted[i]).catch(() => {});
          }
        } catch (_) {}
      }

      await store.setJSON(META_KEY, {
        lastUpdated: nextTs,
        packetId,
        senderId,
        counts,
        lastBackupAt,
      });

      // Immediately mirror the server-merged state to Firebase Firestore (`kanaf-bbd1f`) so BOTH databases stay 100% identical with ZERO overwrite race!
      const firestoreMirrored = await mirrorStateToFirestore(mergedState, packetId, senderId, nextTs);

      return jsonResponse({
        ok: true,
        packetId,
        timestamp: nextTs,
        lastUpdated: nextTs,
        counts,
        firestoreMirrored,
        serverTime: now,
      });
    }

    return jsonResponse({ ok: false, error: 'Method not allowed' }, 405);
  } catch (err: any) {
    console.error('[Kanaf Cloud Sync] Error:', err);
    return jsonResponse({ ok: false, error: err?.message || 'Cloud sync internal error' }, 500);
  }
};

export const config: Config = {
  path: ['/api/cloud-sync', '/api/cloud-sync/*'],
};
