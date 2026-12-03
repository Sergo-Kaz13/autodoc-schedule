"use strict";

const DATABASE_NAME = "AutodocSchedule";
const DATABASE_VERSION = 1;
const STORE_NAME = "schedule";

let databasePromise;

function openScheduleDatabase() {
  if (!databasePromise) {
    databasePromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);

      request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains(STORE_NAME)) {
          database.createObjectStore(STORE_NAME, { keyPath: "id" });
        }
      };

      request.onsuccess = () => {
        const database = request.result;
        database.onversionchange = () => {
          database.close();
          databasePromise = null;
        };
        resolve(database);
      };

      request.onerror = () => {
        reject(
          request.error || new Error("Не вдалося відкрити базу даних розкладу.")
        );
      };
    }).catch((error) => {
      databasePromise = null;
      throw error;
    });
  }

  return databasePromise;
}

export async function loadSchedule() {
  const database = await openScheduleDatabase();
  const transaction = database.transaction(STORE_NAME, "readonly");
  const request = transaction.objectStore(STORE_NAME).getAll();

  return new Promise((resolve, reject) => {
    request.onsuccess = () => {
      resolve(request.result[0] || {});
    };

    request.onerror = () => {
      reject(
        request.error || new Error("Не вдалося прочитати розклад із бази даних.")
      );
    };

    transaction.onabort = () => {
      reject(
        transaction.error ||
          new Error("Читання розкладу з бази даних перервано.")
      );
    };
  });
}

export async function saveSchedule(schedule) {
  const database = await openScheduleDatabase();
  const transaction = database.transaction(STORE_NAME, "readwrite");
  schedule.id = "1";
  transaction.objectStore(STORE_NAME).put(schedule);

  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => {
      reject(
        transaction.error ||
          new Error("Не вдалося зберегти розклад у базі даних.")
      );
    };
    transaction.onabort = () => {
      reject(
        transaction.error ||
          new Error("Збереження розкладу в базі даних перервано.")
      );
    };
  });
}
