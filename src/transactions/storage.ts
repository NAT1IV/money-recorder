import type { Transaction } from "./types";

const DB_NAME = "money-recorder";
const DB_VERSION = 1;
const STORE_NAME = "transactions";

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        const store = database.createObjectStore(STORE_NAME, { keyPath: "id" });
        store.createIndex("date", "date");
        store.createIndex("sourceInvoiceId", "sourceInvoiceId");
      }
    };

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}

function withStore<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => IDBRequest<T> | void): Promise<T | void> {
  return openDatabase().then(
    (database) =>
      new Promise((resolve, reject) => {
        const transaction = database.transaction(STORE_NAME, mode);
        const store = transaction.objectStore(STORE_NAME);
        const request = work(store);

        transaction.oncomplete = () => {
          database.close();
          resolve(request ? request.result : undefined);
        };
        transaction.onerror = () => {
          database.close();
          reject(transaction.error);
        };
      })
  );
}

export async function getTransactions(): Promise<Transaction[]> {
  return ((await withStore("readonly", (store) => store.getAll())) as Transaction[] | undefined) ?? [];
}

export async function putTransaction(transaction: Transaction): Promise<void> {
  await withStore("readwrite", (store) => store.put(transaction));
}

export async function deleteStoredTransaction(id: string): Promise<void> {
  await withStore("readwrite", (store) => store.delete(id));
}

export async function replaceStoredTransactions(transactions: Transaction[]): Promise<void> {
  await withStore("readwrite", (store) => {
    store.clear();
    for (const transaction of transactions) {
      store.put(transaction);
    }
  });
}
