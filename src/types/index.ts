export interface StageLedgerEntry {
  stageNumber: number;
  stageName: string;
  stageNameHi: string;
  actor: string;
  actorRole: string;
  location: string;
  timestamp: string;
  details: Record<string, string | number>;
  hash: string;
  previousHash: string;
  evidenceRefId?: string;
  isCompromised?: boolean;
}

export type ArtisanVerificationStatus = 
  | 'Pending' 
  | 'Under Review' 
  | 'Verified' 
  | 'Rejected' 
  | 'Suspended';

export interface PrivateIdentityEvidence {
  documentType: 'Aadhaar (Redacted/Virtual ID)' | 'Voter ID' | 'Artisan Identity Card (Pehchan)' | 'Craft Guild State Certificate';
  documentNumberMasked: string; // e.g. "XXXX-XXXX-4819"
  documentHash: string; // SHA-256 of document
  verificationNote: string;
  submittedAt: string;
  // Strictly internal - never exposed on public passport pages
}

export interface GIAuthorizedUserRef {
  giRegNumber: string; // e.g. "GI Reg #99"
  authorizedUserNumber: string; // e.g. "AU/99/2021/048"
  issueDate: string;
  expiryDate?: string;
  status: 'VERIFIED_USER' | 'PENDING_REGISTRATION' | 'NOT_APPLIED';
  certifyingAgency: string;
}

export interface ArtisanRecord {
  id: string; // e.g., "art-rameshwar-prasad"
  fullName: string;
  fullNameHi: string;
  photoUrl: string;
  craftSpecialization: string;
  craftSpecializationHi: string;
  village: string;
  district: string;
  state: string;
  workshopDescription: string;
  yearsOfExperience: number;
  supportingCraftPhotos: string[];
  privateIdentityEvidence: PrivateIdentityEvidence;
  giAuthorizedUserRef?: GIAuthorizedUserRef;
  verificationStatus: ArtisanVerificationStatus;
  statusReason?: string;
  statusUpdatedAt: string;
  reviewedBy?: string; // Admin identity (Demo Authority)
  publicKeyJwk?: JsonWebKey;
  publicKeyHex?: string;
  createdAt: string;
  isSeed?: boolean;
}

export interface EvidenceAttachment {
  id: string;
  fileName: string;
  fileType: string;
  title?: string;
  titleHi?: string;
  fileSizeBytes?: number;
  fileSizeKb?: number;
  contentHash?: string; // SHA-256
  fileHashSha256?: string; // SHA-256
  stageNumber?: number;
  stageName?: string;
  evidenceType?: 'WORKSHOP_PHOTO' | 'PRODUCTION_PHOTO' | 'MATERIAL_SOURCING_DOC' | 'QUALITY_INSPECTION_RECORD' | 'CERTIFICATE' | 'LAB_REPORT' | 'IMAGE' | 'PDF';
  storageKey?: string; // Key in IndexedDB
  previewUrl?: string;
  previewDataUrl?: string; // Cache for immediate UI render
  uploadedAt: string;
  verifiedByNode?: string;
}

export interface DigitalSignaturePayload {
  signatureHex: string;
  signedByArtisanId: string;
  artisanName: string;
  algorithm: 'ECDSA-P256-SHA256';
  signedAt: string;
  publicKeyJwk: JsonWebKey;
  canonicalPayloadHash: string;
}

export interface ArtisanProduct {
  id: string; // Unique Passport ID, e.g. KS-VNS-2026-001
  name: string;
  nameHi: string;
  category: string;
  categoryHi: string;
  artisanId: string; // Foreign key to ArtisanRecord
  artisanName: string;
  artisanNameHi: string;
  artisanTitle: string;
  artisanVerificationStatus: ArtisanVerificationStatus;
  village: string;
  district: string;
  state: string;
  gpsCoords: {
    lat: number;
    lng: number;
    label: string;
  };
  giRegNumber: string; // e.g. "GI Reg #99"
  giAuthority: string;
  craftHours: number;
  price: number; // in INR
  artisanSharePct: number; // e.g. 82
  directTips: number; // default 0
  materials: string[];
  description: string;
  descriptionHi: string;
  imageThumbnail: string;
  audioStory: {
    durationSeconds: number;
    title: string;
    transcriptEn: string;
    transcriptHi: string;
  };
  ledger: StageLedgerEntry[];
  evidenceAttachments: EvidenceAttachment[];
  provenanceRootHash: string;
  digitalSignature?: DigitalSignaturePayload;
  passportStatus: 'VERIFIED' | 'UNVERIFIED_ARTISAN' | 'TAMPERED' | 'REVOKED' | 'UNKNOWN';
  isRevoked: boolean;
  revocationReason?: string;
  revokedAt?: string;
  isSeed?: boolean;
  isUserCreated?: boolean;
  createdAt?: string;
  // Supabase PostgreSQL live integration states
  isDatabaseConfirmed?: boolean;
  databaseSyncedAt?: string;
  revocationHistory?: Array<{
    id: string;
    action: string;
    reason: string;
    performed_by: string;
    created_at: string;
  }>;
  // Phase 1 demo states
  tampered?: boolean;
  tamperStageIndex?: number;
  tamperMessage?: string;
}

export interface GICraftReference {
  id: string;
  giRegistrationNumber: number;
  craftName: string;
  craftNameHi: string;
  category: string;
  state: string;
  registrationYear: string;
  applicantBody: string;
  officialRegistryReference: string;
  goodsClass: string;
  logoRegistrationNumber?: number; // e.g., 387 for Bastar Dhokra logo
  description: string;
  authorizedUserCount: number;
  sourceUrl: string;
  lastRegistryVerificationDate: string;
}

export interface ScanAuditLog {
  id: string;
  passportId: string;
  productName: string;
  timestamp: string;
  deviceFingerprint: string;
  locationEstimate: string;
  scanCountForPassport: number;
  flaggedForReview: boolean;
  reviewReason?: string;
  resolvedByAdmin?: boolean;
}

export interface TamperAuditRecord {
  id: string;
  timestamp: string;
  productId: string;
  productName: string;
  stageNumber: number;
  stageName: string;
  type: 'TAMPER_DETECTED' | 'CHAIN_RESTORED';
  details: string;
  hashCalculated?: string;
  hashExpected?: string;
}

export interface ForensicSpecimen {
  id: string;
  name: string;
  nameHi: string;
  type: 'genuine' | 'ai-fake' | 'machine-fake';
  sourceTag: string;
  imageUrl: string;
  overallScore: number;
  verdict: 'GENUINE_HANDCRAFT' | 'AI_SYNTHETIC_FAKE' | 'FACTORY_COUNTERFEIT';
  verdictTitle: string;
  verdictTitleHi: string;
  keyFinding: string;
  keyFindingHi: string;
  metrics: {
    humanMicroVariance: number;
    antiDiffusionScore: number;
    naturalPigmentSpectrum: number;
    structuralIntegrity: number;
  };
  details: string[];
}
