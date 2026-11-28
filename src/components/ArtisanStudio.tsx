import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { 
  Sparkles, 
  CheckCircle2, 
  ShieldCheck, 
  ArrowRight, 
  PlusCircle,
  UserCheck,
  AlertTriangle,
  Clock,
  XCircle,
  Ban,
  Upload,
  Lock,
  Info,
  Key,
  Layers,
  Award,
  Loader2
} from 'lucide-react';
import type { 
  ArtisanProduct, 
  ArtisanRecord, 
  ArtisanVerificationStatus, 
  EvidenceAttachment, 
  StageLedgerEntry 
} from '../types';
import { computeStageHash, computeSha256 } from '../utils/crypto';
import { signPassport, generateAndStoreArtisanKeyPair } from '../utils/digitalSignatures';
import { storeEvidenceFile } from '../utils/indexedDb';
import { RealQRCode } from './RealQRCode';
import { CraftImage } from './CraftImage';
import { TRANSLATIONS } from '../utils/translations';
import { 
  mintPassportInDatabase, 
  registerArtisanInDatabase, 
  updateArtisanStatusInDatabase 
} from '../lib/dbService';
import { useAuth } from '../context/AuthContext';

interface ArtisanStudioProps {
  products: ArtisanProduct[];
  artisans: ArtisanRecord[];
  onMintProduct: (newProduct: ArtisanProduct) => void;
  onViewPassport: (product: ArtisanProduct) => void;
  onRegisterArtisan: (artisan: ArtisanRecord) => void;
  onUpdateArtisanStatus: (artisanId: string, status: ArtisanVerificationStatus, reason?: string) => Promise<void>;
  language: 'en' | 'hi';
}

