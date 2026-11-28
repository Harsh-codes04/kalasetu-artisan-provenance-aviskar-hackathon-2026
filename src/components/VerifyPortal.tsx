import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
  ShieldCheck, 
  ShieldAlert, 
  Search, 
  QrCode, 
  MapPin, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  Copy, 
  Coins, 
  HeartHandshake, 
  Zap, 
  RotateCcw,
  Sparkles,
  Link as LinkIcon,
  Unlink,
  History,
  FileText,
  Key,
  Ban,
  Check,
  ChevronDown,
  ChevronUp,
  Award,
  Database,
  Loader2
} from 'lucide-react';
import type { ArtisanProduct, StageLedgerEntry, TamperAuditRecord, EvidenceAttachment } from '../types';
import { RealQRCode } from './RealQRCode';
import { ScanModal } from './ScanModal';
import { AudioWaveformStory } from './AudioWaveformStory';
import { CraftImage } from './CraftImage';
import { computeStageHash } from '../utils/crypto';
import { verifyPassportSignature } from '../utils/digitalSignatures';
import { OFFICIAL_GI_REGISTRY } from '../data/giRegistryData';
import { TRANSLATIONS } from '../utils/translations';
import { useAuth } from '../context/AuthContext';
import { 
  lookupPassportInDatabase, 
  revokePassportInDatabase, 
  reinstatePassportInDatabase, 
  fetchRevocationRecords 
} from '../lib/dbService';

interface VerifyPortalProps {
  products: ArtisanProduct[];
  selectedProduct: ArtisanProduct;
  setSelectedProduct: (p: ArtisanProduct) => void;
  onUpdateProduct: (p: ArtisanProduct) => void;
  onRevokePassport?: (productId: string, reason: string) => void;
  onReinstatePassport?: (productId: string) => void;
  auditLogs?: TamperAuditRecord[];
  onAddAuditLog?: (record: TamperAuditRecord) => void;
  language: 'en' | 'hi';
}

