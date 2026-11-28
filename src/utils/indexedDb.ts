/**
 * KalaSetu IndexedDB Storage Adapter
 * 
 * Used for:
 * 1. Storing browser-local WebCrypto CryptoKey pairs (asymmetric ECDSA private/public keys)
 * 2. Storing binary evidence attachments (photos, inspection records, documents)
 * 3. Storing scan telemetry and audit events
 * 
 * Note: IndexedDB is client-side browser storage for demo continuity.
 */

const DB_NAME = 'KalaSetuSovereignDB';
const DB_VERSION = 1;

export const STORES = {
  KEYS: 'artisan_crypto_keys',
  EVIDENCE: 'craft_evidence_files',
  SCAN_LOGS: 'scan_audit_logs',
};

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB is not available in this environment'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event: any) => {
      const db: IDBDatabase = event.target.result;

      if (!db.objectStoreNames.contains(STORES.KEYS)) {
        db.createObjectStore(STORES.KEYS, { keyPath: 'artisanId' });
      }

      if (!db.objectStoreNames.contains(STORES.EVIDENCE)) {
        db.createObjectStore(STORES.EVIDENCE, { keyPath: 'id' });
      }

      if (!db.objectStoreNames.contains(STORES.SCAN_LOGS)) {
        const scanStore = db.createObjectStore(STORES.SCAN_LOGS, { keyPath: 'id' });
        scanStore.createIndex('passportId', 'passportId', { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// -------------------------------------------------------------
// Cryptographic Key Storage
// -------------------------------------------------------------

export interface StoredArtisanKeyMaterial {
  artisanId: string;
  keyPair?: CryptoKeyPair;
  publicKeyJwk: JsonWebKey;
  createdAt: string;
}

export async function storeArtisanKeyPair(
  artisanId: string,
  keyPair: CryptoKeyPair,
  publicKeyJwk: JsonWebKey
): Promise<void> {
  try {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORES.KEYS, 'readwrite');
      const store = tx.objectStore(STORES.KEYS);
      const record: StoredArtisanKeyMaterial = {
        artisanId,
        keyPair,
        publicKeyJwk,
        createdAt: new Date().toISOString(),
      };
      const req = store.put(record);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn('Failed to store key pair in IndexedDB (fallback to memory):', err);
  }
}

export async function getArtisanKeyPair(artisanId: string): Promise<StoredArtisanKeyMaterial | null> {
  try {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORES.KEYS, 'readonly');
      const store = tx.objectStore(STORES.KEYS);
      const req = store.get(artisanId);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn('Failed to retrieve key pair from IndexedDB:', err);
    return null;
  }
}

// -------------------------------------------------------------
// Evidence File Storage
// -------------------------------------------------------------

export interface StoredEvidenceRecord {
  id: string;
  fileName: string;
  fileType: string;
  dataUrl: string; // Base64 data URL
  contentHash: string;
  uploadedAt: string;
}

export async function storeEvidenceFile(record: StoredEvidenceRecord): Promise<void> {
  try {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORES.EVIDENCE, 'readwrite');
      const store = tx.objectStore(STORES.EVIDENCE);
      const req = store.put(record);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn('Failed to store evidence in IndexedDB:', err);
  }
}

export async function getEvidenceFile(id: string): Promise<StoredEvidenceRecord | null> {
  try {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORES.EVIDENCE, 'readonly');
      const store = tx.objectStore(STORES.EVIDENCE);
      const req = store.get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn('Failed to retrieve evidence from IndexedDB:', err);
    return null;
  }
}

// -------------------------------------------------------------
// Database Reset
// -------------------------------------------------------------

export async function clearIndexedDatabase(): Promise<void> {
  try {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction([STORES.KEYS, STORES.EVIDENCE, STORES.SCAN_LOGS], 'readwrite');
      tx.objectStore(STORES.KEYS).clear();
      tx.objectStore(STORES.EVIDENCE).clear();
      tx.objectStore(STORES.SCAN_LOGS).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (err) {
    console.warn('Failed to clear IndexedDB:', err);
  }
}
