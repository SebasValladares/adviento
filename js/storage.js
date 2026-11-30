import { createDefaultCalendar, SEED_CALENDAR } from './seed-data.js';

const DB_NAME = 'advent_studio_db';
const DB_VERSION = 1;
const DRAFTS_STORE = 'drafts';
const MEDIA_STORE = 'media';
const DRAFT_KEY = 'current';
const OPENED_PREFIX = 'advent_opened_';

const objectUrlCache = new Map();
const inFlightObjectUrls = new Map();

function generateUuid() {
  const cryptoObj = globalThis.crypto;
  if (cryptoObj && typeof cryptoObj.randomUUID === 'function') {
    return cryptoObj.randomUUID();
  }
  if (cryptoObj && typeof cryptoObj.getRandomValues === 'function') {
    const bytes = new Uint8Array(16);
    cryptoObj.getRandomValues(bytes);
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }
  const timePart = Date.now().toString(16).padStart(12, '0');
  const randA = Math.floor(Math.random() * 0xffffffff).toString(16).padStart(8, '0');
  const randB = Math.floor(Math.random() * 0xffffffff).toString(16).padStart(8, '0');
  return `${timePart.slice(0, 8)}-${timePart.slice(8, 12)}-4${randA.slice(1, 4)}-8${randA.slice(5, 8)}-${randB}${randA.slice(0, 4)}`;
}

function cloneMediaRef(ref) {
  if (!ref || typeof ref !== 'object') {
    return null;
  }
  const type = ref.type;
  if (type === 'idb' && typeof ref.id === 'string' && ref.id) {
    const out = { type: 'idb', id: ref.id };
    if (typeof ref.mime === 'string') out.mime = ref.mime;
    if (typeof ref.name === 'string') out.name = ref.name;
    if (Number.isFinite(ref.size)) out.size = ref.size;
    return out;
  }
  if ((type === 'asset' || type === 'data') && typeof ref.url === 'string' && ref.url) {
    const out = { type, url: ref.url };
    if (typeof ref.mime === 'string') out.mime = ref.mime;
    if (typeof ref.name === 'string') out.name = ref.name;
    if (Number.isFinite(ref.size)) out.size = ref.size;
    return out;
  }
  return null;
}

function cloneDoor(rawDoor) {
  if (!rawDoor || typeof rawDoor !== 'object') {
    return {};
  }
  const door = {};
  if (typeof rawDoor.text === 'string' && rawDoor.text.length > 0) {
    door.text = rawDoor.text;
  }
  if (Array.isArray(rawDoor.photos) && rawDoor.photos.length > 0) {
    const photos = rawDoor.photos.map(cloneMediaRef).filter(Boolean);
    if (photos.length > 0) {
      door.photos = photos;
    }
  }
  if (rawDoor.audio) {
    const audio = cloneMediaRef(rawDoor.audio);
    if (audio) door.audio = audio;
  }
  if (rawDoor.video) {
    const video = cloneMediaRef(rawDoor.video);
    if (video) door.video = video;
  }
  if (typeof rawDoor.link === 'string' && rawDoor.link.length > 0) {
    door.link = rawDoor.link;
  }
  if (typeof rawDoor.vale === 'string' && rawDoor.vale.length > 0) {
    door.vale = rawDoor.vale;
  }
  return door;
}

function normalizeCalendarData(raw) {
  const base = createDefaultCalendar();
  if (!raw || typeof raw !== 'object') {
    return base;
  }
  if (typeof raw.id === 'string' && raw.id.trim()) base.id = raw.id.trim();
  if (typeof raw.to === 'string') base.to = raw.to;
  if (typeof raw.from === 'string') base.from = raw.from;
  if (typeof raw.lang === 'string' && raw.lang.trim()) base.lang = raw.lang.trim();
  if (raw.wrapper === 'sobre' || raw.wrapper === 'caja' || raw.wrapper === 'puerta') {
    base.wrapper = raw.wrapper;
  }
  if (raw.theme === 'clasico' || raw.theme === 'noche' || raw.theme === 'papel') {
    base.theme = raw.theme;
  }
  if (typeof raw.startDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.startDate)) {
    base.startDate = raw.startDate;
  }
  if (Number.isInteger(raw.days) && raw.days >= 1) {
    base.days = raw.days;
  }
  if (typeof raw.timezone === 'string' && raw.timezone.trim()) {
    base.timezone = raw.timezone.trim();
  }
  if (raw.exported === true) {
    base.exported = true;
  }

  const totalDays = base.days || 24;
  const rawDoors = raw.doors && typeof raw.doors === 'object' ? raw.doors : null;
  const doors = {};
  for (let day = 1; day <= totalDays; day += 1) {
    const key = String(day);
    if (rawDoors && Object.prototype.hasOwnProperty.call(rawDoors, key)) {
      doors[key] = cloneDoor(rawDoors[key]);
    } else {
      doors[key] = base.doors[key] ? cloneDoor(base.doors[key]) : {};
    }
  }
  base.doors = doors;
  return base;
}

