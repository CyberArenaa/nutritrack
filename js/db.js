// Tiny IndexedDB wrapper. Everything stays on the device.
const DB_NAME = 'nutritrack';
const DB_VERSION = 1;
export const STORES = ['foods', 'entries', 'weights', 'water', 'templates', 'kv'];
const DATED = ['entries', 'weights', 'water'];

let dbp = null;
export function open() {
  if (dbp) return dbp;
  dbp = new Promise((resolve, reject) => {
    const r = indexedDB.open(DB_NAME, DB_VERSION);
    r.onupgradeneeded = () => {
      const db = r.result;
      for (const s of STORES) {
        if (db.objectStoreNames.contains(s)) continue;
        const st = db.createObjectStore(s, { keyPath: s === 'kv' ? 'key' : 'id' });
        if (DATED.includes(s)) st.createIndex('date', 'date');
      }
    };
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
    r.onblocked = () => reject(new Error('IndexedDB blocked'));
  });
  return dbp;
}

function tx(stores, mode, fn) {
  return open().then(db => new Promise((resolve, reject) => {
    const t = db.transaction(stores, mode);
    let out;
    const req = fn(t);
    if (req && 'onsuccess' in req) req.onsuccess = () => { out = req.result; };
    t.oncomplete = () => resolve(out);
    t.onerror = () => reject(t.error);
    t.onabort = () => reject(t.error || new Error('transaction aborted'));
  }));
}

export const all = s => tx(s, 'readonly', t => t.objectStore(s).getAll());
export const get = (s, k) => tx(s, 'readonly', t => t.objectStore(s).get(k));
export const put = (s, v) => tx(s, 'readwrite', t => t.objectStore(s).put(v)).then(() => v);
export const del = (s, k) => tx(s, 'readwrite', t => t.objectStore(s).delete(k));
export const byDate = (s, d) => tx(s, 'readonly', t => t.objectStore(s).index('date').getAll(d));
export const byRange = (s, a, b) =>
  tx(s, 'readonly', t => t.objectStore(s).index('date').getAll(IDBKeyRange.bound(a, b)));
export const putMany = (s, arr) => tx(s, 'readwrite', t => { const st = t.objectStore(s); arr.forEach(v => st.put(v)); });
export const delMany = (s, keys) => tx(s, 'readwrite', t => { const st = t.objectStore(s); keys.forEach(k => st.delete(k)); });

export async function exportAll() {
  const data = {};
  for (const s of STORES) data[s] = await all(s);
  data.kv = data.kv.filter(x => x.key !== 'intro'); // video/GIF blob: too big for a JSON backup
  return { app: 'nutritrack', format: 1, exported: new Date().toISOString(), data };
}

export function validBackup(d) {
  return !!(d && d.app === 'nutritrack' && d.data && STORES.every(s => Array.isArray(d.data[s])));
}

/** Replace everything in one atomic transaction (all or nothing). */
export function importAll(backup) {
  if (!validBackup(backup)) return Promise.reject(new Error('invalid backup'));
  return tx(STORES, 'readwrite', t => {
    for (const s of STORES) {
      const st = t.objectStore(s);
      st.clear();
      backup.data[s].forEach(v => st.put(v));
    }
  });
}

export const clearAll = () => tx(STORES, 'readwrite', t => { STORES.forEach(s => t.objectStore(s).clear()); });
