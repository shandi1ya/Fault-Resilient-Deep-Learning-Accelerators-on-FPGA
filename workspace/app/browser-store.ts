import type { Entry } from "./model";

// Each save updates the current entry and its revision in one transaction.
export function openNotebook(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("btp-lab", 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      db.createObjectStore("current", { keyPath: "id" });
      db.createObjectStore("history", { keyPath: ["id", "version"] })
        .createIndex("byEntry", "id");
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = request.onblocked = () => reject(new Error("Storage unavailable"));
  });
}

export function readNotebook(db: IDBDatabase, id?: string): Promise<Entry[]> {
  return new Promise((resolve, reject) => {
    const request = id
      ? db.transaction("history").objectStore("history").index("byEntry").getAll(id)
      : db.transaction("current").objectStore("current").getAll();
    request.onsuccess = () => resolve(id ? request.result.reverse() : request.result);
    request.onerror = () => reject(request.error);
  });
}

export function saveToNotebook(db: IDBDatabase, entry: Entry): Promise<Entry | null> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(["current", "history"], "readwrite");
    const current = tx.objectStore("current");
    const latest = current.get(entry.id);
    let saved: Entry | null = null;
    latest.onsuccess = () => {
      if ((latest.result?.version ?? 0) !== entry.version) return;
      saved = { ...entry, version: entry.version + 1, updated: new Date().toISOString() };
      current.put(saved);
      tx.objectStore("history").add(saved);
    };
    tx.oncomplete = () => resolve(saved);
    tx.onabort = () => reject(new Error("Could not save. Check your browser storage and try again."));
  });
}
