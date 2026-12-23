const DB_NAME = "indic-mind-local";
const STORE_NAME = "reflections";

export type Decision = { question: string; citations: string[] };
export type Reflection = {
  id: number;
  text: string;
  savedAt: string;
  decision?: Decision;
  followUps?: { savedAt: string; text: string }[];
};

function openDatabase(): Promise<IDBDatabase> {
  if (typeof indexedDB === "undefined") return Promise.reject(new Error("Browser storage is unavailable."));
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE_NAME, { keyPath: "id", autoIncrement: true });
    request.onerror = () => reject(request.error ?? new Error("Could not open local storage."));
    request.onsuccess = () => resolve(request.result);
  });
}

export function saveReflection(text: string, decision?: Decision): Promise<void> {
  if (!text.trim()) return Promise.resolve();
  return openDatabase().then((database) => new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");
    transaction.objectStore(STORE_NAME).add({ text: text.trim(), savedAt: new Date().toISOString(), decision });
    transaction.oncomplete = () => { database.close(); resolve(); };
    transaction.onerror = () => { database.close(); reject(transaction.error); };
  }));
}

export async function addFollowUp(id: number, text: string): Promise<void> {
  if (!text.trim()) return;
  const database = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.get(id);
    request.onsuccess = () => {
      const item: Reflection | undefined = request.result;
      if (!item) { transaction.abort(); return; }
      store.put({ ...item, followUps: [...(item.followUps ?? []), { savedAt: new Date().toISOString(), text: text.trim() }] });
    };
    transaction.oncomplete = () => { database.close(); resolve(); };
    transaction.onabort = () => { database.close(); reject(transaction.error ?? new Error("Note unavailable.")); };
  });
}

export function listReflections(): Promise<Reflection[]> {
  return openDatabase().then((database) => new Promise((resolve, reject) => {
    const request = database.transaction(STORE_NAME, "readonly").objectStore(STORE_NAME).getAll();
    request.onsuccess = () => { database.close(); resolve((request.result as Reflection[]).sort((a, b) => b.savedAt.localeCompare(a.savedAt))); };
    request.onerror = () => { database.close(); reject(request.error); };
  }));
}

export async function deleteAllReflections(reviewed: readonly Reflection[]): Promise<boolean> {
  if (!reviewed.length) return false;
  const snapshot = new Map(reviewed.map(note => [note.id, JSON.stringify(note)]));
  const database = await openDatabase();
  try {
    return await new Promise<boolean>((resolve, reject) => {
      // Check and clear under one write lock so another tab cannot slip in an edit.
      const transaction = database.transaction(STORE_NAME, "readwrite");
      const store = transaction.objectStore(STORE_NAME);
      const request = store.getAll();
      let matched = false;
      request.onsuccess = () => {
        const current: Reflection[] = request.result;
        matched = current.length === snapshot.size &&
          current.every(note => snapshot.get(note.id) === JSON.stringify(note));
        if (matched) store.clear();
      };
      transaction.oncomplete = () => resolve(matched);
      transaction.onabort = () => reject(transaction.error ?? new Error("Could not delete notes."));
    });
  } finally {
    database.close();
  }
}