function readExportedSeedFromDom() {
  if (typeof document === 'undefined' || typeof document.getElementById !== 'function') {
    return null;
  }
  const scriptEl = document.getElementById('advent-seed-data');
  if (!scriptEl) {
    return null;
  }
  try {
    const parsed = JSON.parse(scriptEl.textContent || '');
    if (parsed && typeof parsed === 'object' && parsed.exported === true) {
      return parsed;
    }
  } catch {
    return null;
  }
  return null;
}

function openStudioDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is unavailable in this environment'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(DRAFTS_STORE)) {
        db.createObjectStore(DRAFTS_STORE);
      }
      if (!db.objectStoreNames.contains(MEDIA_STORE)) {
        db.createObjectStore(MEDIA_STORE);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Failed to open IndexedDB'));
    request.onblocked = () => reject(new Error('IndexedDB open blocked'));
  });
}

async function withDb(storeNames, mode, fn) {
  const db = await openStudioDb();
  return new Promise((resolve, reject) => {
    let result;
    const tx = db.transaction(storeNames, mode);
    tx.oncomplete = () => {
      db.close();
      resolve(result);
    };
    tx.onerror = () => {
      const err = tx.error || new Error('IndexedDB transaction failed');
      db.close();
      reject(err);
    };
    tx.onabort = () => {
      const err = tx.error || new Error('IndexedDB transaction aborted');
      db.close();
      reject(err);
    };
    try {
      const maybePromise = fn(tx, (val) => {
        result = val;
      });
      if (maybePromise && typeof maybePromise.catch === 'function') {
        maybePromise.catch((err) => {
          try {
            tx.abort();
          } catch {
            // Ignore abort error
          }
          reject(err);
        });
      }
    } catch (err) {
      try {
        tx.abort();
      } catch {
        // Ignore abort error
      }
      reject(err);
    }
  });
}

function requestToPromise(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('IndexedDB request failed'));
  });
}

function collectSeedIdbIds() {
  const ids = new Set();
  const doors = SEED_CALENDAR?.doors || {};
  for (const key of Object.keys(doors)) {
    const door = doors[key];
    if (!door) continue;
    if (Array.isArray(door.photos)) {
      for (const p of door.photos) {
        if (p?.type === 'idb' && p.id) ids.add(p.id);
      }
    }
    if (door.audio?.type === 'idb' && door.audio.id) ids.add(door.audio.id);
    if (door.video?.type === 'idb' && door.video.id) ids.add(door.video.id);
  }
  return ids;
}

export async function loadCalendarState() {
  const globalExport = globalThis.__ADVENT_EXPORTED_DATA__;
  if (globalExport && typeof globalExport === 'object') {
    return normalizeCalendarData(globalExport);
  }

  const domExport = readExportedSeedFromDom();
  if (domExport) {
    return normalizeCalendarData(domExport);
  }

  try {
    const draft = await withDb([DRAFTS_STORE], 'readonly', async (tx, setResult) => {
      const store = tx.objectStore(DRAFTS_STORE);
      const val = await requestToPromise(store.get(DRAFT_KEY));
      setResult(val);
    });
    if (draft && typeof draft === 'object') {
      return normalizeCalendarData(draft);
    }
  } catch {
    // Fall back to default calendar when IDB is unavailable or fails
  }

  return createDefaultCalendar();
}

export async function saveDraft(calendarData) {
  if (!calendarData || typeof calendarData !== 'object') {
    throw new TypeError('calendarData must be an object');
  }
  const normalized = normalizeCalendarData(calendarData);
  await withDb([DRAFTS_STORE], 'readwrite', async (tx, setResult) => {
    const store = tx.objectStore(DRAFTS_STORE);
    await requestToPromise(store.put(normalized, DRAFT_KEY));
    setResult(normalized);
  });
  return normalized;
}

export async function resetDraft() {
  for (const url of objectUrlCache.values()) {
    try {
      URL.revokeObjectURL(url);
    } catch {
      // Ignore revoke errors
    }
  }
  objectUrlCache.clear();
  inFlightObjectUrls.clear();

  const seedIdbIds = collectSeedIdbIds();
  try {
    await withDb([DRAFTS_STORE, MEDIA_STORE], 'readwrite', async (tx) => {
      const draftsStore = tx.objectStore(DRAFTS_STORE);
      const mediaStore = tx.objectStore(MEDIA_STORE);
      await requestToPromise(draftsStore.delete(DRAFT_KEY));
      if (seedIdbIds.size === 0) {
        await requestToPromise(mediaStore.clear());
      } else {
        const keys = await requestToPromise(mediaStore.getAllKeys());
        for (const key of keys) {
          if (!seedIdbIds.has(key)) {
            await requestToPromise(mediaStore.delete(key));
          }
        }
      }
    });
  } catch {
    // If IDB is unavailable, still return a clean default calendar
  }

  return createDefaultCalendar();
}

