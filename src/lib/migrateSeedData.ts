
import { supabase } from './supabase';
import { SEED_ARTISANS } from '../data/seedArtisans';
import { SEED_PRODUCTS } from '../data/seedProducts';

export async function migrateSeedData() {
  // 1. Migrate artisans
  const artisanRows = SEED_ARTISANS.map((artisan) => ({
    id: artisan.id,
    full_name: artisan.fullName,
    craft_specialization: artisan.craftSpecialization,
    village: artisan.village,
    district: artisan.district,
    state: artisan.state,
    verification_status: artisan.verificationStatus,
    public_key_jwk: artisan.publicKeyJwk ?? null,
    updated_at: artisan.statusUpdatedAt ?? artisan.createdAt,
  }));

  const { error: artisanError } = await supabase
    .from('artisans')
    .upsert(artisanRows, { onConflict: 'id' });

  if (artisanError) throw artisanError;

  // 2. Migrate passports
  const passportRows = SEED_PRODUCTS.map((product) => ({
    id: product.id,
    artisan_id: product.artisanId,
    name: product.name,
    price: product.price,
    gi_reg_number: product.giRegNumber,
    craft_hours: product.craftHours,
    provenance_root_hash: product.provenanceRootHash,
    passport_status: product.passportStatus,
    is_revoked: product.isRevoked,
    updated_at: new Date().toISOString(),
  }));

  const { error: passportError } = await supabase
    .from('passports')
    .upsert(passportRows, { onConflict: 'id' });

  if (passportError) throw passportError;

  // 3. Migrate signatures without replacing existing signatures
  const signatureRows = SEED_PRODUCTS
    .filter((product) => product.digitalSignature)
    .map((product) => {
      const signature = product.digitalSignature!;

      return {
        passport_id: product.id,
        signed_by_artisan_id: signature.signedByArtisanId,
        algorithm: signature.algorithm,
        signature_hex: signature.signatureHex,
        signed_at: signature.signedAt,
        canonical_payload_hash: signature.canonicalPayloadHash,
        public_key_jwk: signature.publicKeyJwk,
      };
    });

  const passportIds = signatureRows.map((row) => row.passport_id);

  const { data: existing, error: lookupError } = await supabase
    .from('passport_signatures')
    .select('passport_id')
    .in('passport_id', passportIds);

  if (lookupError) throw lookupError;

  const existingIds = new Set(
    (existing ?? []).map((row) => row.passport_id)
  );

  const newSignatures = signatureRows.filter(
    (row) => !existingIds.has(row.passport_id)
  );

  if (newSignatures.length > 0) {
    const { error: signatureError } = await supabase
      .from('passport_signatures')
      .insert(newSignatures);

    if (signatureError) throw signatureError;
  }

  console.log('KalaSetu seed migration completed!', {
    artisans: artisanRows.length,
    passports: passportRows.length,
    signaturesInserted: newSignatures.length,
    signaturesAlreadyPresent: existingIds.size,
  });

  return true;
}
