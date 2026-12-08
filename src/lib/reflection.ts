const DB_NAME = "indic-mind-local";
const STORE_NAME = "reflections";

export type Reflection = { id: number; text: string; savedAt: string };

function openDatabase(): Promise<IDBDatabase> {
  if (typeof indexedDB === "undefined") return Promise.reject(new Error("Browser storage is unavailable."));
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE_NAME, { keyPath: "id", autoIncrement: true });
    request.onerror = () => reject(request.error ?? new Error("Could not open local storage."));
    request.onsuccess = () => resolve(request.result);
  });
}

export function saveReflection(text: string): Promise<void> {
  if (!text.trim()) return Promise.resolve();
  return openDatabase().then((database) => new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");
    transaction.objectStore(STORE_NAME).add({ text: text.trim(), savedAt: new Date().toISOString() });
    transaction.oncomplete = () => { database.close(); resolve(); };
    transaction.onerror = () => { database.close(); reject(transaction.error); };
  }));
}

export function listReflections(): Promise<Reflection[]> {
  return openDatabase().then((database) => new Promise((resolve, reject) => {
    const request = database.transaction(STORE_NAME, "readonly").objectStore(STORE_NAME).getAll();
    request.onsuccess = () => { database.close(); resolve((request.result as Reflection[]).sort((a, b) => b.savedAt.localeCompare(a.savedAt))); };
    request.onerror = () => { database.close(); reject(request.error); };
  }));
}

export function deleteAllReflections(): Promise<void> {
  return openDatabase().then((database) => new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");
    transaction.objectStore(STORE_NAME).clear();
    transaction.oncomplete = () => { database.close(); resolve(); };
    transaction.onerror = () => { database.close(); reject(transaction.error); };
  }));
}
