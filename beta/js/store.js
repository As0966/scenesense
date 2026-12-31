// Everything the app remembers, kept only on this phone:
//   decisions      IndexedDB (can grow to months of history)
//   faults history, reminders, preferences   localStorage (small)
const Store = (() => {
  let db = null;
  const ready = new Promise(resolve => {
    try {
      const req = indexedDB.open("scenesense", 1);
      req.onupgradeneeded = () => {
        const s = req.result.createObjectStore("decisions", { keyPath: "id", autoIncrement: true });
        s.createIndex("at", "at");
      };
      req.onsuccess = () => { db = req.result; resolve(); };
      req.onerror = () => resolve();               // private mode: keep working without history
    } catch { resolve(); }
  });

  function tx(mode) { return db.transaction("decisions", mode).objectStore("decisions"); }

  async function addDecision(d) {
    await ready;
    if (!db) return;
    tx("readwrite").add(d);
  }

  // Decisions between two timestamps (ms), oldest first.
  async function decisionsBetween(from, to) {
    await ready;
    if (!db) return [];
    return new Promise(resolve => {
      const out = [];
      const req = tx("readonly").index("at").openCursor(IDBKeyRange.bound(from, to));
      req.onsuccess = () => {
        const c = req.result;
        if (c) { out.push(c.value); c.continue(); } else resolve(out);
      };
      req.onerror = () => resolve(out);
    });
  }

  function get(key, fallback) {
    try { const v = localStorage.getItem(`scenesense.c.${key}`); return v === null ? fallback : JSON.parse(v); }
    catch { return fallback; }
  }
  function set(key, value) {
    try { localStorage.setItem(`scenesense.c.${key}`, JSON.stringify(value)); } catch { /* full or private */ }
  }

  function addFaultEvent(code, on) {
    const h = get("faultHistory", []);
    h.unshift({ at: Date.now(), code, on });
    set("faultHistory", h.slice(0, 200));
  }

  return { addDecision, decisionsBetween, get, set, addFaultEvent };
})();
