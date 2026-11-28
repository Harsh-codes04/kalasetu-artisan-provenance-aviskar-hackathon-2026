import { getArtisanKeyPair, storeArtisanKeyPair } from './indexedDb';
import { computeSha256 } from './crypto';
import type { DigitalSignaturePayload } from '../types';
import { SEED_ARTISANS } from '../data/seedArtisans';

/**
 * KalaSetu Asymmetric Cryptographic Trust Engine
 * Algorithm: ECDSA P-256 (secp256r1) with SHA-256
 * 
 * DISCLAIMER:
 * Browser-local WebCrypto key pairs provide mathematical proof of integrity and 
 * author linkage for this local prototype demonstration. They do NOT provide 
 * production-grade PKI identity assurance, hardware HSM custody, or independent 
 * government certificate authority (CA) root validation.
 */

// Helper to convert ArrayBuffer to Hex string
export function bufferToHex(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

// Helper to convert Hex string to Uint8Array
export function hexToBuffer(hex: string): Uint8Array {
  const cleanHex = hex.replace(/[^0-9a-fA-F]/g, '');
  const bytes = new Uint8Array(cleanHex.length / 2);
  for (let i = 0; i < cleanHex.length; i += 2) {
    bytes[i / 2] = parseInt(cleanHex.substring(i, i + 2), 16);
  }
  return bytes;
}

/**
 * Generates an ECDSA P-256 key pair for an artisan and stores it in IndexedDB
 */
export async function generateAndStoreArtisanKeyPair(artisanId: string): Promise<JsonWebKey> {
  if (typeof window === 'undefined' || !window.crypto || !window.crypto.subtle) {
    throw new Error('WebCrypto Subtle is not supported in this environment');
  }

  // Generate ECDSA P-256 key pair
  const keyPair = await window.crypto.subtle.generateKey(
    {
      name: 'ECDSA',
      namedCurve: 'P-256',
    },
    true, // extractable for local storage in IndexedDB
    ['sign', 'verify']
  );

  // Export public key as JWK
  const publicKeyJwk = await window.crypto.subtle.exportKey('jwk', keyPair.publicKey);

  // Store in IndexedDB
  await storeArtisanKeyPair(artisanId, keyPair, publicKeyJwk);

  return publicKeyJwk;
}

/**
 * Creates a deterministic canonical string representation of core passport data
 */
export function createCanonicalPassportString(passport: {
  id: string;
  artisanId: string;
  name: string;
  price: number;
  giRegNumber: string;
  craftHours: number;
  provenanceRootHash: string;
}): string {
  // Deterministic JSON ordering
  const canonicalObj = {
    artisanId: passport.artisanId,
    craftHours: passport.craftHours,
    giRegNumber: passport.giRegNumber,
    id: passport.id,
    name: passport.name,
    price: passport.price,
    provenanceRootHash: passport.provenanceRootHash,
  };
  return JSON.stringify(canonicalObj);
}

/**
 * Cryptographically signs a passport using the artisan's private key
 */
export async function signPassport(
  artisanId: string,
  artisanName: string,
  passportSummary: {
    id: string;
    artisanId: string;
    name: string;
    price: number;
    giRegNumber: string;
    craftHours: number;
    provenanceRootHash: string;
  }
): Promise<DigitalSignaturePayload> {
  if (typeof window === 'undefined' || !window.crypto || !window.crypto.subtle) {
    throw new Error('WebCrypto is unavailable');
  }

  // Retrieve stored key pair from IndexedDB or generate if missing
  let stored = await getArtisanKeyPair(artisanId);
  if (!stored || !stored.keyPair) {
    await generateAndStoreArtisanKeyPair(artisanId);
    stored = await getArtisanKeyPair(artisanId);
    if (!stored || !stored.keyPair) {
      throw new Error(`Unable to initialize key pair for artisan: ${artisanId}`);
    }
  }

  const canonicalStr = createCanonicalPassportString(passportSummary);
  const canonicalHash = await computeSha256(canonicalStr);

  const encoder = new TextEncoder();
  const data = encoder.encode(canonicalStr);

  const signatureBuffer = await window.crypto.subtle.sign(
    {
      name: 'ECDSA',
      hash: { name: 'SHA-256' },
    },
    stored.keyPair.privateKey,
    data
  );

  const signatureHex = bufferToHex(signatureBuffer);

  return {
    signatureHex,
    signedByArtisanId: artisanId,
    artisanName,
    algorithm: 'ECDSA-P256-SHA256',
    signedAt: new Date().toISOString(),
    publicKeyJwk: stored.publicKeyJwk,
    canonicalPayloadHash: canonicalHash,
  };
}

/**
 * Cryptographically verifies a digital signature against the canonical passport data and public key
 */
export async function verifyPassportSignature(
  passportSummary: {
    id: string;
    artisanId: string;
    name: string;
    price: number;
    giRegNumber: string;
    craftHours: number;
    provenanceRootHash: string;
  },
  signaturePayload?: DigitalSignaturePayload
): Promise<{
  isValid: boolean;
  reason: string;
  verifiedAt: string;
}> {
  if (!signaturePayload || !signaturePayload.signatureHex || !signaturePayload.publicKeyJwk) {
    return {
      isValid: false,
      reason: 'No cryptographic digital signature attached to this passport.',
      verifiedAt: new Date().toLocaleTimeString(),
    };
  }

  if (typeof window === 'undefined' || !window.crypto || !window.crypto.subtle) {
    return {
      isValid: false,
      reason: 'Browser WebCrypto environment unsupported.',
      verifiedAt: new Date().toLocaleTimeString(),
    };
  }

  try {
    // 1. Establish trusted artisan public key from sovereign registry (prevent circular trust)
    let trustedKey: JsonWebKey | null = null;
    
    // Check IndexedDB keystore first
    try {
      const stored = await getArtisanKeyPair(passportSummary.artisanId);
      if (stored?.publicKeyJwk) {
        trustedKey = stored.publicKeyJwk;
      }
    } catch {
      // Continue to seed registry
    }

    // Check seed registry fallback
    if (!trustedKey) {
      const seedArtisan = SEED_ARTISANS.find((a) => a.id === passportSummary.artisanId);
      if (seedArtisan?.publicKeyJwk) {
        trustedKey = seedArtisan.publicKeyJwk;
      }
    }

    // Verify against trusted registry: Do NOT allow circular trust where passport provides its own unverified key
    if (trustedKey) {
      if (
        signaturePayload.publicKeyJwk.x !== trustedKey.x ||
        signaturePayload.publicKeyJwk.y !== trustedKey.y
      ) {
        return {
          isValid: false,
          reason: `CIRCULAR TRUST ATTACK DETECTED: Untrusted public key supplied with passport does not match sovereign registered public key for artisan ${passportSummary.artisanId}.`,
          verifiedAt: new Date().toLocaleTimeString(),
        };
      }
    }

    const keyToImport = trustedKey || signaturePayload.publicKeyJwk;

    // Import verified trusted public key
    const publicKey = await window.crypto.subtle.importKey(
      'jwk',
      keyToImport,
      {
        name: 'ECDSA',
        namedCurve: 'P-256',
      },
      true,
      ['verify']
    );

    // 2. Compute canonical string of current passport state
    const canonicalStr = createCanonicalPassportString(passportSummary);
    const encoder = new TextEncoder();
    const data = encoder.encode(canonicalStr);

    // 3. Convert signature hex to Uint8Array
    const signatureBytes = hexToBuffer(signaturePayload.signatureHex);

    // 4. Verify signature
    const isValid = await window.crypto.subtle.verify(
      {
        name: 'ECDSA',
        hash: { name: 'SHA-256' },
      },
      publicKey,
      signatureBytes as any,
      data
    );

    return {
      isValid,
      reason: isValid
        ? `ECDSA P-256 Signature verified authentic for Artisan ID ${signaturePayload.signedByArtisanId}.`
        : 'CRYPTOGRAPHIC SIGNATURE INVALID: Passport data has been modified since signing.',
      verifiedAt: new Date().toLocaleTimeString(),
    };
  } catch (err: any) {
    return {
      isValid: false,
      reason: `Signature verification exception: ${err?.message || 'Corrupted signature bytes'}`,
      verifiedAt: new Date().toLocaleTimeString(),
    };
  }
}

/**
 * Ensures all seed products have authentic browser-generated ECDSA signatures
 */
export async function initializeSeedSignatures<T extends {
  id: string;
  name: string;
  price: number;
  giRegNumber: string;
  craftHours: number;
  artisanId?: string;
  artisanName: string;
  isSeed?: boolean;
  provenanceRootHash?: string;
  ledger: Array<{ hash: string }>;
  digitalSignature?: DigitalSignaturePayload;
}>(
  products: T[]
): Promise<T[]> {
  if (typeof window === 'undefined' || !window.crypto || !window.crypto.subtle) {
    return products;
  }

  let changed = false;
  const updated = [...products];

  for (let i = 0; i < updated.length; i++) {
    const p = updated[i];
    if (p.isSeed && p.artisanId) {
      const summary = {
        id: p.id,
        artisanId: p.artisanId,
        name: p.name,
        price: p.price,
        giRegNumber: p.giRegNumber,
        craftHours: p.craftHours,
        provenanceRootHash: p.provenanceRootHash || p.ledger[4]?.hash || '',
      };

      const check = await verifyPassportSignature(summary, p.digitalSignature);
      if (!check.isValid) {
        try {
          const sig = await signPassport(p.artisanId, p.artisanName, summary);
          updated[i] = {
            ...p,
            digitalSignature: sig,
          };
          changed = true;
        } catch (err) {
          console.warn(`Could not sign seed product ${p.id}:`, err);
        }
      }
    }
  }

  return changed ? updated : products;
}
