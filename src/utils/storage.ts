import type { ArtisanProduct, ArtisanRecord, ScanAuditLog, TamperAuditRecord } from '../types';
import { SEED_PRODUCTS } from '../data/seedProducts';
import { SEED_ARTISANS } from '../data/seedArtisans';
import { clearIndexedDatabase } from './indexedDb';

/**
 * KalaSetu Client-Side State Persistence Engine (Phase 2)
 * 
 * NOTE: localStorage is browser-based storage used solely for prototype persistence 
 * and jury demo continuity. It is NOT a secure production database.
 */

const STORAGE_SCHEMA_VERSION = 2;
const STORAGE_KEY = 'kalasetu_prototype_state_v2';

export interface PersistedDataV2 {
  schemaVersion: number;
  products: ArtisanProduct[];
  artisans: ArtisanRecord[];
  selectedProductId: string;
  auditLogs: TamperAuditRecord[];
  scanAuditLogs: ScanAuditLog[];
  savedAt: string;
}

function isValidProduct(p: any): p is ArtisanProduct {
  return (
    p &&
    typeof p === 'object' &&
    typeof p.id === 'string' &&
    typeof p.name === 'string' &&
    typeof p.price === 'number' &&
    Array.isArray(p.ledger) &&
    p.ledger.length > 0
  );
}

function isValidArtisan(a: any): a is ArtisanRecord {
  return (
    a &&
    typeof a === 'object' &&
    typeof a.id === 'string' &&
    typeof a.fullName === 'string' &&
    typeof a.verificationStatus === 'string'
  );
}

export function loadPersistedState(): {
  products: ArtisanProduct[];
  artisans: ArtisanRecord[];
  selectedProduct: ArtisanProduct;
  auditLogs: TamperAuditRecord[];
  scanAuditLogs: ScanAuditLog[];
} {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return {
        products: SEED_PRODUCTS,
        artisans: SEED_ARTISANS,
        selectedProduct: SEED_PRODUCTS[0],
        auditLogs: [],
        scanAuditLogs: [],
      };
    }

    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        products: SEED_PRODUCTS,
        artisans: SEED_ARTISANS,
        selectedProduct: SEED_PRODUCTS[0],
        auditLogs: [],
        scanAuditLogs: [],
      };
    }

    const parsed: PersistedDataV2 = JSON.parse(raw);

    // Schema version validation
    if (parsed.schemaVersion !== STORAGE_SCHEMA_VERSION) {
      console.warn('Storage schema version mismatch, loading clean seed state.');
      return {
        products: SEED_PRODUCTS,
        artisans: SEED_ARTISANS,
        selectedProduct: SEED_PRODUCTS[0],
        auditLogs: [],
        scanAuditLogs: [],
      };
    }

    const validProducts = Array.isArray(parsed.products)
      ? parsed.products.filter(isValidProduct)
      : SEED_PRODUCTS;

    const validArtisans = Array.isArray(parsed.artisans)
      ? parsed.artisans.filter(isValidArtisan)
      : SEED_ARTISANS;

    const productsToUse = validProducts.length > 0 ? validProducts : SEED_PRODUCTS;
    const artisansToUse = validArtisans.length > 0 ? validArtisans : SEED_ARTISANS;

    const selected =
      productsToUse.find((p) => p.id === parsed.selectedProductId) || productsToUse[0];

    return {
      products: productsToUse,
      artisans: artisansToUse,
      selectedProduct: selected,
      auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
      scanAuditLogs: Array.isArray(parsed.scanAuditLogs) ? parsed.scanAuditLogs : [],
    };
  } catch (err) {
    console.error('Failed to parse persisted state from localStorage:', err);
    return {
      products: SEED_PRODUCTS,
      artisans: SEED_ARTISANS,
      selectedProduct: SEED_PRODUCTS[0],
      auditLogs: [],
      scanAuditLogs: [],
    };
  }
}

export function savePersistedState(
  products: ArtisanProduct[],
  artisans: ArtisanRecord[],
  selectedProductId: string,
  auditLogs: TamperAuditRecord[],
  scanAuditLogs: ScanAuditLog[]
): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;

    const validProducts = products.filter(isValidProduct);
    const validArtisans = artisans.filter(isValidArtisan);

    const payload: PersistedDataV2 = {
      schemaVersion: STORAGE_SCHEMA_VERSION,
      products: validProducts,
      artisans: validArtisans,
      selectedProductId,
      auditLogs: auditLogs.slice(0, 50),
      scanAuditLogs: scanAuditLogs.slice(0, 50),
      savedAt: new Date().toISOString(),
    };

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (err) {
    console.warn('Failed to save state to localStorage:', err);
  }
}

export function clearPersistedState(): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.removeItem('kalasetu_prototype_state_v1'); // clear legacy v1 if any
    }
    clearIndexedDatabase();
  } catch (err) {
    console.warn('Failed to clear persistence storage:', err);
  }
}