export const VerifyPortal: React.FC<VerifyPortalProps> = ({
  products,
  selectedProduct,
  setSelectedProduct,
  onUpdateProduct,
  onRevokePassport,
  onReinstatePassport,
  auditLogs = [],
  onAddAuditLog,
  language,
}) => {
  const t = TRANSLATIONS[language];
  const [searchInput, setSearchInput] = useState('');
  const [isScanModalOpen, setIsScanModalOpen] = useState(false);
  const [copiedHash, setCopiedHash] = useState<string | null>(null);
  const [tipSuccessMessage, setTipSuccessMessage] = useState<string | null>(null);
  const [showAuditHistory, setShowAuditHistory] = useState(true);
  const [showPublicKeyModal, setShowPublicKeyModal] = useState(false);
  const [showRevocationModal, setShowRevocationModal] = useState(false);
  const [revocationReasonInput, setRevocationReasonInput] = useState('Duplicate or cloned QR packaging reported in unauthorized commercial channels.');
  const [selectedEvidenceModal, setSelectedEvidenceModal] = useState<EvidenceAttachment | null>(null);

  // Supabase PostgreSQL live integration & auth state
  const { user, isAdmin } = useAuth();
  const [isDbSearching, setIsDbSearching] = useState(false);
  const [isRevokingInDb, setIsRevokingInDb] = useState(false);
  const [isDbConfirmed, setIsDbConfirmed] = useState<boolean>(selectedProduct.isDatabaseConfirmed ?? true);
  const [dbRevocations, setDbRevocations] = useState<any[]>([]);

  // Synchronize live passport status, database confirmation, and revocation history with Supabase
  useEffect(() => {
    let isCancelled = false;

    async function syncDatabaseStatus() {
      try {
        const res = await lookupPassportInDatabase(selectedProduct.id);
        if (isCancelled) return;

        if (res.found && res.passport) {
          setIsDbConfirmed(true);
          setDbRevocations(res.revocations || []);

          if (
            res.passport.is_revoked !== selectedProduct.isRevoked ||
            res.passport.passport_status !== selectedProduct.passportStatus
          ) {
            const updated: ArtisanProduct = {
              ...selectedProduct,
              isRevoked: res.passport.is_revoked,
              passportStatus: res.passport.passport_status as any,
              isDatabaseConfirmed: true,
              databaseSyncedAt: new Date().toLocaleTimeString(),
            };
            setSelectedProduct(updated);
            onUpdateProduct(updated);
          }
        } else {
          setIsDbConfirmed(false);
          setDbRevocations([]);
        }
      } catch (err) {
        console.warn('PostgreSQL synchronization error:', err);
      }
    }

    void syncDatabaseStatus();

    return () => {
      isCancelled = true;
    };
  }, [selectedProduct.id]);

  // Dedicated ephemeral tamper demonstration state
  const [tamperedMap, setTamperedMap] = useState<
    Record<
      string,
      {
        alteredDetails: Record<string, string | number>;
        tamperedHash: string;
        tamperTimestamp: string;
      }
    >
  >({});

  const isTampered = Boolean(tamperedMap[selectedProduct.id]);
  const currentTamperInfo = tamperedMap[selectedProduct.id];
  const isRevoked = Boolean(selectedProduct.isRevoked);

  // Cryptographic Signature Verification State
  const [signatureVerification, setSignatureVerification] = useState<{
    isValid: boolean;
    reason: string;
    verifiedAt: string;
  }>({
    isValid: true,
    reason: 'Checking signature...',
    verifiedAt: '',
  });

  // Verify signature whenever product or tamper state changes
  useEffect(() => {
    let isCancelled = false;

    async function checkSignature() {
      // If tampered, tamper alters the canonical state, making signature verification fail
      const passportSummary = {
        id: selectedProduct.id,
        artisanId: selectedProduct.artisanId || 'unknown-artisan',
        name: selectedProduct.name,
        price: selectedProduct.price,
        giRegNumber: selectedProduct.giRegNumber,
        craftHours: selectedProduct.craftHours,
        provenanceRootHash: isTampered 
          ? 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855' // Tampered root hash
          : (selectedProduct.provenanceRootHash || selectedProduct.ledger[4]?.hash || ''),
      };

      const result = await verifyPassportSignature(passportSummary, selectedProduct.digitalSignature);
      if (!isCancelled) {
        if (isTampered) {
          setSignatureVerification({
            isValid: false,
            reason: 'SIGNATURE COMPROMISED: Cryptographic hash of passport state deviates from artisan signed payload.',
            verifiedAt: new Date().toLocaleTimeString(),
          });
        } else {
          setSignatureVerification(result);
        }
      }
    }

    checkSignature();
    return () => {
      isCancelled = true;
    };
  }, [selectedProduct, isTampered]);

  // Lookup Official GI Registry details
  const officialGIRecord = useMemo(() => {
    const regNumMatch = selectedProduct.giRegNumber.match(/\d+/);
    const regNum = regNumMatch ? Number(regNumMatch[0]) : null;
    return OFFICIAL_GI_REGISTRY.find(
      (gi) =>
        (regNum !== null && gi.giRegistrationNumber === regNum) ||
        selectedProduct.name.toLowerCase().includes(gi.craftName.toLowerCase().split(' ')[0])
    );
  }, [selectedProduct]);

  // Dynamic derivation of displayed ledger from canonical product snapshot
  const displayedLedger: (StageLedgerEntry & {
    calculatedHash: string;
    expectedHash: string;
    isCompromised: boolean;
    compromiseReason?: string;
  })[] = useMemo(() => {
    return selectedProduct.ledger.map((stage, idx) => {
      if (!isTampered || !currentTamperInfo) {
        // Pristine, authentic canonical ledger
        return {
          ...stage,
          calculatedHash: stage.hash,
          expectedHash: stage.hash,
          isCompromised: false,
        };
      }

      if (idx === 0) {
        return {
          ...stage,
          calculatedHash: stage.hash,
          expectedHash: stage.hash,
          isCompromised: false,
        };
      }

      if (idx === 1) {
        // Stage 2 is maliciously modified in simulation
        return {
          ...stage,
          actor: 'UNAUTHORIZED THIRD-PARTY / COMPROMISED NODE',
          actorRole: 'Uncertified Counterfeiter',
          location: 'Unregistered Warehouse, Industrial Area',
          details: currentTamperInfo.alteredDetails,
          calculatedHash: currentTamperInfo.tamperedHash,
          expectedHash: stage.hash, // canonical trusted hash
          isCompromised: true,
          compromiseReason: 'MUTATED ATTACK PAYLOAD: Calculated hash deviates from Sovereign GI Registry',
        };
      }

      // Stages 3, 4, 5 (downstream broken links)
      return {
        ...stage,
        calculatedHash: stage.hash,
        expectedHash: stage.hash,
        isCompromised: true,
        compromiseReason: `CHAIN BROKEN: Predecessor hash in block differs from actual computed predecessor state`,
      };
    });
  }, [selectedProduct, isTampered, currentTamperInfo]);

  // Handle Search Input
  // Handle Search Input: Search passport in Supabase PostgreSQL first, then load complete UI data
  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchInput.trim().toUpperCase();
    if (!query) return;

    setIsDbSearching(true);
    try {
      const res = await lookupPassportInDatabase(query);

      if (res.found && res.passport) {
        // If product is in loaded products list, select and synchronize it
        const matchedLocal = products.find((p) => p.id.toUpperCase() === res.passport!.id.toUpperCase());
        if (matchedLocal) {
          const synced: ArtisanProduct = {
            ...matchedLocal,
            isRevoked: res.passport.is_revoked,
            passportStatus: res.passport.passport_status as any,
            isDatabaseConfirmed: true,
            databaseSyncedAt: new Date().toLocaleTimeString(),
          };
          setSelectedProduct(synced);
          onUpdateProduct(synced);
        } else {
          // Passport exists in database but not in initial local state (e.g. freshly minted)
          const newDbProduct: ArtisanProduct = {
            id: res.passport.id,
            name: res.passport.name,
            nameHi: res.passport.name,
            category: 'Heritage Craft',
            categoryHi: 'पारंपरिक शिल्प',
            artisanId: res.passport.artisan_id || 'art-unknown',
            artisanName: res.artisan?.full_name || 'Master Artisan',
            artisanNameHi: res.artisan?.full_name || 'शिल्पकार',
            artisanTitle: 'Master Craftsman',
            artisanVerificationStatus: (res.artisan?.verification_status as any) || 'Verified',
            village: res.artisan?.village || 'Heritage Workshop',
            district: res.artisan?.district || 'Craft Cluster',
            state: res.artisan?.state || 'India',
            gpsCoords: { lat: 25.3176, lng: 82.9739, label: 'Workshop Node' },
            giRegNumber: res.passport.gi_reg_number,
            giAuthority: 'Controller General of Patents, Designs and Trademarks',
            craftHours: res.passport.craft_hours || 48,
            price: Number(res.passport.price) || 12000,
            artisanSharePct: 82,
            directTips: 0,
            materials: ['Authentic Natural Fiber', 'Vegetable Cured'],
            description: `Cryptographically verified GI craft minted by ${res.artisan?.full_name || 'Master Artisan'}.`,
            descriptionHi: 'प्रमाणित जीआई शिल्प।',
            imageThumbnail: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80',
            audioStory: {
              durationSeconds: 30,
              title: `Legacy of ${res.passport.name}`,
              transcriptEn: 'Authentic handcrafted heritage protected by KalaSetu.',
              transcriptHi: 'कलासेतु द्वारा प्रमाणित।',
            },
            ledger: [
              {
                stageNumber: 1,
                stageName: 'Ethical Raw Material Sourcing',
                stageNameHi: 'कच्चे माल का स्रोत',
                actor: 'Regional Farmers Cooperative',
                actorRole: 'Certified Material Supplier',
                location: `${res.artisan?.village || 'Craft Center'}, ${res.artisan?.state || 'India'}`,
                timestamp: '01 Oct 2026, 09:30 IST',
                details: { grade: 'Grade-A Natural Silk', batch: 'RAW-IND-2026' },
                hash: '4da0a6e68a6d4ae3ffe67e74a628ad2675fd888aa6a919c2492f413bb53f4631',
                previousHash: '0000000000000000000000000000000000000000000000000000000000000000',
              },
              {
                stageNumber: 2,
                stageName: 'Natural Dye & Material Processing',
                stageNameHi: 'प्राकृतिक रंगाई',
                actor: 'Artisan Botanical Unit',
                actorRole: 'Master Dyer',
                location: `${res.artisan?.village || 'Workshop'}`,
                timestamp: '08 Oct 2026, 14:15 IST',
                details: { dyeSource: '100% Organic Indigo & Madder' },
                hash: '928d3c694ecb2efa21a9230c40d8cbbb6a4b7e3b7f4c39d25b79dd44a5a0d004',
                previousHash: '4da0a6e68a6d4ae3ffe67e74a628ad2675fd888aa6a919c2492f413bb53f4631',
              },
              {
                stageNumber: 3,
                stageName: 'Master Artisan Handcrafting',
                stageNameHi: 'शिल्पकार हस्तकला',
                actor: res.artisan?.full_name || 'Master Artisan',
                actorRole: 'Guild Master',
                location: `${res.artisan?.village || 'Village'}, ${res.artisan?.district || 'District'}`,
                timestamp: '15 Oct 2026, 17:00 IST',
                details: { loomHours: `${res.passport.craft_hours} dedicated handcrafting hours` },
                hash: '9eb269c9facc16c5fddcd05fd1adb551c9ce34c31f6750b8465996463b78f31d',
                previousHash: '928d3c694ecb2efa21a9230c40d8cbbb6a4b7e3b7f4c39d25b79dd44a5a0d004',
              },
              {
                stageNumber: 4,
                stageName: 'GI Guild Quality Seal',
                stageNameHi: 'जीआई गुणवत्ता सील',
                actor: 'Regional GI Inspection Cell',
                actorRole: 'GI Board Verification Officer',
                location: `${res.artisan?.state || 'State'} Regional Evaluation Center`,
                timestamp: '18 Oct 2026, 11:45 IST',
                details: { giCertificate: res.passport.gi_reg_number },
                hash: '2d173c9d28baf4b6b1eee124f138784996e7f56a867d1e2a0bb3b88b02c15388',
                previousHash: '9eb269c9facc16c5fddcd05fd1adb551c9ce34c31f6750b8465996463b78f31d',
              },
              {
                stageNumber: 5,
                stageName: 'Marketplace Custody & Cryptographic Passport',
                stageNameHi: 'मार्केटप्लेस अभिरक्षा',
                actor: 'KalaSetu Sovereign Vault Node-1',
                actorRole: 'KalaSetu Decentralized Gateway Node',
                location: 'National Crafts Registry, New Delhi',
                timestamp: res.passport.created_at || '24 Oct 2026, 16:20 IST',
                details: { status: 'LOCKED_GENUINE' },
                hash: res.passport.provenance_root_hash || '2d173c9d28baf4b6b1eee124f138784996e7f56a867d1e2a0bb3b88b02c15388',
                previousHash: '2d173c9d28baf4b6b1eee124f138784996e7f56a867d1e2a0bb3b88b02c15388',
              },
            ],
            evidenceAttachments: [],
            provenanceRootHash: res.passport.provenance_root_hash,
            digitalSignature: res.signature ? {
              signatureHex: res.signature.signature_hex,
              signedByArtisanId: res.signature.signed_by_artisan_id,
              artisanName: res.artisan?.full_name || 'Master Artisan',
              algorithm: 'ECDSA-P256-SHA256',
              signedAt: res.signature.signed_at,
              publicKeyJwk: res.signature.public_key_jwk,
              canonicalPayloadHash: res.signature.canonical_payload_hash,
            } : undefined,
            passportStatus: res.passport.passport_status as any,
            isRevoked: res.passport.is_revoked,
            isDatabaseConfirmed: true,
            databaseSyncedAt: new Date().toLocaleTimeString(),
          };
          setSelectedProduct(newDbProduct);
          onUpdateProduct(newDbProduct);
        }
        setIsDbConfirmed(true);
        setSearchInput('');
      } else {
        // Not found in Supabase
        // Check local demo products
        const localMatch = products.find(
          (p) =>
            p.id.toUpperCase() === query ||
            p.name.toUpperCase().includes(query) ||
            p.giRegNumber.toUpperCase().includes(query)
        );

        if (localMatch) {
          const demoOnly: ArtisanProduct = {
            ...localMatch,
            isDatabaseConfirmed: false,
          };
          setSelectedProduct(demoOnly);
          setIsDbConfirmed(false);
          alert(`Passport "${localMatch.id}" is loaded from Local Demo Memory, but is NOT confirmed in PostgreSQL.`);
        } else {
          alert(`Passport "${query}" was not found in the Supabase PostgreSQL database or local demo records.`);
        }
      }
    } catch (error: any) {
      console.error('Passport search error:', error);
      alert(`Unexpected error while searching: ${error?.message || 'Database error'}`);
    } finally {
      setIsDbSearching(false);
    }
  };

  // Connect live camera QR and manual ID scans to Supabase lookup
  const handleScanPassportId = async (scannedId: string): Promise<boolean> => {
    try {
      const res = await lookupPassportInDatabase(scannedId);
      if (res.found && res.passport) {
        const local = products.find((p) => p.id.toUpperCase() === res.passport!.id.toUpperCase());
        if (local) {
          const synced: ArtisanProduct = {
            ...local,
            isRevoked: res.passport.is_revoked,
            passportStatus: res.passport.passport_status as any,
            isDatabaseConfirmed: true,
            databaseSyncedAt: new Date().toLocaleTimeString(),
          };
          setSelectedProduct(synced);
          onUpdateProduct(synced);
        }
        setIsDbConfirmed(true);
        return true;
      }

      // Check local products as fallback
      const local = products.find((p) => p.id.toUpperCase() === scannedId.toUpperCase());
      if (local) {
        setSelectedProduct({ ...local, isDatabaseConfirmed: false });
        setIsDbConfirmed(false);
        return true;
      }

      return false;
    } catch (err) {
      console.error('Scan lookup error:', err);
      return false;
    }
  };
  // Copy hash helper
  const handleCopyHash = (hash: string) => {
    navigator.clipboard.writeText(hash);
    setCopiedHash(hash);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  // Simulate Tamper Attack on Stage 2 with Safe Restoration
  const handleToggleTamper = () => {
    if (isTampered) {
      // 1. Restore authentic chain cleanly by removing ephemeral tamper entry
      setTamperedMap((prev) => {
        const next = { ...prev };
        delete next[selectedProduct.id];
        return next;
      });

      // 2. Append restoration audit log
      if (onAddAuditLog) {
        onAddAuditLog({
          id: 'audit-restore-' + Math.random().toString(36).substring(2, 9),
          timestamp: new Date().toLocaleTimeString(),
          productId: selectedProduct.id,
          productName: selectedProduct.name,
          stageNumber: 2,
          stageName: selectedProduct.ledger[1]?.stageName || 'Natural Dye & Material Processing',
          type: 'CHAIN_RESTORED',
          details: 'Authentic cryptographic chain restored from Sovereign GI Guild Root.',
          hashCalculated: selectedProduct.ledger[1]?.hash,
          hashExpected: selectedProduct.ledger[1]?.hash,
        });
      }
    } else {
      // 1. Inject Tamper Payload into Stage 2 demonstration state
      const stage2 = selectedProduct.ledger[1];
      if (!stage2) return;

      const alteredDetails: Record<string, string | number> = {
        ...stage2.details,
        colorSource: 'Synthetic Azo-Dye & Acid Wash (Counterfeit)',
        waterTest: 'FAILED: Industrial Heavy Chemical Residue Detected',
        rawSubstitution: 'Replaced with 70% Synthetic Polyester Blend',
      };

      const tamperedStage2Hash = computeStageHash({
        stageNumber: 2,
        stageName: stage2.stageName,
        actor: 'UNAUTHORIZED THIRD-PARTY / COMPROMISED NODE',
        location: 'Unregistered Warehouse, Industrial Area',
        timestamp: new Date().toISOString(),
        details: alteredDetails,
        previousHash: stage2.previousHash,
      });

      setTamperedMap((prev) => ({
        ...prev,
        [selectedProduct.id]: {
          alteredDetails,
          tamperedHash: tamperedStage2Hash,
          tamperTimestamp: new Date().toLocaleTimeString(),
        },
      }));

      // 2. Append tamper detected audit log
      if (onAddAuditLog) {
        onAddAuditLog({
          id: 'audit-tamper-' + Math.random().toString(36).substring(2, 9),
          timestamp: new Date().toLocaleTimeString(),
          productId: selectedProduct.id,
          productName: selectedProduct.name,
          stageNumber: 2,
          stageName: stage2.stageName,
          type: 'TAMPER_DETECTED',
          details: 'Malicious substitution injected in Stage 2. Downstream SHA-256 chain invalid.',
          hashCalculated: tamperedStage2Hash,
          hashExpected: stage2.hash,
        });
      }
    }
  };

  // Direct Artisan Tip function
  const handleAddTip = (amount: number) => {
    const updated: ArtisanProduct = {
      ...selectedProduct,
      directTips: (selectedProduct.directTips || 0) + amount,
    };
    setSelectedProduct(updated);
    onUpdateProduct(updated);
    setTipSuccessMessage(`+₹${amount} ${t.common.tipSuccess}`);
    setTimeout(() => setTipSuccessMessage(null), 3500);
  };

  // Revocation handlers connected to Supabase
  const handleConfirmRevoke = async () => {
    if (!isAdmin) {
      alert('Administrator Authentication Required: You must be logged in as an administrator to revoke a passport in the PostgreSQL ledger. Please sign in using the Admin Login in the header.');
      return;
    }

    setIsRevokingInDb(true);
    try {
      const dbRes = await revokePassportInDatabase(
        selectedProduct.id,
        revocationReasonInput,
        user?.id || 'a0000000-0000-4000-8000-000000000001'
      );

      if (!dbRes.success) {
        alert(`Database RLS Error: ${dbRes.error}`);
        return;
      }

      const updated: ArtisanProduct = {
        ...selectedProduct,
        isRevoked: true,
        passportStatus: 'REVOKED',
        revocationReason: revocationReasonInput,
        revokedAt: new Date().toISOString(),
        isDatabaseConfirmed: true,
      };
      setSelectedProduct(updated);
      onUpdateProduct(updated);

      if (onRevokePassport) {
        onRevokePassport(selectedProduct.id, revocationReasonInput);
      }

      const revs = await fetchRevocationRecords(selectedProduct.id);
      if (revs && revs.length > 0) {
        setDbRevocations(revs);
      } else {
        setDbRevocations((prev) => [
          {
            id: 'rev-' + Date.now(),
            passport_id: selectedProduct.id,
            action: 'REVOKE',
            reason: revocationReasonInput,
            performed_by: user?.id || 'a0000000-0000-4000-8000-000000000001',
            created_at: new Date().toISOString(),
          },
          ...prev,
        ]);
      }

      setShowRevocationModal(false);
    } catch (err: any) {
      alert(`Error revoking passport in database: ${err?.message || 'Database error'}`);
    } finally {
      setIsRevokingInDb(false);
    }
  };

  const handleReinstate = async () => {
    if (!isAdmin) {
      alert('Administrator Authentication Required: You must be logged in as an administrator to reinstate a passport in the PostgreSQL ledger. Please sign in using the Admin Login in the header.');
      return;
    }

    setIsRevokingInDb(true);
    try {
      const dbRes = await reinstatePassportInDatabase(
        selectedProduct.id,
        'Reinstated by Authority after physical guild inspection.',
        user?.id || 'a0000000-0000-4000-8000-000000000001'
      );

      if (!dbRes.success) {
        alert(`Database RLS Error: ${dbRes.error}`);
        return;
      }

      const updated: ArtisanProduct = {
        ...selectedProduct,
        isRevoked: false,
        passportStatus: 'VERIFIED',
        revocationReason: undefined,
        revokedAt: undefined,
        isDatabaseConfirmed: true,
      };
      setSelectedProduct(updated);
      onUpdateProduct(updated);

      if (onReinstatePassport) {
        onReinstatePassport(selectedProduct.id);
      }

      const revs = await fetchRevocationRecords(selectedProduct.id);
      if (revs && revs.length > 0) {
        setDbRevocations(revs);
      } else {
        setDbRevocations((prev) => [
          {
            id: 'rev-' + Date.now(),
            passport_id: selectedProduct.id,
            action: 'REINSTATE',
            reason: 'Reinstated by Authority after physical guild inspection.',
            performed_by: user?.id || 'a0000000-0000-4000-8000-000000000001',
            created_at: new Date().toISOString(),
          },
          ...prev,
        ]);
      }
    } catch (err: any) {
      alert(`Error reinstating passport in database: ${err?.message || 'Database error'}`);
    } finally {
      setIsRevokingInDb(false);
    }
  };

  // Financial Breakdown Calculations
  const basePrice = selectedProduct.price;
  const directArtisanAmount = Math.round((basePrice * selectedProduct.artisanSharePct) / 100);
  const totalArtisanPayout = directArtisanAmount + (selectedProduct.directTips || 0);
  const middlemanRetailAmount = Math.round(basePrice * 0.14);

  return (
    <div className="space-y-8 animate-fade-in pb-16">
      {/* Search & Quick Select Control Bar */}
      <div className="bg-[#151922] p-4 sm:p-6 rounded-2xl border border-[#2A2F3D] shadow-xl">
        <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
          {/* Quick Select Flagship Craft Pills */}
          <div className="flex-1">
            <span className="text-xs font-semibold text-slate-400 block mb-2 font-mono uppercase tracking-wider">
              {t.common.quickSelect}
            </span>
            <div className="flex flex-wrap gap-2">
              {products.map((p) => {
                const isActive = p.id === selectedProduct.id;
                const isUserProduct = p.isUserCreated;
                const pRevoked = p.isRevoked;

                return (
                  <button
                    key={p.id}
                    onClick={() => setSelectedProduct(p)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                      isActive
                        ? 'bg-amber-500 text-black shadow-md shadow-amber-500/20 font-bold'
                        : 'bg-[#0B0D12] text-slate-300 hover:text-amber-400 border border-[#2A2F3D]'
                    }`}
                  >
                    <span>{p.id.split('-')[1]}</span>
                    <span className="text-[11px] opacity-80 hidden sm:inline">
                      ({p.name.split(' ')[0]})
                    </span>
                    {pRevoked ? (
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500" title="Revoked" />
                    ) : isUserProduct ? (
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" title="User Created" />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Search Input & QR Scan Trigger */}
          <div className="flex items-center gap-2">
            <form onSubmit={handleSearchSubmit} className="relative flex-1 sm:w-80 lg:w-96">
              <input
                type="text"
                placeholder={language === 'en' ? 'Search Passport ID (e.g. KS-VNS-001)...' : 'पासपोर्ट आईडी खोजें...'}
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="w-full bg-[#0B0D12] border border-[#2A2F3D] focus:border-amber-500/60 rounded-xl px-3.5 py-2 text-xs text-slate-200 placeholder-slate-500 outline-none pr-9 font-mono"
              />
              <button
                type="submit"
                disabled={isDbSearching}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-amber-400 disabled:opacity-50"
                title="Search"
              >
                {isDbSearching ? (
                  <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
                ) : (
                  <Search className="w-4 h-4" />
                )}
              </button>
            </form>

            <button
              onClick={() => setIsScanModalOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black text-xs font-bold transition-all shadow-lg shadow-amber-500/20 active:scale-95 shrink-0"
            >
              <QrCode className="w-4 h-4" />
              <span>{t.common.scanQR}</span>
            </button>
          </div>
        </div>
      </div>

      {/* KILLER FEATURE: Tamper Attack Live Simulation Bar */}
      <div className={`p-4 rounded-xl border transition-all duration-300 flex flex-col md:flex-row items-center justify-between gap-4 ${
        isTampered 
          ? 'bg-red-950/40 border-red-500/60 crimson-glow' 
          : 'bg-emerald-950/20 border-emerald-500/40'
      }`}>
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl ${isTampered ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
            {isTampered ? <AlertTriangle className="w-6 h-6 animate-pulse" /> : <ShieldCheck className="w-6 h-6" />}
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <span>{language === 'en' ? 'Live Proof-of-Authenticity Ledger Node' : 'लाइव प्रामाणिकता सत्यापन लेज़र'}</span>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold uppercase ${
                isTampered ? 'bg-red-500 text-white animate-pulse' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
              }`}>
                {isTampered ? 'CRITICAL ALERT: BREACH DETECTED' : 'SHA-256 CONSENSUS VALID'}
              </span>
            </h4>
            <p className="text-xs text-slate-400">
              {isTampered
                ? 'Malicious material substitution detected in Stage 2. Downstream hash chain severed.'
                : 'All 5 supply chain stages cryptographically verified against Sovereign GI Registry.'}
            </p>
          </div>
        </div>

        <button
          onClick={handleToggleTamper}
          className={`px-4 py-2 text-xs font-bold rounded-xl flex items-center gap-2 transition-all shadow-lg active:scale-95 shrink-0 ${
            isTampered
              ? 'bg-emerald-500 hover:bg-emerald-400 text-black shadow-emerald-500/20'
              : 'bg-red-600 hover:bg-red-500 text-white shadow-red-600/30'
          }`}
        >
          {isTampered ? (
            <>
              <RotateCcw className="w-4 h-4" />
              <span>{t.common.restoreChainBtn}</span>
            </>
          ) : (
            <>
              <Zap className="w-4 h-4" />
              <span>{t.common.tamperSimulationBtn}</span>
            </>
          )}
        </button>
      </div>

      {/* Main Digital Product Passport Card */}
      <div className={`bg-[#151922] rounded-3xl border transition-all duration-300 overflow-hidden shadow-2xl ${
        isRevoked
          ? 'border-rose-500/90 crimson-glow'
          : isTampered 
          ? 'border-red-500/80 crimson-glow' 
          : 'border-[#2A2F3D]'
      }`}>
        {/* Dynamic Verification Header Banner */}
        <div className={`p-4 sm:p-6 border-b transition-colors duration-300 flex flex-wrap items-center justify-between gap-4 ${
          isRevoked
            ? 'bg-gradient-to-r from-rose-950/90 via-rose-900/70 to-rose-950/90 border-rose-500/70'
            : isTampered
            ? 'bg-gradient-to-r from-red-950/80 via-red-900/60 to-red-950/80 border-red-500/60'
            : 'bg-gradient-to-r from-emerald-950/60 via-emerald-900/30 to-emerald-950/60 border-emerald-500/30'
        }`}>
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold shadow-lg ${
              isRevoked
                ? 'bg-rose-600 text-white shadow-rose-600/40'
                : isTampered
                ? 'bg-red-500 text-white shadow-red-500/30'
                : 'bg-emerald-500 text-black shadow-emerald-500/30'
            }`}>
              {isRevoked ? (
                <Ban className="w-7 h-7" />
              ) : isTampered ? (
                <ShieldAlert className="w-7 h-7" />
              ) : (
                <ShieldCheck className="w-7 h-7" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className={`text-sm sm:text-base font-extrabold tracking-wider uppercase font-mono ${
                  isRevoked ? 'text-rose-400' : isTampered ? 'text-red-400' : 'text-emerald-400'
                }`}>
                  {isRevoked 
                    ? 'PASSPORT REVOKED' 
                    : isTampered 
                    ? t.common.tamperedBadge 
                    : t.common.verifiedBadge}
                </span>
                <span className="text-xs text-slate-400 font-mono hidden sm:inline">•</span>
                <span className="text-xs font-mono text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded border border-amber-400/30">
                  {selectedProduct.giRegNumber}
                </span>
                {isDbConfirmed ? (
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30 flex items-center gap-1">
                    <Database className="w-3 h-3 text-emerald-400" />
                    POSTGRESQL CONFIRMED
                  </span>
                ) : (
                  <span className="text-[10px] font-mono text-amber-400/80 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 flex items-center gap-1" title="Stored in local browser storage only">
                    <Database className="w-3 h-3 text-amber-400/80" />
                    LOCAL DEMO
                  </span>
                )}
                {selectedProduct.isUserCreated && (
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30">
                    USER MINTED
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-300 font-medium">
                {isRevoked
                  ? `REVOCATION NOTICE: ${selectedProduct.revocationReason || 'Invalidated by guild authority due to counterfeit report.'}`
                  : isTampered
                  ? 'Cryptographic Hash Chain Breached: Counterfeit / Material Tampering Detected'
                  : 'Sovereign Digital Passport Validated • Zero Counterfeit Signatures'}
              </p>
            </div>
          </div>

          {/* Admin Revoke / Reinstate Controls */}
          <div className="flex items-center gap-3">
            {isRevoked ? (
              <button
                onClick={handleReinstate}
                disabled={isRevokingInDb}
                className="px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold font-mono transition-all flex items-center gap-1.5 shadow-md active:scale-95 disabled:opacity-50"
              >
                {isRevokingInDb ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Check className="w-3.5 h-3.5" />
                )}
                <span>{isRevokingInDb ? 'Reinstating...' : 'Admin: Reinstate Passport'}</span>
              </button>
            ) : (
              <button
                onClick={() => setShowRevocationModal(true)}
                className="px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 text-xs font-bold font-mono transition-all flex items-center gap-1.5 active:scale-95"
              >
                <Ban className="w-3.5 h-3.5" />
                <span>Admin: Revoke Passport</span>
              </button>
            )}

            <div className="text-right font-mono text-xs hidden sm:block">
              <div className="text-slate-400 text-[10px] uppercase">{language === 'en' ? 'Passport ID' : 'पासपोर्ट आईडी'}</div>
              <div className="text-amber-400 font-bold">{selectedProduct.id}</div>
            </div>
          </div>
        </div>

        {/* Passport Body */}
        <div className="p-6 sm:p-8 space-y-8">
          {/* Top Section: Photo, Credentials, and Standard Scannable QR Code */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Product Image */}
            <div className="lg:col-span-4 relative rounded-2xl overflow-hidden border border-[#2A2F3D] group bg-[#0B0D12]">
              <CraftImage
                src={selectedProduct.imageThumbnail}
                alt={selectedProduct.name}
                category={selectedProduct.category}
                className="w-full h-64 sm:h-72 object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D12] via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs pointer-events-none">
                <span className="px-2.5 py-1 rounded-md bg-[#0B0D12]/90 border border-amber-500/40 text-amber-300 font-semibold font-mono">
                  {selectedProduct.category}
                </span>
                <span className="px-2.5 py-1 rounded-md bg-[#0B0D12]/90 border border-slate-700 text-slate-300 flex items-center gap-1 font-mono">
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  {selectedProduct.craftHours}h
                </span>
              </div>
            </div>

            {/* Middle: Artisan Credentials & Heritage Information */}
            <div className="lg:col-span-5 space-y-4">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-100 font-heritage">
                  {language === 'en' ? selectedProduct.name : selectedProduct.nameHi}
                </h2>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  {language === 'en' ? selectedProduct.description : selectedProduct.descriptionHi}
                </p>
              </div>

              {/* Artisan Profile Card */}
              <div className="bg-[#10141D] p-3.5 rounded-xl border border-[#2A2F3D] space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-amber-400/90 font-mono uppercase tracking-wider block">
                      {language === 'en' ? 'Master Artisan & Creator' : 'मास्टर शिल्पी एवं निर्माता'}
                    </span>
                    <span className="text-sm font-bold text-slate-100">
                      {language === 'en' ? selectedProduct.artisanName : selectedProduct.artisanNameHi}
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[11px] bg-amber-500/10 text-amber-400 border border-amber-500/30 font-medium">
                    {selectedProduct.artisanTitle}
                  </span>
                </div>

                <div className="flex items-center gap-4 text-xs text-slate-400 pt-1 border-t border-[#2A2F3D]/60">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-amber-500" />
                    <span>{selectedProduct.village}, {selectedProduct.district}, {selectedProduct.state}</span>
                  </div>
                </div>

                <div className="text-[11px] font-mono text-slate-500 flex items-center justify-between pt-1">
                  <span>GPS: {selectedProduct.gpsCoords.lat.toFixed(4)}° N, {selectedProduct.gpsCoords.lng.toFixed(4)}° E</span>
                  <a
                    href={`https://maps.google.com/?q=${selectedProduct.gpsCoords.lat},${selectedProduct.gpsCoords.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-amber-400 hover:underline flex items-center gap-1"
                  >
                    <span>{language === 'en' ? 'Workshop Pin' : 'कार्यशाला स्थान'}</span>
                  </a>
                </div>
              </div>

              {/* Material Constitution */}
              <div>
                <span className="text-[11px] font-semibold text-slate-400 block mb-1.5 uppercase font-mono tracking-wider">
                  {language === 'en' ? 'Verified Authentic Materials:' : 'प्रमाणित प्राकृतिक सामग्री:'}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {selectedProduct.materials.map((mat, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 rounded-md text-xs bg-[#0B0D12] text-slate-300 border border-[#2A2F3D]"
                    >
                      {mat}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Standard ISO Scannable QR Code */}
            <div className="lg:col-span-3 flex flex-col items-center justify-center p-4 rounded-2xl bg-[#10141D] border border-[#2A2F3D] text-center space-y-3">
              <RealQRCode
                productId={selectedProduct.id}
                productName={selectedProduct.name}
                artisanName={selectedProduct.artisanName}
                giRegNumber={selectedProduct.giRegNumber}
                size={140}
                showActions={true}
              />
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-mono block">
                  Scannable Passport QR
                </span>
                <span className="text-xs font-mono font-bold text-amber-400">
                  {selectedProduct.id}
                </span>
              </div>
            </div>
          </div>

          {/* ========================================================================= */}
          {/* CRYPTOGRAPHIC SIGNATURE VERIFICATION CARD (ECDSA P-256) */}
          {/* ========================================================================= */}
          <div className={`p-5 sm:p-6 rounded-2xl border transition-all ${
            signatureVerification.isValid && !isTampered
              ? 'bg-[#10141D] border-emerald-500/40'
              : 'bg-red-950/20 border-red-500/50'
          }`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#2A2F3D]">
              <div className="flex items-center gap-2.5">
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                  signatureVerification.isValid && !isTampered
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : 'bg-red-500/20 text-red-400'
                }`}>
                  <Key className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-100 font-heritage flex items-center gap-2">
                    <span>Asymmetric Cryptographic Signature (ECDSA P-256)</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold uppercase ${
                      signatureVerification.isValid && !isTampered
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'bg-red-500/20 text-red-400 border border-red-500/30'
                    }`}>
                      {signatureVerification.isValid && !isTampered ? 'AUTHENTIC & VERIFIED' : 'INVALID / BREACHED'}
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {signatureVerification.reason}
                  </p>
                </div>
              </div>

              {selectedProduct.digitalSignature && (
                <button
                  onClick={() => setShowPublicKeyModal(!showPublicKeyModal)}
                  className="text-xs font-mono text-amber-400 hover:text-amber-300 flex items-center gap-1 shrink-0"
                >
                  <span>{showPublicKeyModal ? 'Hide Public Key JWK' : 'View Public Key JWK'}</span>
                  {showPublicKeyModal ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 text-xs font-mono">
              <div>
                <span className="text-slate-500 block text-[10px] uppercase">Signer Artisan</span>
                <span className="text-slate-200 font-bold">
                  {selectedProduct.digitalSignature?.artisanName || selectedProduct.artisanName}
                </span>
                <span className="text-slate-500 block text-[10px]">
                  ID: {selectedProduct.digitalSignature?.signedByArtisanId || selectedProduct.artisanId || 'art-pre-seeded'}
                </span>
              </div>

              <div>
                <span className="text-slate-500 block text-[10px] uppercase">Algorithm & Curve</span>
                <span className="text-amber-300 font-bold">ECDSA P-256 (secp256r1)</span>
                <span className="text-slate-500 block text-[10px]">Hash: SHA-256</span>
              </div>

              <div>
                <span className="text-slate-500 block text-[10px] uppercase">Canonical Payload Hash</span>
                <span className="text-slate-300 truncate block">
                  {selectedProduct.digitalSignature?.canonicalPayloadHash || selectedProduct.provenanceRootHash?.substring(0, 20)}...
                </span>
                <span className="text-slate-500 block text-[10px]">
                  Verified At: {signatureVerification.verifiedAt || 'Live Browser SubtleCrypto'}
                </span>
              </div>
            </div>

            {/* Expandable Public Key JWK Box */}
            {showPublicKeyModal && selectedProduct.digitalSignature?.publicKeyJwk && (
              <div className="mt-4 p-3.5 bg-[#0B0D12] rounded-xl border border-[#2A2F3D] space-y-2 text-xs font-mono">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Exported JSON Web Key (JWK) Public Key Material:</span>
                  <button
                    onClick={() => handleCopyHash(JSON.stringify(selectedProduct.digitalSignature?.publicKeyJwk, null, 2))}
                    className="text-amber-400 hover:underline flex items-center gap-1"
                  >
                    <Copy className="w-3 h-3" />
                    <span>Copy JWK</span>
                  </button>
                </div>
                <pre className="text-[10px] text-amber-200/90 overflow-x-auto p-2 bg-[#151922] rounded-lg border border-white/5">
                  {JSON.stringify(selectedProduct.digitalSignature.publicKeyJwk, null, 2)}
                </pre>
              </div>
            )}

            {isRevoked && (
              <div className="mt-3 p-3 bg-rose-950/40 border border-rose-500/50 rounded-xl flex items-center gap-2.5 text-rose-300 text-xs font-mono font-bold">
                <Ban className="w-4 h-4 text-rose-400 shrink-0" />
                <span>VALID DATA • REVOKED BY AUTHORITY: The cryptographic signature and payload hashes remain mathematically intact, but this physical passport has been officially invalidated in the PostgreSQL registry.</span>
              </div>
            )}

            <div className="mt-3 text-[11px] text-slate-500 font-mono italic">
              Prototype Notice: Mathematical ECDSA P-256 WebCrypto integrity ensures author linkage within this prototype demo.
            </div>
          </div>

          {/* ========================================================================= */}
          {/* EVIDENCE DOSSIER & ATTACHMENT GALLERY */}
          {/* ========================================================================= */}
          {selectedProduct.evidenceAttachments && selectedProduct.evidenceAttachments.length > 0 && (
            <div className="bg-[#10141D] p-5 sm:p-6 rounded-2xl border border-[#2A2F3D] space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-amber-400" />
                  <h3 className="text-sm font-bold text-slate-100 font-heritage">
                    Cryptographic Evidence Dossier & Laboratory Audits
                  </h3>
                </div>
                <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded border border-emerald-500/30">
                  {selectedProduct.evidenceAttachments.length} Verified Documents
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {selectedProduct.evidenceAttachments.map((ev) => (
                  <div
                    key={ev.id}
                    onClick={() => setSelectedEvidenceModal(ev)}
                    className="p-3.5 bg-[#0B0D12] rounded-xl border border-[#2A2F3D] hover:border-amber-500/50 cursor-pointer transition-all space-y-2 group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30">
                        {ev.fileType}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">
                        {ev.fileSizeKb} KB
                      </span>
                    </div>

                    <h4 className="text-xs font-bold text-slate-200 group-hover:text-amber-400 transition-colors line-clamp-1">
                      {ev.title}
                    </h4>

                    <div className="text-[10px] font-mono text-slate-500 truncate">
                      SHA-256: {(ev.fileHashSha256 || ev.contentHash || '').substring(0, 16)}...
                    </div>

                    <div className="text-[10px] text-slate-400 flex items-center justify-between pt-1 border-t border-[#2A2F3D]">
                      <span>Stage {ev.stageNumber || 3} Audit</span>
                      <span className="text-amber-400 font-bold group-hover:underline">Inspect →</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* OFFICIAL GI REGISTRY REFERENCE CARD */}
          {/* ========================================================================= */}
          {officialGIRecord && (
            <div className="bg-[#10141D] p-5 sm:p-6 rounded-2xl border border-sky-500/30 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-sky-400" />
                  <h3 className="text-sm font-bold text-slate-100 font-heritage">
                    Official GI Registry Classification Record
                  </h3>
                </div>
                <span className="text-xs font-mono font-bold text-sky-400 bg-sky-500/10 px-2.5 py-0.5 rounded border border-sky-500/30">
                  GI Reg #{officialGIRecord.giRegistrationNumber} • {officialGIRecord.goodsClass}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 bg-[#0B0D12] p-4 rounded-xl border border-[#2A2F3D] text-xs font-mono">
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase">Official Title</span>
                  <span className="text-slate-200 font-bold">{officialGIRecord.craftName}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase">Registered Proprietor Body</span>
                  <span className="text-slate-300 truncate block">{officialGIRecord.applicantBody}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase">Territory of Origin</span>
                  <span className="text-slate-300">{officialGIRecord.state}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase">Official Registry Ref</span>
                  <span className="text-amber-400 truncate block">{officialGIRecord.officialRegistryReference}</span>
                </div>
              </div>

              {/* Legal Distinctions Notice */}
              <div className="p-3.5 bg-sky-950/20 border border-sky-500/20 rounded-xl text-xs text-sky-200/90 space-y-1">
                <div className="font-bold font-mono text-sky-300 uppercase text-[11px]">
                  KalaSetu GI Provenance Framework Distinction:
                </div>
                <div className="text-[11px] text-slate-300 space-y-0.5">
                  <p>1. <strong>GI Registration</strong> ({officialGIRecord.giRegistrationNumber}): Confirms community intellectual property of the geographical cluster.</p>
                  <p>2. <strong>Authorized User (AU)</strong>: Individual artisan license issued by the Registrar of GI.</p>
                  <p>3. <strong>KalaSetu Digital Passport</strong>: Cryptographically verifies the individual piece with supply chain hashing and artisan ECDSA signature.</p>
                </div>
              </div>
            </div>
          )}

          {/* Fair-Trade Transparency Split Bar & Direct Tip Feature */}
          <div className="bg-[#10141D] p-5 sm:p-6 rounded-2xl border border-[#2A2F3D] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Coins className="w-5 h-5 text-amber-400" />
                <h3 className="text-sm font-bold text-slate-100 font-heritage">
                  {language === 'en'
                    ? 'Fair-Trade Value Distribution & Direct Artisan Support'
                    : 'उचित पारिश्रमिक वितरण एवं सीधा कारीगर सहयोग'}
                </h3>
              </div>
              <div className="text-sm font-mono font-bold text-slate-200">
                {language === 'en' ? 'Product Base Price:' : 'आधार मूल्य:'} ₹{basePrice.toLocaleString('en-IN')}
              </div>
            </div>

            {/* Comparison Visual Split Bar */}
            <div className="space-y-3">
              {/* KalaSetu Direct Split */}
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-emerald-400 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    KalaSetu Model: {selectedProduct.artisanSharePct}% Direct to Artisan
                  </span>
                  <span className="text-emerald-400 font-mono font-bold">
                    ₹{directArtisanAmount.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="h-3.5 w-full bg-[#0B0D12] rounded-full overflow-hidden flex border border-[#2A2F3D]">
                  <div
                    className="bg-gradient-to-r from-emerald-500 to-emerald-400 h-full transition-all duration-500"
                    style={{ width: `${selectedProduct.artisanSharePct}%` }}
                  />
                  <div
                    className="bg-amber-500/30 h-full transition-all duration-500"
                    style={{ width: `${100 - selectedProduct.artisanSharePct}%` }}
                    title="Platform & GI Guild Escrow Maintenance"
                  />
                </div>
              </div>

              {/* Traditional Middleman Split */}
              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span className="text-red-400">
                    Traditional Middleman / Retail Chain: only 14% to Artisan
                  </span>
                  <span className="text-red-400 font-mono">
                    ₹{middlemanRetailAmount.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="h-2 w-full bg-[#0B0D12] rounded-full overflow-hidden flex border border-[#2A2F3D]/60 opacity-60">
                  <div className="bg-red-500 h-full" style={{ width: '14%' }} />
                  <div className="bg-slate-700 h-full" style={{ width: '86%' }} />
                </div>
              </div>
            </div>

            {/* Direct Tip Module */}
            <div className="pt-3 border-t border-[#2A2F3D]/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <HeartHandshake className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-semibold text-slate-300">
                  {t.common.artisanTipTitle}:
                </span>
                <span className="text-xs font-mono font-bold text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded border border-amber-400/30">
                  Total Artisan Payout: ₹{totalArtisanPayout.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleAddTip(100)}
                  className="px-3 py-1.5 bg-[#0B0D12] hover:bg-amber-500 hover:text-black border border-amber-500/40 text-amber-300 text-xs font-bold rounded-lg transition-all active:scale-95 shadow-sm"
                >
                  +₹100 Tip
                </button>
                <button
                  onClick={() => handleAddTip(500)}
                  className="px-3 py-1.5 bg-[#0B0D12] hover:bg-amber-500 hover:text-black border border-amber-500/40 text-amber-300 text-xs font-bold rounded-lg transition-all active:scale-95 shadow-sm"
                >
                  +₹500 Direct Support
                </button>
              </div>
            </div>

            {tipSuccessMessage && (
              <div className="p-2.5 bg-emerald-500/15 border border-emerald-500/40 rounded-lg text-xs text-emerald-300 font-mono flex items-center gap-2 animate-fade-in">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{tipSuccessMessage}</span>
              </div>
            )}
          </div>

          {/* Interactive Audio Waveform Story */}
          <AudioWaveformStory product={selectedProduct} language={language} />

          {/* 5-Stage SHA-256 Provenance Timeline */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-slate-100 font-heritage flex items-center gap-2">
                  <span>
                    {language === 'en'
                      ? '5-Stage Cryptographic Provenance Ledger'
                      : '५-चरणीय क्रिप्टोग्राफिक आपूर्ति श्रृंखला लेज़र'}
                  </span>
                  <span className="text-xs font-mono font-normal text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded border border-amber-400/20">
                    Chain ID: 0xKALA_{selectedProduct.id.replace(/[^A-Z0-9]/g, '')}
                  </span>
                </h3>
                <p className="text-xs text-slate-400">
                  {language === 'en'
                    ? 'Immutable SHA-256 state transitions audited by regional GI Guild inspectorates'
                    : 'क्षेत्रीय जीआई गिल्ड निरीक्षकों द्वारा प्रमाणित अपरिवर्तनीय SHA-256 स्थिति संक्रमण'}
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" /> Valid
                </span>
                <span className="flex items-center gap-1 ml-2">
                  <span className="w-2 h-2 rounded-full bg-red-500" /> Compromised
                </span>
              </div>
            </div>

            {/* Stages Stack */}
            <div className="relative pl-6 sm:pl-8 space-y-6 before:absolute before:left-3 sm:before:left-4 before:top-3 before:bottom-3 before:w-0.5 before:bg-[#2A2F3D]">
              {displayedLedger.map((stage, idx) => {
                const stageCompromised = stage.isCompromised;

                return (
                  <div
                    key={stage.stageNumber}
                    className={`relative bg-[#10141D] rounded-2xl p-4 sm:p-5 border transition-all duration-300 ${
                      stageCompromised
                        ? 'border-red-500/80 bg-red-950/20 shadow-lg shadow-red-500/10'
                        : 'border-[#2A2F3D] hover:border-amber-500/40'
                    }`}
                  >
                    {/* Stage Number Bullet */}
                    <div
                      className={`absolute -left-6 sm:-left-8 top-5 w-6 h-6 sm:w-8 sm:h-8 rounded-full border-2 flex items-center justify-center text-xs font-bold font-mono transition-colors ${
                        stageCompromised
                          ? 'bg-red-600 border-red-400 text-white animate-pulse'
                          : 'bg-[#151922] border-emerald-500 text-emerald-400'
                      }`}
                    >
                      {stageCompromised ? '!' : stage.stageNumber}
                    </div>

                    {/* Stage Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-slate-100 font-heritage">
                            {language === 'en' ? stage.stageName : stage.stageNameHi}
                          </h4>
                          {stageCompromised && (
                            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-red-500 text-white">
                              {idx === 1 ? 'MUTATED ATTACK PAYLOAD' : 'CHAIN BROKEN'}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-amber-400/90 font-medium mt-0.5">
                          {stage.actor} • <span className="text-slate-400">{stage.actorRole}</span>
                        </p>
                      </div>

                      <div className="text-xs font-mono text-slate-400 flex items-center gap-3">
                        <span>{stage.location}</span>
                        <span className="text-slate-600">•</span>
                        <span>{stage.timestamp}</span>
                      </div>
                    </div>

                    {/* Stage Compromise Alert Banner */}
                    {stageCompromised && (
                      <div className="mb-3 p-2.5 rounded-xl bg-red-500/15 border border-red-500/40 text-xs text-red-300 font-mono flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                        <span>{stage.compromiseReason}</span>
                      </div>
                    )}

                    {/* Stage Payload Key-Values */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 bg-[#0B0D12] p-3 rounded-xl border border-[#2A2F3D]/60 text-xs">
                      {Object.entries(stage.details).map(([k, v]) => (
                        <div key={k} className="overflow-hidden">
                          <span className="text-slate-500 font-mono text-[10px] uppercase block truncate">
                            {k.replace(/([A-Z])/g, ' $1')}
                          </span>
                          <span className={`font-medium truncate block ${
                            stageCompromised && (k.toLowerCase().includes('substit') || k.toLowerCase().includes('failed') || k.toLowerCase().includes('counterfeit')) ? 'text-red-400 font-bold' : 'text-slate-200'
                          }`}>
                            {String(v)}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Cryptographic Linkage Hashes & Trust Comparison */}
                    <div className="mt-3 pt-3 border-t border-[#2A2F3D]/60 flex flex-col md:flex-row md:items-center justify-between gap-2 text-[11px] font-mono">
                      <div className="flex items-center gap-2 truncate text-slate-400">
                        {stageCompromised ? (
                          <Unlink className="w-3.5 h-3.5 text-red-500 shrink-0" />
                        ) : (
                          <LinkIcon className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        )}
                        <span className="text-slate-500">Prev Hash:</span>
                        <span className="truncate max-w-[140px] sm:max-w-[200px] text-slate-400">
                          {stage.previousHash}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {idx === 1 && isTampered ? (
                          <div className="flex items-center gap-2">
                            <span className="text-red-400 font-bold">Calculated:</span>
                            <span className="text-red-400 font-bold truncate max-w-[120px]">{stage.calculatedHash}</span>
                            <span className="text-slate-500">| Expected:</span>
                            <span className="text-emerald-400 font-bold truncate max-w-[120px]">{stage.expectedHash}</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span className="text-slate-500">Hash:</span>
                            <span className={`font-bold truncate max-w-[150px] sm:max-w-[220px] ${
                              stageCompromised ? 'text-red-400' : 'text-amber-400'
                            }`}>
                              {stage.calculatedHash}
                            </span>
                          </div>
                        )}

                        <button
                          onClick={() => handleCopyHash(stage.calculatedHash)}
                          className="p-1 text-slate-500 hover:text-amber-400 transition-colors"
                          title="Copy Full SHA-256 Hash"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        {copiedHash === stage.calculatedHash && (
                          <span className="text-[10px] text-emerald-400 font-sans">
                            Copied!
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Cryptographic Audit & Tamper Event Trail */}
          <div className="bg-[#10141D] rounded-2xl border border-[#2A2F3D] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-amber-400" />
                <h3 className="text-sm font-bold text-slate-100 font-heritage">
                  {language === 'en'
                    ? 'Cryptographic Audit & Tamper Event Trail'
                    : 'क्रिप्टोग्राफिक ऑडिट एवं छेड़छाड़ इतिहास'}
                </h3>
                <span className="text-[10px] font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30">
                  {auditLogs.length} Events Logged
                </span>
              </div>

              <button
                onClick={() => setShowAuditHistory(!showAuditHistory)}
                className="text-xs text-slate-400 hover:text-amber-400 font-mono transition-colors"
              >
                {showAuditHistory ? 'Collapse' : 'Expand'}
              </button>
            </div>

            {showAuditHistory && (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {auditLogs.length === 0 ? (
                  <div className="text-xs text-slate-500 italic p-3 text-center bg-[#0B0D12] rounded-xl border border-[#2A2F3D]/60">
                    No tamper security events recorded. Sovereign ledger integrity at 100%.
                  </div>
                ) : (
                  auditLogs.map((log) => (
                    <div
                      key={log.id}
                      className={`p-3 rounded-xl border text-xs font-mono flex items-start justify-between gap-3 ${
                        log.type === 'TAMPER_DETECTED'
                          ? 'bg-red-950/20 border-red-500/40 text-red-300'
                          : 'bg-emerald-950/20 border-emerald-500/40 text-emerald-300'
                      }`}
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                            log.type === 'TAMPER_DETECTED' ? 'bg-red-500 text-white' : 'bg-emerald-500 text-black'
                          }`}>
                            {log.type === 'TAMPER_DETECTED' ? 'TAMPER BREACH' : 'CHAIN RESTORED'}
                          </span>
                          <span className="font-semibold text-slate-200">{log.productName} ({log.productId})</span>
                          <span className="text-slate-500">• Stage {log.stageNumber}</span>
                        </div>
                        <p className="text-[11px] text-slate-400 font-sans">{log.details}</p>
                      </div>

                      <div className="text-right text-[10px] text-slate-500 shrink-0">
                        {log.timestamp}
                      </div>
                    </div>
                  ))
                )}
                {dbRevocations.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-[#2A2F3D]/60">
                    <div className="text-[11px] font-mono font-bold text-amber-400 flex items-center gap-1.5">
                      <Database className="w-3.5 h-3.5 text-amber-400" />
                      <span>PostgreSQL Guild Ledger Revocation Records:</span>
                    </div>
                    {dbRevocations.map((rev) => (
                      <div
                        key={rev.id}
                        className={`p-2.5 rounded-xl border text-xs font-mono flex items-start justify-between gap-3 ${
                          rev.action === 'REVOKE'
                            ? 'bg-rose-950/20 border-rose-500/40 text-rose-300'
                            : 'bg-emerald-950/20 border-emerald-500/40 text-emerald-300'
                        }`}
                      >
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                              rev.action === 'REVOKE' ? 'bg-rose-500 text-white' : 'bg-emerald-500 text-black'
                            }`}>
                              {rev.action}
                            </span>
                            <span className="font-semibold text-slate-200">{rev.passport_id}</span>
                            <span className="text-slate-500">• By: {rev.performed_by}</span>
                          </div>
                          <p className="text-[11px] text-slate-400 font-sans">{rev.reason}</p>
                        </div>
                        <div className="text-right text-[10px] text-slate-500 shrink-0">
                          {new Date(rev.created_at).toLocaleTimeString()}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Optical Scan Modal (Real WebRTC Camera + Manual Search) */}
      <ScanModal
        isOpen={isScanModalOpen}
        onClose={() => setIsScanModalOpen(false)}
        products={products}
        onSelectProduct={(p) => setSelectedProduct(p)}
        onScanPassportId={handleScanPassportId}
        language={language}
      />

      {/* Evidence Document Inspector Modal */}
      {selectedEvidenceModal && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[9999] w-screen h-screen flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fade-in" style={{ margin: 0 }}>
          <div className="bg-[#151922] border border-amber-500/40 p-6 rounded-3xl max-w-lg w-full max-h-[85vh] overflow-y-auto shadow-2xl space-y-4 my-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#2A2F3D]">
              <div className="flex items-center gap-2.5">
                <FileText className="w-5 h-5 text-amber-400" />
                <h4 className="text-sm font-bold text-white font-heritage">
                  Evidence File Dossier
                </h4>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-amber-500/10 text-amber-400 border border-amber-500/30">
                {selectedEvidenceModal.fileType}
              </span>
            </div>

            <div className="space-y-2 text-xs font-mono">
              <div>
                <span className="text-slate-500 block text-[10px] uppercase">Document Title</span>
                <span className="text-slate-200 font-bold text-sm font-sans">{selectedEvidenceModal.title}</span>
              </div>

              <div>
                <span className="text-slate-500 block text-[10px] uppercase">File Name & Size</span>
                <span className="text-slate-300">{selectedEvidenceModal.fileName} ({selectedEvidenceModal.fileSizeKb} KB)</span>
              </div>

              <div className="bg-[#0B0D12] p-3 rounded-xl border border-[#2A2F3D] space-y-1">
                <span className="text-slate-500 block text-[10px] uppercase">Cryptographic Content Hash (SHA-256)</span>
                <span className="text-amber-300 text-[11px] break-all select-all block">
                  {selectedEvidenceModal.fileHashSha256}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] text-slate-400">
                <div>
                  <span className="text-slate-500 block text-[10px]">Verifying Node:</span>
                  <span>{selectedEvidenceModal.verifiedByNode || 'KalaSetu Sovereign Vault'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Uploaded Timestamp:</span>
                  <span>{new Date(selectedEvidenceModal.uploadedAt).toLocaleString()}</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#2A2F3D] flex justify-end">
              <button
                onClick={() => setSelectedEvidenceModal(null)}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold font-mono transition-all"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Admin Revocation Modal */}
      {showRevocationModal && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[9999] w-screen h-screen flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fade-in" style={{ margin: 0 }}>
          <div className="bg-[#151922] border border-rose-500/50 p-6 rounded-3xl max-w-md w-full max-h-[85vh] overflow-y-auto shadow-2xl space-y-4 my-auto">
            <div className="flex items-center gap-3 text-rose-400">
              <Ban className="w-6 h-6" />
              <h4 className="text-base font-bold text-white font-heritage">
                Revoke Digital Product Passport
              </h4>
            </div>

            <p className="text-xs text-slate-300">
              Revoking passport <strong>{selectedProduct.id}</strong> invalidates consumer verification and flags cloned/compromised tags.
            </p>

            {!isAdmin && (
              <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-300 text-xs">
                <strong>Admin Authentication Warning:</strong> You are not currently logged in with an administrator role. Submitting this revocation will fail database RLS policy checks. Please sign in via the Admin Login panel.
              </div>
            )}

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1 font-mono uppercase">
                Official Revocation Reason *
              </label>
              <textarea
                rows={3}
                value={revocationReasonInput}
                onChange={(e) => setRevocationReasonInput(e.target.value)}
                placeholder="State the counterfeit detection, stolen inventory, or physical defect reason..."
                className="w-full bg-[#0B0D12] border border-[#2A2F3D] focus:border-rose-500 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none resize-none font-sans"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowRevocationModal(false)}
                disabled={isRevokingInDb}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-mono font-bold hover:bg-slate-700 transition-all disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmRevoke}
                disabled={isRevokingInDb}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-mono font-bold transition-all shadow-lg shadow-rose-600/30 flex items-center gap-2 disabled:opacity-50"
              >
                {isRevokingInDb && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{isRevokingInDb ? 'Recording to Ledger...' : 'Confirm Revocation'}</span>
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