export async function putMediaBlob(blob, meta = {}) {
  if (!(blob instanceof Blob)) {
    throw new TypeError('putMediaBlob requires a Blob or File');
  }
  const id = generateUuid();
  const mime =
    (typeof meta.mime === 'string' && meta.mime) ||
    blob.type ||
    'application/octet-stream';
  const name =
    (typeof meta.name === 'string' && meta.name) ||
    (typeof blob.name === 'string' && blob.name) ||
    `media-${id}`;
  const size = Number.isFinite(meta.size) ? meta.size : blob.size;

  const record = {
    blob,
    mime,
    name,
    size,
    updatedAt: Date.now(),
  };

  await withDb([MEDIA_STORE], 'readwrite', async (tx) => {
    const store = tx.objectStore(MEDIA_STORE);
    await requestToPromise(store.put(record, id));
  });

  return {
    type: 'idb',
    id,
    mime,
    name,
    size,
  };
}

export async function getMediaBlob(id) {
  if (typeof id !== 'string' || !id) {
    return null;
  }
  try {
    const record = await withDb([MEDIA_STORE], 'readonly', async (tx, setResult) => {
      const store = tx.objectStore(MEDIA_STORE);
      const val = await requestToPromise(store.get(id));
      setResult(val);
    });
    if (record instanceof Blob) {
      return record;
    }
    if (record && record.blob instanceof Blob) {
      return record.blob;
    }
    return null;
  } catch {
    return null;
  }
}

export async function deleteMediaBlob(id) {
  if (typeof id !== 'string' || !id) {
    return;
  }
  const cachedUrl = objectUrlCache.get(id);
  if (cachedUrl) {
    try {
      URL.revokeObjectURL(cachedUrl);
    } catch {
      // Ignore revoke errors
    }
    objectUrlCache.delete(id);
  }
  inFlightObjectUrls.delete(id);

  try {
    await withDb([MEDIA_STORE], 'readwrite', async (tx) => {
      const store = tx.objectStore(MEDIA_STORE);
      await requestToPromise(store.delete(id));
    });
  } catch {
    // Ignore IDB delete error if unavailable
  }
}

export async function resolveMediaSrc(mediaRef) {
  if (!mediaRef || typeof mediaRef !== 'object') {
    return null;
  }
  if (mediaRef.type === 'asset' || mediaRef.type === 'data') {
    return typeof mediaRef.url === 'string' && mediaRef.url ? mediaRef.url : null;
  }
  if (mediaRef.type === 'idb') {
    const id = mediaRef.id;
    if (typeof id !== 'string' || !id) {
      return null;
    }
    if (objectUrlCache.has(id)) {
      return objectUrlCache.get(id);
    }
    if (inFlightObjectUrls.has(id)) {
      return inFlightObjectUrls.get(id);
    }
    const promise = (async () => {
      const blob = await getMediaBlob(id);
      if (!(blob instanceof Blob)) {
        return null;
      }
      const url = URL.createObjectURL(blob);
      objectUrlCache.set(id, url);
      return url;
    })();
    inFlightObjectUrls.set(id, promise);
    try {
      return await promise;
    } finally {
      inFlightObjectUrls.delete(id);
    }
  }
  return null;
}

export function getOpenedDoors(calendarId) {
  const key = `${OPENED_PREFIX}${calendarId || 'gaby-2026'}`;
  try {
    const raw = globalThis.localStorage?.getItem(key);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    const valid = new Set();
    for (const item of parsed) {
      if (Number.isInteger(item) && item >= 1) {
        valid.add(item);
      }
    }
    return Array.from(valid).sort((a, b) => a - b);
  } catch {
    return [];
  }
}

export function markDoorOpened(calendarId, dayNumber) {
  const current = getOpenedDoors(calendarId);
  if (!Number.isInteger(dayNumber) || dayNumber < 1) {
    return current;
  }
  const set = new Set(current);
  set.add(dayNumber);
  const updated = Array.from(set).sort((a, b) => a - b);
  const key = `${OPENED_PREFIX}${calendarId || 'gaby-2026'}`;
  try {
    globalThis.localStorage?.setItem(key, JSON.stringify(updated));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
  return updated;
}