export const ArtisanStudio: React.FC<ArtisanStudioProps> = ({
  artisans,
  onMintProduct,
  onViewPassport,
  onRegisterArtisan,
  onUpdateArtisanStatus,
  language,
}) => {
  const t = TRANSLATIONS[language];
  const { isAdmin, user } = useAuth();

  // Active Sub-Tab
  const [activeTab, setActiveTab] = useState<'mint' | 'register' | 'admin'>('mint');

  // Selected Artisan for Minting
  const [selectedArtisanId, setSelectedArtisanId] = useState<string>(
    artisans.find((a) => a.verificationStatus === 'Verified')?.id || artisans[0]?.id || ''
  );

  const selectedArtisan = artisans.find((a) => a.id === selectedArtisanId);
  const isArtisanVerified = selectedArtisan?.verificationStatus === 'Verified';

  // Minting Form State
  const [mintFormData, setMintFormData] = useState({
    name: 'Patan Patola Double-Ikat Pure Mulberry Silk Saree',
    nameHi: 'पाटण पटोला डबल-इकत शुद्ध रेशमी साड़ी',
    category: 'Handloom & Traditional Textiles',
    craftHours: 180,
    price: 36000,
    artisanSharePct: 86,
    rawMaterials: '100% Raw Mulberry Silk Yarn, Natural Madder Root, Catechu, Marigold Extract',
    description: 'Ancient 800-year-old double-ikat weaving where warp and weft threads are individually tie-dyed before mounting on wooden rosewood looms.',
    descriptionHi: '८०० वर्ष पुरानी पारंपरिक डबल-इकत तकनीक, जिसमें करघे पर चढ़ाने से पूर्व ताने और बाने के धागों को प्राकृतिक रंगों से बांधकर रंगा जाता है।',
    imageThumbnail: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80',
  });

  // Attached Evidence for Current Mint
  const [pendingEvidence, setPendingEvidence] = useState<EvidenceAttachment[]>([]);
  const [newEvidenceTitle, setNewEvidenceTitle] = useState('');
  const [newEvidenceType, setNewEvidenceType] = useState<EvidenceAttachment['fileType']>('CERTIFICATE');
  const [isAddingEvidence, setIsAddingEvidence] = useState(false);

  // Minting Progress & Output State
  const [isMinting, setIsMinting] = useState(false);
  const [mintedProduct, setMintedProduct] = useState<ArtisanProduct | null>(null);

  // --- Artisan Registration Form State ---
  const [regData, setRegData] = useState({
    fullName: '',
    fullNameHi: '',
    photoUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80',
    craftSpecialization: 'Bishnupur Baluchari Silk Weaving',
    craftSpecializationHi: 'विष्णुपुर बालूचरी रेशम बुनाई',
    village: 'Bishnupur',
    district: 'Bankura',
    state: 'West Bengal',
    workshopDescription: 'Ancestral jacquard-style pit-loom workshop weaving mythological epics into silk pallus with natural vegetable dyes.',
    yearsOfExperience: 22,
    documentType: 'Artisan Identity Card (Pehchan)' as const,
    documentNumber: 'WB-BNK-PEHCHAN-4819',
    verificationNote: 'Registered under Ministry of Textiles Handicraft Census. Physical workshop verified by regional officer.',
    giRegNumber: 'GI Reg #201',
    authorizedUserNumber: 'AU/201/2023/077',
    giStatus: 'VERIFIED_USER' as const,
    certifyingAgency: 'Geographical Indications Registry, Chennai & West Bengal Weavers Guild',
  });
  const [regSuccess, setRegSuccess] = useState(false);

  // --- Admin Desk State ---
  const [adminFilter, setAdminFilter] = useState<'All' | ArtisanVerificationStatus>('All');
  const [rejectModalArtisan, setRejectModalArtisan] = useState<ArtisanRecord | null>(null);
  const [rejectionReason, setRejectionReason] = useState('Supporting documentation insufficient or could not be verified.');
  const [adminActionLoading, setAdminActionLoading] = useState<string | null>(null);

  // Handler for Mint Input Changes
  const handleMintInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setMintFormData((prev) => ({
      ...prev,
      [name]: name === 'craftHours' || name === 'price' || name === 'artisanSharePct' ? Number(value) : value,
    }));
  };

  // Handler to Add Evidence
  const handleAddEvidence = async () => {
    if (!newEvidenceTitle.trim()) return;
    setIsAddingEvidence(true);

    const docContent = `KalaSetu Evidence Dossier: ${newEvidenceTitle} | Type: ${newEvidenceType} | Timestamp: ${new Date().toISOString()}`;
    const fileHash = await computeSha256(docContent);
    const evidenceId = `ev-${Date.now().toString(36)}`;

    const attachment: EvidenceAttachment = {
      id: evidenceId,
      title: newEvidenceTitle,
      fileType: newEvidenceType,
      fileName: `${newEvidenceTitle.toLowerCase().replace(/[^a-z0-9]/g, '-')}.pdf`,
      fileHashSha256: fileHash,
      fileSizeKb: Math.floor(180 + Math.random() * 320),
      uploadedAt: new Date().toISOString(),
      stageNumber: newEvidenceType === 'LAB_REPORT' ? 2 : newEvidenceType === 'CERTIFICATE' ? 4 : 3,
      verifiedByNode: 'KalaSetu Evidence Vault Node',
    };

    // Store in IndexedDB
    await storeEvidenceFile({
      id: evidenceId,
      fileName: attachment.fileName,
      fileType: attachment.fileType,
      dataUrl: docContent,
      contentHash: fileHash,
      uploadedAt: new Date().toISOString(),
    });

    setPendingEvidence((prev) => [...prev, attachment]);
    setNewEvidenceTitle('');
    setIsAddingEvidence(false);
  };

  // Handler for Mint Submit
  const handleMintSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedArtisan) {
      alert('Please select an artisan first.');
      return;
    }

    if (!user) {
      alert('Authentication Required: You must be signed in with an authorized artisan or administrator account to mint a Digital Product Passport.');
      return;
    }

    if (selectedArtisan.verificationStatus !== 'Verified') {
      alert(`Cannot mint passport: Artisan "${selectedArtisan.fullName}" is not Verified (Current status: ${selectedArtisan.verificationStatus}). Only verified artisans can mint authenticated Digital Product Passports.`);
      return;
    }

    setIsMinting(true);

    try {
      // 1. Generate unique Passport ID
      const stateAbbr = (selectedArtisan.state || 'IND').substring(0, 3).toUpperCase();
      const randomSeq = Math.floor(100 + Math.random() * 900);
      const newId = `KS-${stateAbbr}-2026-${randomSeq}`;

      // 2. Compute 5-stage ledger hashes
      const genesisHash = '0000000000000000000000000000000000000000000000000000000000000000';
      const timestampStr = new Date().toISOString();

      const s1Details = {
        supplier: `${selectedArtisan.village} Sustainable Craft Collective`,
        materials: mintFormData.rawMaterials,
        location: `${selectedArtisan.village}, ${selectedArtisan.state}`,
        batchCode: `RAW-${stateAbbr}-${randomSeq}`,
      };
      const s1Hash = computeStageHash({
        stageNumber: 1,
        stageName: 'Ethical Raw Material Sourcing',
        actor: s1Details.supplier,
        location: s1Details.location,
        timestamp: timestampStr,
        details: s1Details,
        previousHash: genesisHash,
      });

      const s2Details = {
        processor: `${selectedArtisan.fullName} Traditional Processing Unit`,
        treatment: '100% Chemical-Free Botanical Curing & Refining',
        location: `${selectedArtisan.village}, ${selectedArtisan.district}`,
      };
      const s2Hash = computeStageHash({
        stageNumber: 2,
        stageName: 'Natural Dye & Material Processing',
        actor: s2Details.processor,
        location: s2Details.location,
        timestamp: timestampStr,
        details: s2Details,
        previousHash: s1Hash,
      });

      const s3Details = {
        artisan: selectedArtisan.fullName,
        craftHours: `${mintFormData.craftHours} Hours Dedicated`,
        experienceYears: selectedArtisan.yearsOfExperience,
        location: `${selectedArtisan.village}, ${selectedArtisan.district}`,
      };
      const s3Hash = computeStageHash({
        stageNumber: 3,
        stageName: 'Master Artisan Handcrafting',
        actor: s3Details.artisan,
        location: s3Details.location,
        timestamp: timestampStr,
        details: s3Details,
        previousHash: s2Hash,
      });

      const s4Details = {
        inspector: `${selectedArtisan.state} GI Guild & Quality Certification Council`,
        giRegNumber: selectedArtisan.giAuthorizedUserRef?.giRegNumber || 'GI Official Registered Craft',
        authorizedUserRef: selectedArtisan.giAuthorizedUserRef?.authorizedUserNumber || 'Guild Certified AU',
        location: `${selectedArtisan.state} Regional Inspection Center`,
      };
      const s4Hash = computeStageHash({
        stageNumber: 4,
        stageName: 'GI Guild Quality Seal',
        actor: s4Details.inspector,
        location: s4Details.location,
        timestamp: timestampStr,
        details: s4Details,
        previousHash: s3Hash,
      });

      const s5Details = {
        custodian: `KalaSetu Sovereign Vault Node-${stateAbbr}`,
        status: 'LOCKED_GENUINE_MINTED',
        location: 'National Crafts Registry Gateway',
      };
      const s5Hash = computeStageHash({
        stageNumber: 5,
        stageName: 'Marketplace Vault & Passport Custody',
        actor: s5Details.custodian,
        location: s5Details.location,
        timestamp: timestampStr,
        details: s5Details,
        previousHash: s4Hash,
      });

      const newLedger: StageLedgerEntry[] = [
        {
          stageNumber: 1,
          stageName: 'Ethical Raw Material Sourcing',
          stageNameHi: 'प्राकृतिक कच्चा माल स्रोत',
          actor: s1Details.supplier,
          actorRole: 'Certified Material Cooperative',
          location: s1Details.location,
          timestamp: 'Just Now (Mint Timestamp)',
          details: s1Details,
          hash: s1Hash,
          previousHash: genesisHash,
        },
        {
          stageNumber: 2,
          stageName: 'Natural Dye & Material Processing',
          stageNameHi: 'प्राकृतिक रंगाई एवं शोधन',
          actor: s2Details.processor,
          actorRole: 'Certified Heritage Studio',
          location: s2Details.location,
          timestamp: 'Just Now (Mint Timestamp)',
          details: s2Details,
          hash: s2Hash,
          previousHash: s1Hash,
        },
        {
          stageNumber: 3,
          stageName: 'Master Artisan Handcrafting',
          stageNameHi: 'मास्टर कारीगर हस्तशिल्प निर्माण',
          actor: s3Details.artisan,
          actorRole: 'Verified Master Craftsman',
          location: s3Details.location,
          timestamp: 'Just Now (Mint Timestamp)',
          details: s3Details,
          hash: s3Hash,
          previousHash: s2Hash,
        },
        {
          stageNumber: 4,
          stageName: 'GI Guild Quality Seal',
          stageNameHi: 'जीआई गिल्ड प्रमाणन मुहर',
          actor: s4Details.inspector,
          actorRole: 'Regional GI Quality Inspector',
          location: s4Details.location,
          timestamp: 'Just Now (Mint Timestamp)',
          details: s4Details,
          hash: s4Hash,
          previousHash: s3Hash,
        },
        {
          stageNumber: 5,
          stageName: 'Marketplace Vault & Passport Custody',
          stageNameHi: 'डिजिटल पासपोर्ट अभिरक्षा',
          actor: s5Details.custodian,
          actorRole: 'KalaSetu Sovereign Vault Node',
          location: s5Details.location,
          timestamp: 'Just Now (Mint Timestamp)',
          details: s5Details,
          hash: s5Hash,
          previousHash: s4Hash,
        },
      ];

      // 3. Perform Asymmetric WebCrypto ECDSA P-256 Digital Signature
      const passportSummary = {
        id: newId,
        artisanId: selectedArtisan.id,
        name: mintFormData.name,
        price: mintFormData.price,
        giRegNumber: selectedArtisan.giAuthorizedUserRef?.giRegNumber || 'GI Reg #Official',
        craftHours: mintFormData.craftHours,
        provenanceRootHash: s5Hash,
      };

      const signaturePayload = await signPassport(
        selectedArtisan.id,
        selectedArtisan.fullName,
        passportSummary
      );

      // 4. Record to Supabase PostgreSQL database
      let dbSyncSuccess = false;
      try {
        const dbRes = await mintPassportInDatabase(
          {
            id: newId,
            artisan_id: selectedArtisan.id,
            name: mintFormData.name,
            price: mintFormData.price,
            gi_reg_number: selectedArtisan.giAuthorizedUserRef?.giRegNumber || 'GI Reg #Official',
            craft_hours: mintFormData.craftHours,
            provenance_root_hash: s5Hash,
            passport_status: 'VERIFIED',
            is_revoked: false,
          },
          signaturePayload ? {
            signed_by_artisan_id: signaturePayload.signedByArtisanId,
            algorithm: signaturePayload.algorithm,
            signature_hex: signaturePayload.signatureHex,
            signed_at: signaturePayload.signedAt,
            canonical_payload_hash: signaturePayload.canonicalPayloadHash,
            public_key_jwk: signaturePayload.publicKeyJwk,
          } : undefined
        );
        dbSyncSuccess = dbRes.success;
      } catch (dbErr) {
        console.warn('Database mint sync note (local fallback active):', dbErr);
      }

      // 5. Assemble Complete Product Passport
      const newlyMinted: ArtisanProduct = {
        id: newId,
        isSeed: false,
        isUserCreated: true,
        isDatabaseConfirmed: dbSyncSuccess,
        databaseSyncedAt: dbSyncSuccess ? new Date().toLocaleTimeString() : undefined,
        artisanId: selectedArtisan.id,
        artisanVerificationStatus: 'Verified',
        passportStatus: 'VERIFIED',
        isRevoked: false,
        name: mintFormData.name,
        nameHi: mintFormData.nameHi || mintFormData.name,
        category: mintFormData.category,
        categoryHi: mintFormData.category,
        artisanName: selectedArtisan.fullName,
        artisanNameHi: selectedArtisan.fullNameHi || selectedArtisan.fullName,
        artisanTitle: `${selectedArtisan.craftSpecialization} Master`,
        village: selectedArtisan.village,
        district: selectedArtisan.district,
        state: selectedArtisan.state,
        gpsCoords: {
          lat: 23.5,
          lng: 78.5,
          label: `${selectedArtisan.village} Studio, ${selectedArtisan.state}`,
        },
        giRegNumber: selectedArtisan.giAuthorizedUserRef?.giRegNumber || 'GI Reg #Official',
        giAuthority: selectedArtisan.giAuthorizedUserRef?.certifyingAgency || 'Geographical Indications Registry, Government of India',
        craftHours: mintFormData.craftHours,
        price: mintFormData.price,
        artisanSharePct: mintFormData.artisanSharePct,
        directTips: 0,
        createdAt: new Date().toISOString(),
        materials: mintFormData.rawMaterials.split(',').map((s) => s.trim()),
        description: mintFormData.description,
        descriptionHi: mintFormData.descriptionHi,
        imageThumbnail: mintFormData.imageThumbnail,
        provenanceRootHash: s5Hash,
        evidenceAttachments: pendingEvidence,
        digitalSignature: signaturePayload,
        audioStory: {
          durationSeconds: 40,
          title: `Oral Craft Legacy: ${selectedArtisan.fullName}`,
          transcriptEn: `"Every warp and weft is a testament to our lineage. KalaSetu protects our heritage with cryptographic proof so our hard work cannot be stolen by machine factories."`,
          transcriptHi: `"हमारा शिल्प हमारी पीढ़ियों की साधना है। कलासेतु हमारे पसीने और पहचान को तकनीकी सुरक्षा प्रदान करता है।"`,
        },
        ledger: newLedger,
      };

      onMintProduct(newlyMinted);
      setMintedProduct(newlyMinted);
      setPendingEvidence([]);
    } catch (err: any) {
      console.error('Minting error:', err);
      alert(`Minting failed: ${err?.message || 'Cryptographic signing error'}`);
    } finally {
      setIsMinting(false);
    }
  };

  // Handler for Artisan Registration Submit
  const handleArtisanRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regData.fullName.trim()) return;

    // Mask ID
    const rawId = regData.documentNumber.trim();
    const maskedId = rawId.length > 4 
      ? `${rawId.substring(0, 3)}-XXXX-${rawId.substring(rawId.length - 4)}` 
      : `ID-XXXX-9999`;

    // Compute SHA-256 hash of document
    const docHash = await computeSha256(`${rawId}::${regData.fullName}::${regData.documentType}`);

    const newArtisanId = `art-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`;

    // Sync to PostgreSQL database (PII Safe: private identity evidence not stored in public table)
    try {
      await registerArtisanInDatabase({
        id: newArtisanId,
        fullName: regData.fullName,
        craftSpecialization: regData.craftSpecialization,
        village: regData.village,
        district: regData.district,
        state: regData.state,
        verificationStatus: 'Pending',
      });
    } catch (dbErr) {
      console.warn('Database artisan registration note:', dbErr);
    }

    const newArtisan: ArtisanRecord = {
      id: newArtisanId,
      isSeed: false,
      fullName: regData.fullName,
      fullNameHi: regData.fullNameHi || regData.fullName,
      photoUrl: regData.photoUrl,
      craftSpecialization: regData.craftSpecialization,
      craftSpecializationHi: regData.craftSpecializationHi || regData.craftSpecialization,
      village: regData.village,
      district: regData.district,
      state: regData.state,
      workshopDescription: regData.workshopDescription,
      yearsOfExperience: Number(regData.yearsOfExperience),
      supportingCraftPhotos: [regData.photoUrl],
      privateIdentityEvidence: {
        documentType: regData.documentType,
        documentNumberMasked: maskedId,
        documentHash: docHash,
        verificationNote: regData.verificationNote,
        submittedAt: new Date().toISOString(),
      },
      giAuthorizedUserRef: {
        giRegNumber: regData.giRegNumber,
        authorizedUserNumber: regData.authorizedUserNumber,
        status: regData.giStatus,
        issueDate: '2023-01-15',
        certifyingAgency: regData.certifyingAgency,
      },
      verificationStatus: 'Pending',
      statusReason: 'New artisan application submitted. Awaiting review at Admin Verification Desk.',
      statusUpdatedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    onRegisterArtisan(newArtisan);
    setRegSuccess(true);
    setSelectedArtisanId(newArtisanId);
    setTimeout(() => setRegSuccess(false), 5000);
  };

  // Admin Actions
  const handleAdminVerify = async (artisan: ArtisanRecord) => {
    if (!isAdmin) {
      alert('Administrator Authentication Required: Only authenticated administrators can verify artisan credentials and generate cryptographic key pairs. Please sign in as Admin.');
      return;
    }
    setAdminActionLoading(artisan.id);
    try {
      // 1. Generate WebCrypto ECDSA key pair and store in IndexedDB
      const publicKeyJwk = await generateAndStoreArtisanKeyPair(artisan.id);

      // 2. Sync verified status and public key JWK to PostgreSQL
      try {
        await updateArtisanStatusInDatabase(artisan.id, 'Verified', publicKeyJwk);
      } catch (dbErr) {
        console.warn('Database artisan verify status note:', dbErr);
      }

      // 3. Update status in local state
      await onUpdateArtisanStatus(artisan.id, 'Verified', 'Approved by Admin Authority after validating credentials and generating ECDSA P-256 key pair.');
    } catch (err: any) {
      alert(`Error verifying artisan: ${err?.message}`);
    } finally {
      setAdminActionLoading(null);
    }
  };

  const handleAdminReject = async () => {
    if (!isAdmin) {
      alert('Administrator Authentication Required: Only authenticated administrators can reject artisan applications. Please sign in as Admin.');
      return;
    }
    if (!rejectModalArtisan) return;
    setAdminActionLoading(rejectModalArtisan.id);
    try {
      try {
        await updateArtisanStatusInDatabase(rejectModalArtisan.id, 'Rejected');
      } catch (dbErr) {
        console.warn('Database artisan reject status note:', dbErr);
      }
      await onUpdateArtisanStatus(rejectModalArtisan.id, 'Rejected', rejectionReason);
      setRejectModalArtisan(null);
    } catch (err: any) {
      alert(`Error rejecting artisan: ${err?.message}`);
    } finally {
      setAdminActionLoading(null);
    }
  };

  const handleAdminSuspend = async (artisan: ArtisanRecord) => {
    if (!isAdmin) {
      alert('Administrator Authentication Required: Only authenticated administrators can suspend an artisan identity. Please sign in as Admin.');
      return;
    }
    const reason = prompt(`Enter reason for suspending ${artisan.fullName}:`, 'Under guild investigation for craft authenticity breach');
    if (!reason) return;
    setAdminActionLoading(artisan.id);
    try {
      try {
        await updateArtisanStatusInDatabase(artisan.id, 'Suspended');
      } catch (dbErr) {
        console.warn('Database artisan suspend status note:', dbErr);
      }
      await onUpdateArtisanStatus(artisan.id, 'Suspended', reason);
    } finally {
      setAdminActionLoading(null);
    }
  };

  const filteredArtisans = adminFilter === 'All' 
    ? artisans 
    : artisans.filter((a) => a.verificationStatus === adminFilter);

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in pb-16">
      {/* Studio Header Card */}
      <div className="bg-[#151922] p-6 rounded-3xl border border-[#2A2F3D] shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-100 font-heritage flex items-center gap-2">
              <span>{language === 'en' ? 'Artisan Studio — Cryptographic Trust Engine' : 'कारीगर स्टूडियो — डिजिटल शिल्प संपदा'}</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {language === 'en'
                ? 'Identity verification, authorized-user validation, and ECDSA P-256 digital passport minting.'
                : 'कारीगर पहचान सत्यापन, जीआई अधिकृत उपयोगकर्ता जांच एवं डिजिटल पासपोर्ट मिंटिंग।'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-xl border border-emerald-500/30">
          <ShieldCheck className="w-4 h-4" />
          <span>ECDSA P-256 WebCrypto Active</span>
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 bg-[#12151C] border border-[#2A2F3D] rounded-2xl">
        <button
          onClick={() => setActiveTab('mint')}
          className={`flex-1 min-w-[160px] py-2.5 px-4 rounded-xl text-xs font-bold font-mono transition-all flex items-center justify-center gap-2 ${
            activeTab === 'mint'
              ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20'
              : 'text-slate-400 hover:text-slate-200 hover:bg-[#1A1F2B]'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>{language === 'en' ? '1. Mint Digital Passport' : '1. पासपोर्ट मिंट करें'}</span>
        </button>

        <button
          onClick={() => setActiveTab('register')}
          className={`flex-1 min-w-[160px] py-2.5 px-4 rounded-xl text-xs font-bold font-mono transition-all flex items-center justify-center gap-2 ${
            activeTab === 'register'
              ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20'
              : 'text-slate-400 hover:text-slate-200 hover:bg-[#1A1F2B]'
          }`}
        >
          <UserCheck className="w-4 h-4" />
          <span>{language === 'en' ? '2. Artisan Profile & KYC' : '2. कारीगर पंजीकरण'}</span>
        </button>

        <button
          onClick={() => setActiveTab('admin')}
          className={`flex-1 min-w-[160px] py-2.5 px-4 rounded-xl text-xs font-bold font-mono transition-all flex items-center justify-center gap-2 ${
            activeTab === 'admin'
              ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20'
              : 'text-slate-400 hover:text-slate-200 hover:bg-[#1A1F2B]'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>{language === 'en' ? '3. Admin Verification Desk' : '3. प्रशासनिक सत्यापन डेस्क'}</span>
          {artisans.filter((a) => a.verificationStatus === 'Pending' || a.verificationStatus === 'Under Review').length > 0 && (
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
          )}
        </button>
      </div>

      {/* ========================================================================= */}
      {/* SUB-TAB 1: MINT DIGITAL PASSPORT */}
      {/* ========================================================================= */}
      {activeTab === 'mint' && (
        <div className="space-y-6">
          {/* Artisan Selection Header */}
          <div className="bg-[#151922] p-6 rounded-3xl border border-[#2A2F3D] shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block font-mono">
                  {language === 'en' ? 'Select Authoring Master Artisan' : 'शिल्पकार चुनें'} *
                </label>
                <p className="text-xs text-slate-400 mt-0.5">
                  {language === 'en' 
                    ? 'Only artisans with "Verified" status can cryptographically sign and mint passports.'
                    : 'केवल "Verified" स्थिति वाले कारीगर ही डिजिटल पासपोर्ट मिंट कर सकते हैं।'}
                </p>
              </div>

              <select
                value={selectedArtisanId}
                onChange={(e) => setSelectedArtisanId(e.target.value)}
                className="bg-[#0B0D12] border border-[#2A2F3D] text-slate-200 rounded-xl px-4 py-2 text-xs font-mono focus:border-amber-500/60 outline-none"
              >
                {artisans.map((artisan) => (
                  <option key={artisan.id} value={artisan.id}>
                    {artisan.fullName} — {artisan.verificationStatus.toUpperCase()} ({artisan.village}, {artisan.state})
                  </option>
                ))}
              </select>
            </div>

            {/* Selected Artisan Status Banner */}
            {selectedArtisan && (
              <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                selectedArtisan.verificationStatus === 'Verified'
                  ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-300'
                  : selectedArtisan.verificationStatus === 'Under Review'
                  ? 'bg-sky-950/30 border-sky-500/40 text-sky-300'
                  : selectedArtisan.verificationStatus === 'Pending'
                  ? 'bg-amber-950/30 border-amber-500/40 text-amber-300'
                  : 'bg-rose-950/30 border-rose-500/40 text-rose-300'
              }`}>
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-xl overflow-hidden border border-white/10 shrink-0">
                    <CraftImage
                      src={selectedArtisan.photoUrl}
                      alt={selectedArtisan.fullName}
                      category={selectedArtisan.craftSpecialization}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-white font-heritage">{selectedArtisan.fullName}</h4>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                        selectedArtisan.verificationStatus === 'Verified'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                          : selectedArtisan.verificationStatus === 'Under Review'
                          ? 'bg-sky-500/20 text-sky-400 border border-sky-500/40'
                          : selectedArtisan.verificationStatus === 'Pending'
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                          : 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                      }`}>
                        {selectedArtisan.verificationStatus}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mt-0.5">
                      {selectedArtisan.craftSpecialization} • {selectedArtisan.village}, {selectedArtisan.state} ({selectedArtisan.yearsOfExperience} yrs exp)
                    </p>
                  </div>
                </div>

                {!isArtisanVerified && (
                  <button
                    onClick={() => setActiveTab('admin')}
                    className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold font-mono transition-all flex items-center gap-1.5 shadow-md active:scale-95 shrink-0"
                  >
                    <span>{language === 'en' ? 'Open Admin Desk to Verify' : 'सत्यापित करने के लिए डेस्क खोलें'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Minting Locked Warning Banner if not Verified */}
          {!isArtisanVerified && (
            <div className="bg-amber-950/40 border border-amber-500/50 p-5 rounded-3xl flex items-start gap-4 text-amber-200">
              <AlertTriangle className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
              <div className="text-xs space-y-1">
                <p className="font-bold text-amber-300 font-mono uppercase">
                  {language === 'en' ? 'Minting Restricted: Artisan Not Verified' : 'मिंटिंग प्रतिबंधित: कारीगर सत्यापित नहीं'}
                </p>
                <p className="text-slate-300">
                  {language === 'en'
                    ? `Artisan "${selectedArtisan?.fullName}" currently has status "${selectedArtisan?.verificationStatus}". Under the KalaSetu cryptographic provenance protocol, only verified artisans with provisioned ECDSA P-256 key pairs can authoritatively mint product passports. Please approve this artisan in the Admin Verification Desk first.`
                    : `कारीगर "${selectedArtisan?.fullName}" अभी "${selectedArtisan?.verificationStatus}" स्थिति में हैं। केवल सत्यापित कारीगर ही डिजिटल पासपोर्ट जारी कर सकते हैं।`}
                </p>
                <button
                  onClick={() => setActiveTab('admin')}
                  className="mt-2 text-amber-400 hover:text-amber-300 font-bold underline flex items-center gap-1 font-mono"
                >
                  <span>Go to Admin Verification Desk →</span>
                </button>
              </div>
            </div>
          )}

          {/* Minting Success Banner */}
          {mintedProduct && (
            <div className="bg-gradient-to-r from-emerald-950/80 via-emerald-900/50 to-emerald-950/80 border border-emerald-500/60 p-6 rounded-3xl shadow-2xl emerald-glow animate-fade-in space-y-4">
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-500 text-black flex items-center justify-center font-bold shadow-lg shadow-emerald-500/30 shrink-0">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <div>
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400 block">
                      {t.common.mintSuccess}
                    </span>
                    <h3 className="text-lg font-bold text-white font-heritage mt-0.5">
                      {mintedProduct.name}
                    </h3>
                    <p className="text-xs text-slate-300 font-mono mt-1">
                      Passport ID: <span className="text-amber-400 font-bold">{mintedProduct.id}</span> • {mintedProduct.giRegNumber}
                    </p>
                    <p className="text-[11px] text-slate-400 font-mono mt-0.5 truncate max-w-md">
                      ECDSA Signature: {mintedProduct.digitalSignature?.signatureHex.substring(0, 24)}...
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
                  <RealQRCode
                    productId={mintedProduct.id}
                    productName={mintedProduct.name}
                    artisanName={mintedProduct.artisanName}
                    giRegNumber={mintedProduct.giRegNumber}
                    size={110}
                    showActions={true}
                  />

                  <button
                    onClick={() => onViewPassport(mintedProduct)}
                    className="px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold transition-all flex items-center gap-2 shadow-lg shadow-amber-500/20 active:scale-95"
                  >
                    <span>{language === 'en' ? 'View in Verify Portal' : 'सत्यापन पोर्टल में देखें'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Minting Form */}
          <form onSubmit={handleMintSubmit} className="bg-[#151922] p-6 sm:p-8 rounded-3xl border border-[#2A2F3D] shadow-2xl space-y-6">
            <h3 className="text-base font-bold text-slate-100 font-heritage flex items-center gap-2 border-b border-[#2A2F3D] pb-3">
              <Key className="w-4 h-4 text-amber-400" />
              <span>{language === 'en' ? 'Digital Product Passport Specification' : 'डिजिटल उत्पाद पासपोर्ट विवरण'}</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Product Name EN */}
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5 font-mono uppercase">
                  {language === 'en' ? 'Product Name (English)' : 'उत्पाद का नाम (अंग्रेज़ी)'} *
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  disabled={!isArtisanVerified}
                  value={mintFormData.name}
                  onChange={handleMintInputChange}
                  className="w-full bg-[#0B0D12] border border-[#2A2F3D] focus:border-amber-500/60 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 outline-none disabled:opacity-50"
                />
              </div>

              {/* Product Name HI */}
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5 font-mono uppercase">
                  {language === 'en' ? 'Product Name (Hindi)' : 'उत्पाद का नाम (हिंदी)'}
                </label>
                <input
                  type="text"
                  name="nameHi"
                  disabled={!isArtisanVerified}
                  value={mintFormData.nameHi}
                  onChange={handleMintInputChange}
                  className="w-full bg-[#0B0D12] border border-[#2A2F3D] focus:border-amber-500/60 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 outline-none disabled:opacity-50"
                />
              </div>

              {/* Craft Category */}
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5 font-mono uppercase">
                  {language === 'en' ? 'Craft Category' : 'शिल्प श्रेणी'} *
                </label>
                <select
                  name="category"
                  disabled={!isArtisanVerified}
                  value={mintFormData.category}
                  onChange={handleMintInputChange}
                  className="w-full bg-[#0B0D12] border border-[#2A2F3D] focus:border-amber-500/60 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 outline-none disabled:opacity-50"
                >
                  <option value="Handloom & Traditional Textiles">Handloom & Traditional Textiles (वस्त्र शिल्प)</option>
                  <option value="Heritage Leather Craft">Heritage Leather Craft (चर्म शिल्प)</option>
                  <option value="Natural Wood & Lac Turnery">Natural Wood & Lac Turnery (काष्ठ शिल्प)</option>
                  <option value="Tribal Metallurgy & Lost-Wax Casting">Tribal Metallurgy & Lost-Wax Casting (धातु शिल्प)</option>
                  <option value="Blue Pottery & Traditional Ceramics">Blue Pottery & Traditional Ceramics (मृद्भांड शिल्प)</option>
                  <option value="Stone Carving & Inlay Craft">Stone Carving & Inlay Craft (प्रस्तर शिल्प)</option>
                </select>
              </div>

              {/* Craft Hours */}
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5 font-mono uppercase">
                  {language === 'en' ? 'Craft Hours Dedicated' : 'कुल शिल्प निर्माण घंटे'} *
                </label>
                <input
                  type="number"
                  name="craftHours"
                  min={1}
                  required
                  disabled={!isArtisanVerified}
                  value={mintFormData.craftHours}
                  onChange={handleMintInputChange}
                  className="w-full bg-[#0B0D12] border border-[#2A2F3D] focus:border-amber-500/60 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 outline-none font-mono disabled:opacity-50"
                />
              </div>

              {/* Price & Direct Cut */}
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5 font-mono uppercase">
                  {language === 'en' ? 'Fair-Trade Price (₹) & Direct Cut (%)' : 'उचित मूल्य (₹) एवं कारीगर हिस्सा (%)'} *
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    name="price"
                    min={100}
                    required
                    disabled={!isArtisanVerified}
                    value={mintFormData.price}
                    onChange={handleMintInputChange}
                    placeholder="Price ₹"
                    className="w-full bg-[#0B0D12] border border-[#2A2F3D] focus:border-amber-500/60 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none font-mono disabled:opacity-50"
                  />
                  <input
                    type="number"
                    name="artisanSharePct"
                    min={75}
                    max={95}
                    required
                    disabled={!isArtisanVerified}
                    value={mintFormData.artisanSharePct}
                    onChange={handleMintInputChange}
                    placeholder="% to Artisan"
                    className="w-full bg-[#0B0D12] border border-[#2A2F3D] focus:border-amber-500/60 rounded-xl px-3 py-2 text-xs text-emerald-400 outline-none font-mono font-bold disabled:opacity-50"
                  />
                </div>
              </div>

              {/* Raw Materials */}
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5 font-mono uppercase">
                  {language === 'en' ? 'Verified Raw Materials (Comma Separated)' : 'प्रामाणिक कच्चा माल'} *
                </label>
                <input
                  type="text"
                  name="rawMaterials"
                  required
                  disabled={!isArtisanVerified}
                  value={mintFormData.rawMaterials}
                  onChange={handleMintInputChange}
                  className="w-full bg-[#0B0D12] border border-[#2A2F3D] focus:border-amber-500/60 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 outline-none disabled:opacity-50"
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1.5 font-mono uppercase">
                {language === 'en' ? 'Craft Heritage Description' : 'शिल्प धरोहर विवरण'}
              </label>
              <textarea
                name="description"
                rows={2}
                disabled={!isArtisanVerified}
                value={mintFormData.description}
                onChange={handleMintInputChange}
                className="w-full bg-[#0B0D12] border border-[#2A2F3D] focus:border-amber-500/60 rounded-xl px-3.5 py-2 text-xs text-slate-200 outline-none resize-none disabled:opacity-50"
              />
            </div>

            {/* Evidence Attachments Section */}
            <div className="bg-[#0E1118] p-5 rounded-2xl border border-[#2A2F3D] space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-200 font-mono uppercase flex items-center gap-2">
                    <Upload className="w-3.5 h-3.5 text-amber-400" />
                    <span>Evidence Attachments & Provenance Dossier</span>
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    Attach lab reports, material certificates, or workshop photos. Each file receives a client-side SHA-256 fingerprint.
                  </p>
                </div>

                <span className="text-xs font-mono text-amber-400 font-bold">
                  {pendingEvidence.length} Attached
                </span>
              </div>

              {/* Add Evidence Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  disabled={!isArtisanVerified}
                  value={newEvidenceTitle}
                  onChange={(e) => setNewEvidenceTitle(e.target.value)}
                  placeholder="e.g. Silk Purity Lab Test"
                  className="sm:col-span-2 bg-[#0B0D12] border border-[#2A2F3D] text-xs text-slate-200 rounded-xl px-3 py-2 outline-none disabled:opacity-50"
                />
                <div className="flex items-center gap-2">
                  <select
                    disabled={!isArtisanVerified}
                    value={newEvidenceType}
                    onChange={(e) => setNewEvidenceType(e.target.value as any)}
                    className="bg-[#0B0D12] border border-[#2A2F3D] text-xs text-slate-200 rounded-xl px-2 py-2 outline-none flex-1 disabled:opacity-50"
                  >
                    <option value="CERTIFICATE">Certificate</option>
                    <option value="LAB_REPORT">Lab Report</option>
                    <option value="IMAGE">Workshop Photo</option>
                    <option value="PDF">Dossier PDF</option>
                  </select>
                  <button
                    type="button"
                    disabled={!isArtisanVerified || !newEvidenceTitle.trim() || isAddingEvidence}
                    onClick={handleAddEvidence}
                    className="px-3 py-2 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-bold font-mono hover:bg-amber-500/30 transition-all disabled:opacity-40"
                  >
                    + Add
                  </button>
                </div>
              </div>

              {/* List of Pending Evidence */}
              {pendingEvidence.length > 0 && (
                <div className="space-y-2 pt-2">
                  {pendingEvidence.map((ev) => (
                    <div key={ev.id} className="p-3 bg-[#151922] rounded-xl border border-[#2A2F3D] flex items-center justify-between text-xs font-mono">
                      <div className="flex items-center gap-2 text-slate-300">
                        <span className="px-1.5 py-0.5 rounded text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/20">
                          {ev.fileType}
                        </span>
                        <span className="font-bold">{ev.title}</span>
                        <span className="text-slate-500 text-[10px]">({ev.fileSizeKb} KB)</span>
                      </div>
                      <span className="text-[10px] text-slate-400">
                        SHA-256: {(ev.fileHashSha256 || ev.contentHash || '').substring(0, 16)}...
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Minting Action */}
            <div className="pt-4 border-t border-[#2A2F3D] flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-slate-400 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                <span>
                  {language === 'en'
                    ? 'Signed client-side using WebCrypto ECDSA P-256. Zero external gas fee.'
                    : 'वेबक्रिप्टो ECDSA P-256 द्वारा सुरक्षित।'}
                </span>
              </div>

              <button
                type="submit"
                disabled={isMinting || !isArtisanVerified}
                className={`w-full sm:w-auto px-7 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-amber-500/25 active:scale-95 ${
                  isMinting || !isArtisanVerified ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                {isMinting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                    <span>{language === 'en' ? 'Signing ECDSA P-256 & Minting...' : 'क्रिप्टोग्राफिक हस्ताक्षर जारी...'}</span>
                  </>
                ) : (
                  <>
                    <PlusCircle className="w-4 h-4" />
                    <span>{language === 'en' ? 'Mint Authenticated Passport (ECDSA Signed)' : 'प्रमाणित पासपोर्ट मिंट करें'}</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 2: ARTISAN PROFILE & KYC REGISTRATION */}
      {/* ========================================================================= */}
      {activeTab === 'register' && (
        <div className="space-y-6">
          {regSuccess && (
            <div className="bg-emerald-950/60 border border-emerald-500/60 p-5 rounded-3xl text-emerald-200 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                <div>
                  <h4 className="text-sm font-bold text-white">Artisan Application Submitted Successfully!</h4>
                  <p className="text-xs text-slate-300">
                    Status initialized to <span className="font-mono text-amber-400 font-bold">Pending</span>. Review and verify the artisan in the Admin Verification Desk to enable passport minting.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setActiveTab('admin')}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold font-mono transition-all"
              >
                Go to Admin Desk →
              </button>
            </div>
          )}

          <form onSubmit={handleArtisanRegisterSubmit} className="bg-[#151922] p-6 sm:p-8 rounded-3xl border border-[#2A2F3D] shadow-2xl space-y-6">
            <div className="border-b border-[#2A2F3D] pb-3 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-100 font-heritage flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-amber-400" />
                  <span>{language === 'en' ? 'Artisan Identity Onboarding & Verification Application' : 'कारीगर पहचान पंजीकरण आवेदन'}</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Register artisan credentials, Pehchan/KYC documents, and GI authorized-user references.
                </p>
              </div>

              <span className="text-xs font-mono text-amber-400 bg-amber-500/10 px-3 py-1 rounded-lg border border-amber-500/20">
                Status: Pending Review
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5 font-mono uppercase">Full Name (English) *</label>
                <input
                  type="text"
                  required
                  value={regData.fullName}
                  onChange={(e) => setRegData({ ...regData, fullName: e.target.value })}
                  placeholder="e.g. Bipin Das"
                  className="w-full bg-[#0B0D12] border border-[#2A2F3D] focus:border-amber-500/60 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5 font-mono uppercase">Full Name (Hindi / Regional)</label>
                <input
                  type="text"
                  value={regData.fullNameHi}
                  onChange={(e) => setRegData({ ...regData, fullNameHi: e.target.value })}
                  placeholder="e.g. बिपिन दास"
                  className="w-full bg-[#0B0D12] border border-[#2A2F3D] focus:border-amber-500/60 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5 font-mono uppercase">Artisan Photo URL</label>
                <input
                  type="url"
                  value={regData.photoUrl}
                  onChange={(e) => setRegData({ ...regData, photoUrl: e.target.value })}
                  className="w-full bg-[#0B0D12] border border-[#2A2F3D] focus:border-amber-500/60 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 outline-none font-mono"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5 font-mono uppercase">Years of Craft Experience *</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={regData.yearsOfExperience}
                  onChange={(e) => setRegData({ ...regData, yearsOfExperience: Number(e.target.value) })}
                  className="w-full bg-[#0B0D12] border border-[#2A2F3D] focus:border-amber-500/60 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 outline-none font-mono"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-slate-300 block mb-1.5 font-mono uppercase">Craft Specialization *</label>
                <input
                  type="text"
                  required
                  value={regData.craftSpecialization}
                  onChange={(e) => setRegData({ ...regData, craftSpecialization: e.target.value })}
                  placeholder="e.g. Handloom Silk Brocades"
                  className="w-full bg-[#0B0D12] border border-[#2A2F3D] focus:border-amber-500/60 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5 font-mono uppercase">Village / Town *</label>
                <input
                  type="text"
                  required
                  value={regData.village}
                  onChange={(e) => setRegData({ ...regData, village: e.target.value })}
                  className="w-full bg-[#0B0D12] border border-[#2A2F3D] focus:border-amber-500/60 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5 font-mono uppercase">District & State *</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    value={regData.district}
                    onChange={(e) => setRegData({ ...regData, district: e.target.value })}
                    placeholder="District"
                    className="w-full bg-[#0B0D12] border border-[#2A2F3D] focus:border-amber-500/60 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none"
                  />
                  <input
                    type="text"
                    required
                    value={regData.state}
                    onChange={(e) => setRegData({ ...regData, state: e.target.value })}
                    placeholder="State"
                    className="w-full bg-[#0B0D12] border border-[#2A2F3D] focus:border-amber-500/60 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Workshop Description */}
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1.5 font-mono uppercase">Workshop & Loom Setup Description *</label>
              <textarea
                rows={2}
                required
                value={regData.workshopDescription}
                onChange={(e) => setRegData({ ...regData, workshopDescription: e.target.value })}
                className="w-full bg-[#0B0D12] border border-[#2A2F3D] focus:border-amber-500/60 rounded-xl px-3.5 py-2 text-xs text-slate-200 outline-none resize-none"
              />
            </div>

            {/* Confidential Identity Verification Card */}
            <div className="bg-[#0E1118] p-5 rounded-2xl border border-amber-500/20 space-y-4">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-amber-400" />
                <h4 className="text-xs font-bold text-amber-300 font-mono uppercase">
                  Confidential Identity Verification (Private Evidence)
                </h4>
              </div>

              <div className="bg-amber-500/10 border border-amber-500/20 p-3 rounded-xl text-[11px] text-amber-200/90">
                <span className="font-bold">Privacy Guard:</span> Personal identification numbers and full KYC evidence are stored privately in local client storage and are <strong>NEVER</strong> exposed on public passport pages or public QR routes. Only cryptographic proof hashes are recorded.
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1 font-mono uppercase">Document Type</label>
                  <select
                    value={regData.documentType}
                    onChange={(e) => setRegData({ ...regData, documentType: e.target.value as any })}
                    className="w-full bg-[#0B0D12] border border-[#2A2F3D] text-xs text-slate-200 rounded-xl px-3 py-2 outline-none"
                  >
                    <option value="Artisan Identity Card (Pehchan)">Artisan Identity Card (Pehchan)</option>
                    <option value="Craft Guild State Certificate">Craft Guild State Certificate</option>
                    <option value="Voter ID">Voter ID</option>
                    <option value="Cooperative Membership Record">Cooperative Membership Record</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1 font-mono uppercase">Document Number (Will be Masked)</label>
                  <input
                    type="text"
                    required
                    value={regData.documentNumber}
                    onChange={(e) => setRegData({ ...regData, documentNumber: e.target.value })}
                    placeholder="e.g. WB-BNK-PEHCHAN-4819"
                    className="w-full bg-[#0B0D12] border border-[#2A2F3D] text-xs text-slate-200 rounded-xl px-3 py-2 outline-none font-mono"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-slate-300 block mb-1 font-mono uppercase">Field Verification Notes</label>
                  <input
                    type="text"
                    value={regData.verificationNote}
                    onChange={(e) => setRegData({ ...regData, verificationNote: e.target.value })}
                    className="w-full bg-[#0B0D12] border border-[#2A2F3D] text-xs text-slate-200 rounded-xl px-3 py-2 outline-none"
                  />
                </div>
              </div>
            </div>

            {/* GI Authorized-User Registration Details */}
            <div className="bg-[#0E1118] p-5 rounded-2xl border border-sky-500/20 space-y-4">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-sky-400" />
                <h4 className="text-xs font-bold text-sky-300 font-mono uppercase">
                  Geographical Indication (GI) Authorized-User Details
                </h4>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1 font-mono uppercase">GI Registration Tag #</label>
                  <input
                    type="text"
                    required
                    value={regData.giRegNumber}
                    onChange={(e) => setRegData({ ...regData, giRegNumber: e.target.value })}
                    placeholder="e.g. GI Reg #99"
                    className="w-full bg-[#0B0D12] border border-[#2A2F3D] text-xs text-slate-200 rounded-xl px-3 py-2 outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1 font-mono uppercase">Authorized User # (AU)</label>
                  <input
                    type="text"
                    value={regData.authorizedUserNumber}
                    onChange={(e) => setRegData({ ...regData, authorizedUserNumber: e.target.value })}
                    placeholder="e.g. AU/99/2021/048"
                    className="w-full bg-[#0B0D12] border border-[#2A2F3D] text-xs text-slate-200 rounded-xl px-3 py-2 outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1 font-mono uppercase">GI User Status</label>
                  <select
                    value={regData.giStatus}
                    onChange={(e) => setRegData({ ...regData, giStatus: e.target.value as any })}
                    className="w-full bg-[#0B0D12] border border-[#2A2F3D] text-xs text-slate-200 rounded-xl px-3 py-2 outline-none"
                  >
                    <option value="VERIFIED_USER">Verified Authorized User</option>
                    <option value="PENDING_REGISTRATION">Pending Registration</option>
                    <option value="NOT_APPLIED">Not Applied</option>
                  </select>
                </div>

                <div className="sm:col-span-3">
                  <label className="text-xs font-semibold text-slate-300 block mb-1 font-mono uppercase">Certifying Agency</label>
                  <input
                    type="text"
                    value={regData.certifyingAgency}
                    onChange={(e) => setRegData({ ...regData, certifyingAgency: e.target.value })}
                    className="w-full bg-[#0B0D12] border border-[#2A2F3D] text-xs text-slate-200 rounded-xl px-3 py-2 outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#2A2F3D] flex items-center justify-between">
              <span className="text-xs text-slate-400 font-mono">
                * Submitted records are stored securely in browser persistence.
              </span>

              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold font-mono transition-all flex items-center gap-2 shadow-lg shadow-amber-500/25 active:scale-95"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Submit Artisan Application</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 3: ADMIN VERIFICATION DESK */}
      {/* ========================================================================= */}
      {activeTab === 'admin' && (
        <div className="space-y-6">
          {/* Simulated Authority Disclaimer Banner */}
          <div className="bg-amber-950/40 border border-amber-500/40 p-5 rounded-3xl flex items-start gap-3.5 text-amber-200">
            <Info className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="text-xs space-y-1">
              <p className="font-bold text-amber-300 font-mono uppercase">
                Simulated Local Demo Authority Workflow (Prototype Demo)
              </p>
              <p className="text-slate-300">
                This verification desk demonstrates how a Regional GI Directorate, Handloom Weaver Samiti, or Craft Council audits artisan applications, verifies physical workshop inspections, and generates non-repudiable asymmetric cryptographic key pairs. This is a local application prototype demonstration, not an official government verification portal.
              </p>
            </div>
          </div>

          {/* Status Filter Bar & Session Role Banner */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3 bg-[#12151C] border border-[#2A2F3D] rounded-2xl">
            <div className="flex flex-wrap items-center gap-1.5">
              {(['All', 'Pending', 'Under Review', 'Verified', 'Rejected', 'Suspended'] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setAdminFilter(st)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all ${
                    adminFilter === st
                      ? 'bg-amber-500 text-black shadow-md'
                      : 'bg-[#151922] text-slate-400 border border-[#2A2F3D] hover:text-white'
                  }`}
                >
                  {st} ({st === 'All' ? artisans.length : artisans.filter((a) => a.verificationStatus === st).length})
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 self-end sm:self-auto text-xs">
              {isAdmin ? (
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-mono font-bold text-[10px] flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  AUTHENTICATED ADMIN ({user?.email || 'admin'})
                </span>
              ) : (
                <span className="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 font-mono text-[10px] flex items-center gap-1">
                  <Lock className="w-3 h-3" />
                  GUEST PREVIEW (SIGN IN AS ADMIN TO COMMIT STATUS TO DB)
                </span>
              )}
            </div>
          </div>

          {/* Artisan Cards List */}
          <div className="space-y-4">
            {filteredArtisans.map((artisan) => (
              <div
                key={artisan.id}
                className="bg-[#151922] p-6 rounded-3xl border border-[#2A2F3D] shadow-xl space-y-5"
              >
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#2A2F3D]">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl overflow-hidden border border-white/10 shrink-0">
                      <CraftImage
                        src={artisan.photoUrl}
                        alt={artisan.fullName}
                        category={artisan.craftSpecialization}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <div className="flex items-center gap-2.5">
                        <h4 className="text-base font-bold text-white font-heritage">{artisan.fullName}</h4>
                        {artisan.fullNameHi && (
                          <span className="text-xs text-slate-400 font-heritage font-normal">({artisan.fullNameHi})</span>
                        )}
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${
                          artisan.verificationStatus === 'Verified'
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                            : artisan.verificationStatus === 'Under Review'
                            ? 'bg-sky-500/20 text-sky-400 border border-sky-500/40'
                            : artisan.verificationStatus === 'Pending'
                            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                            : artisan.verificationStatus === 'Rejected'
                            ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                            : 'bg-purple-500/20 text-purple-400 border border-purple-500/40'
                        }`}>
                          {artisan.verificationStatus}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 mt-1">
                        {artisan.craftSpecialization} • {artisan.village}, {artisan.district}, {artisan.state} ({artisan.yearsOfExperience} years active)
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {/* Pending Actions */}
                    {artisan.verificationStatus === 'Pending' && (
                      <>
                        <button
                          disabled={adminActionLoading === artisan.id}
                          onClick={() => onUpdateArtisanStatus(artisan.id, 'Under Review', 'Field officer assigned for workshop and raw material verification.')}
                          className="px-3.5 py-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-500/40 text-sky-300 text-xs font-mono font-bold transition-all flex items-center gap-1.5"
                        >
                          <Clock className="w-3.5 h-3.5" />
                          <span>Set Under Review</span>
                        </button>

                        <button
                          disabled={adminActionLoading === artisan.id}
                          onClick={() => handleAdminVerify(artisan)}
                          className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-mono font-bold transition-all flex items-center gap-1.5 shadow-md"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Verify & Generate ECDSA Keys</span>
                        </button>

                        <button
                          disabled={adminActionLoading === artisan.id}
                          onClick={() => setRejectModalArtisan(artisan)}
                          className="px-3 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 text-xs font-mono font-bold transition-all flex items-center gap-1.5"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </button>
                      </>
                    )}

                    {/* Under Review Actions */}
                    {artisan.verificationStatus === 'Under Review' && (
                      <>
                        <button
                          disabled={adminActionLoading === artisan.id}
                          onClick={() => handleAdminVerify(artisan)}
                          className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-mono font-bold transition-all flex items-center gap-1.5 shadow-md"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Approve & Verify (Generate Keys)</span>
                        </button>

                        <button
                          disabled={adminActionLoading === artisan.id}
                          onClick={() => setRejectModalArtisan(artisan)}
                          className="px-3 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 text-xs font-mono font-bold transition-all flex items-center gap-1.5"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </button>
                      </>
                    )}

                    {/* Verified Actions */}
                    {artisan.verificationStatus === 'Verified' && (
                      <>
                        <button
                          disabled={adminActionLoading === artisan.id}
                          onClick={() => handleAdminSuspend(artisan)}
                          className="px-3 py-2 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/40 text-purple-300 text-xs font-mono font-bold transition-all flex items-center gap-1.5"
                        >
                          <Ban className="w-3.5 h-3.5" />
                          <span>Suspend Artisan</span>
                        </button>

                        <button
                          onClick={() => {
                            setSelectedArtisanId(artisan.id);
                            setActiveTab('mint');
                          }}
                          className="px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-xs font-mono font-bold transition-all flex items-center gap-1.5"
                        >
                          <span>Mint Passport →</span>
                        </button>
                      </>
                    )}

                    {/* Rejected / Suspended Actions */}
                    {(artisan.verificationStatus === 'Rejected' || artisan.verificationStatus === 'Suspended') && (
                      <button
                        disabled={adminActionLoading === artisan.id}
                        onClick={() => onUpdateArtisanStatus(artisan.id, 'Under Review', 'Application reinstated for reconsideration and additional evidence.')}
                        className="px-3.5 py-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-500/40 text-sky-300 text-xs font-mono font-bold transition-all flex items-center gap-1.5"
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>Reinstate to Under Review</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                  {/* Workshop Description */}
                  <div className="bg-[#0B0D12] p-4 rounded-2xl border border-[#2A2F3D] space-y-1.5">
                    <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">
                      Workshop & Loom Infrastructure
                    </span>
                    <p className="text-slate-300 font-sans text-xs leading-relaxed">
                      {artisan.workshopDescription}
                    </p>
                  </div>

                  {/* GI Authorized-User Card */}
                  <div className="bg-[#0B0D12] p-4 rounded-2xl border border-[#2A2F3D] space-y-1.5">
                    <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">
                      GI Registry & Authorized User Ref
                    </span>
                    {artisan.giAuthorizedUserRef ? (
                      <div className="space-y-1 text-slate-300">
                        <div className="flex items-center justify-between">
                          <span className="text-amber-400 font-bold">{artisan.giAuthorizedUserRef.giRegNumber}</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-500/10 text-sky-400 border border-sky-500/20">
                            {artisan.giAuthorizedUserRef.status}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400">
                          AU #: {artisan.giAuthorizedUserRef.authorizedUserNumber || 'Pending Issuance'}
                        </p>
                        <p className="text-[10px] text-slate-500 truncate">
                          Authority: {artisan.giAuthorizedUserRef.certifyingAgency}
                        </p>
                      </div>
                    ) : (
                      <span className="text-slate-500">No GI Authorized User record on file</span>
                    )}
                  </div>

                  {/* Private KYC Evidence (Admin View) */}
                  <div className="bg-[#0B0D12] p-4 rounded-2xl border border-amber-500/20 space-y-1.5 md:col-span-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-amber-400 uppercase font-bold tracking-wider flex items-center gap-1.5">
                        <Lock className="w-3 h-3" />
                        <span>Confidential Verification Record (Never Published on Public Passport)</span>
                      </span>
                      <span className="text-[10px] text-slate-500">
                        Submitted: {new Date(artisan.privateIdentityEvidence?.submittedAt || artisan.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 text-[11px]">
                      <div>
                        <span className="text-slate-500 block text-[10px]">Doc Type:</span>
                        <span className="text-slate-300">{artisan.privateIdentityEvidence?.documentType || 'Identity Dossier'}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[10px]">Masked ID:</span>
                        <span className="text-amber-300 font-bold">{artisan.privateIdentityEvidence?.documentNumberMasked || 'UP-XXX-9999'}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[10px]">Document SHA-256 Hash:</span>
                        <span className="text-slate-400 truncate block">
                          {artisan.privateIdentityEvidence?.documentHash ? `${artisan.privateIdentityEvidence.documentHash.substring(0, 18)}...` : 'Pre-verified'}
                        </span>
                      </div>
                    </div>

                    {artisan.privateIdentityEvidence?.verificationNote && (
                      <p className="text-[11px] text-slate-400 font-sans italic pt-1 border-t border-white/5">
                        &quot;{artisan.privateIdentityEvidence.verificationNote}&quot;
                      </p>
                    )}
                  </div>
                </div>

                {/* Status Update Audit Note */}
                {artisan.statusReason && (
                  <div className="text-[11px] font-mono text-slate-400 bg-[#0B0D12] px-3.5 py-2 rounded-xl border border-white/5 flex items-center justify-between">
                    <span>Audit Decision Note: <strong className="text-slate-300">{artisan.statusReason}</strong></span>
                    {artisan.statusUpdatedAt && (
                      <span className="text-slate-500 text-[10px]">
                        Updated: {new Date(artisan.statusUpdatedAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Rejection Modal with createPortal to prevent clipping/offscreen positioning */}
          {rejectModalArtisan && typeof document !== 'undefined' && createPortal(
            <div className="fixed inset-0 z-[9999] w-screen h-screen flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fade-in" style={{ margin: 0 }}>
              <div className="bg-[#151922] border border-rose-500/40 p-6 rounded-3xl max-w-md w-full max-h-[85vh] overflow-y-auto shadow-2xl space-y-4 my-auto">
                <div className="flex items-center gap-3 text-rose-400">
                  <XCircle className="w-6 h-6" />
                  <h4 className="text-base font-bold text-white font-heritage">
                    Reject Artisan Application
                  </h4>
                </div>

                <p className="text-xs text-slate-300">
                  Provide an official audit rejection justification for <strong>{rejectModalArtisan.fullName}</strong>. This reason will be recorded in the persistent audit trail.
                </p>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1 font-mono uppercase">
                    Audit Rejection Reason *
                  </label>
                  <textarea
                    rows={3}
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    className="w-full bg-[#0B0D12] border border-[#2A2F3D] focus:border-rose-500 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none resize-none font-sans"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    onClick={() => setRejectModalArtisan(null)}
                    disabled={adminActionLoading === rejectModalArtisan.id}
                    className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-mono font-bold hover:bg-slate-700 transition-all disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    onClick={handleAdminReject}
                    disabled={adminActionLoading === rejectModalArtisan.id}
                    className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-mono font-bold transition-all shadow-lg shadow-rose-600/30 flex items-center gap-2 disabled:opacity-50"
                  >
                    {adminActionLoading === rejectModalArtisan.id && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>Confirm Rejection</span>
                  </button>
                </div>
              </div>
            </div>,
            document.body
          )}
        </div>
      )}
    </div>
  );
};
