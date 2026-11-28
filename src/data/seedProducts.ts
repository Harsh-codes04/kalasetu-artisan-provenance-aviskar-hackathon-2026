import type { ArtisanProduct } from '../types';
import { computeStageHash } from '../utils/crypto';

// Helper to construct a cryptographically linked 5-stage ledger
function createProductLedger(
  productId: string,
  rawMaterialDetails: Record<string, string | number>,
  materialPrepDetails: Record<string, string | number>,
  craftingDetails: Record<string, string | number>,
  guildDetails: Record<string, string | number>,
  marketplaceDetails: Record<string, string | number>
) {
  // Genesis block has zero-padded root hash
  const genesisHash = '0000000000000000000000000000000000000000000000000000000000000000';

  // Stage 1: Ethical Raw Material Sourcing
  const s1Payload = {
    stageNumber: 1,
    stageName: 'Ethical Raw Material Sourcing',
    actor: rawMaterialDetails.supplier as string,
    location: rawMaterialDetails.location as string,
    timestamp: '2026-09-12T09:30:00Z',
    details: { ...rawMaterialDetails, passportRootId: productId },
    previousHash: genesisHash,
  };
  const s1Hash = computeStageHash(s1Payload);

  // Stage 2: Natural Dye / Material Prep
  const s2Payload = {
    stageNumber: 2,
    stageName: 'Natural Dye & Material Processing',
    actor: materialPrepDetails.processor as string,
    location: materialPrepDetails.location as string,
    timestamp: '2026-09-19T14:15:00Z',
    details: materialPrepDetails,
    previousHash: s1Hash,
  };
  const s2Hash = computeStageHash(s2Payload);

  // Stage 3: Master Artisan Handcrafting
  const s3Payload = {
    stageNumber: 3,
    stageName: 'Master Artisan Handcrafting & Weaving',
    actor: craftingDetails.artisan as string,
    location: craftingDetails.location as string,
    timestamp: '2026-10-04T18:00:00Z',
    details: craftingDetails,
    previousHash: s2Hash,
  };
  const s3Hash = computeStageHash(s3Payload);

  // Stage 4: GI Guild Quality Seal
  const s4Payload = {
    stageNumber: 4,
    stageName: 'GI Guild Quality & Hologram Seal',
    actor: guildDetails.inspector as string,
    location: guildDetails.location as string,
    timestamp: '2026-10-18T11:45:00Z',
    details: guildDetails,
    previousHash: s3Hash,
  };
  const s4Hash = computeStageHash(s4Payload);

  // Stage 5: Marketplace Custody
  const s5Payload = {
    stageNumber: 5,
    stageName: 'Marketplace Vault & Passport Custody',
    actor: marketplaceDetails.custodian as string,
    location: marketplaceDetails.location as string,
    timestamp: '2026-10-24T16:20:00Z',
    details: marketplaceDetails,
    previousHash: s4Hash,
  };
  const s5Hash = computeStageHash(s5Payload);

  return [
    {
      stageNumber: 1,
      stageName: 'Ethical Raw Material Sourcing',
      stageNameHi: 'प्राकृतिक कच्चा माल स्रोत',
      actor: rawMaterialDetails.supplier as string,
      actorRole: 'Certified Sericulture & Material Collective',
      location: rawMaterialDetails.location as string,
      timestamp: '12 Sep 2026, 09:30 IST',
      details: rawMaterialDetails,
      hash: s1Hash,
      previousHash: genesisHash,
    },
    {
      stageNumber: 2,
      stageName: 'Natural Dye & Material Preparation',
      stageNameHi: 'प्राकृतिक रंगाई एवं सामग्री शोधन',
      actor: materialPrepDetails.processor as string,
      actorRole: 'Organic Processing & Heritage Tannery',
      location: materialPrepDetails.location as string,
      timestamp: '19 Sep 2026, 14:15 IST',
      details: materialPrepDetails,
      hash: s2Hash,
      previousHash: s1Hash,
    },
    {
      stageNumber: 3,
      stageName: 'Master Artisan Handcrafting',
      stageNameHi: 'मास्टर कारीगर हस्तशिल्प निर्माण',
      actor: craftingDetails.artisan as string,
      actorRole: 'Master Craftsman & National Merit Awardee',
      location: craftingDetails.location as string,
      timestamp: '04 Oct 2026, 18:00 IST',
      details: craftingDetails,
      hash: s3Hash,
      previousHash: s2Hash,
    },
    {
      stageNumber: 4,
      stageName: 'GI Guild Quality Seal & Forensic Test',
      stageNameHi: 'जीआई गिल्ड प्रमाणन एवं गुणवत्ता मुहर',
      actor: guildDetails.inspector as string,
      actorRole: 'GI Board Verification Officer',
      location: guildDetails.location as string,
      timestamp: '18 Oct 2026, 11:45 IST',
      details: guildDetails,
      hash: s4Hash,
      previousHash: s3Hash,
    },
    {
      stageNumber: 5,
      stageName: 'Marketplace Custody & Cryptographic Passport',
      stageNameHi: 'डिजिटल पासपोर्ट एवं बाज़ार अभिरक्षा',
      actor: marketplaceDetails.custodian as string,
      actorRole: 'KalaSetu Decentralized Gateway Node',
      location: marketplaceDetails.location as string,
      timestamp: '24 Oct 2026, 16:20 IST',
      details: marketplaceDetails,
      hash: s5Hash,
      previousHash: s4Hash,
    },
  ];
}

const vnsLedger = createProductLedger(
  'KS-VNS-2026-001',
  {
    supplier: 'Ganga Silk Growers Cooperative',
    batchNumber: 'SILK-VNS-BATCH-892',
    yarnGrade: 'Grade A Mulberry Silk (20/22 denier)',
    location: 'Varanasi Sericulture Cluster, UP',
  },
  {
    processor: 'Madanpura Organic Herbal Dyes',
    colorSource: 'Natural Madder Root & Turmeric Infusion',
    waterTest: 'Zero Heavy Chemical Residue Test Passed',
    location: 'Madanpura Dye House, Varanasi',
  },
  {
    artisan: 'Rameshwar Prasad & Family',
    loomType: 'Traditional Throw-Shuttle Wooden Pit Loom',
    warpCount: '12,000 threads',
    weftMotif: 'Kadhwa Gold Jangla Pattern',
    location: 'House 42, Weavers Lane, Madanpura',
  },
  {
    inspector: 'Varanasi Bunkar Sansthan & GI Cell',
    giCertificate: 'GI-TEXTILE-IND-2026-0099',
    opticalMicroscopyScore: '99.4% Hand-Tension Variance Genuine',
    location: 'Trade Facilitation Centre, Chowkaghat, Varanasi',
  },
  {
    custodian: 'KalaSetu Sovereign Vault Node-1',
    escrowAddress: '0x71C...B49F',
    smartContractState: 'LOCKED_GENUINE',
    location: 'National Crafts Registry, New Delhi',
  }
);

const klpLedger = createProductLedger(
  'KS-KLP-2026-002',
  {
    supplier: 'Sahyadri Organic Livestock Grazing Coop',
    hideQuality: 'Ethically Sourced Buffalo Hide',
    tanningAgent: 'Acacia Arabica (Babool) & Terminalia Chebula (Harda)',
    location: 'Kolhapur Tanning Hamlet, Maharashtra',
  },
  {
    processor: 'Subhash Nagar Heritage Tannery',
    curingProcess: 'Herb & Bark Infusion Pit Curing (45 Days)',
    chemicalTesting: '100% Chrome-Free (Cr-VI < 0.1 ppm)',
    location: 'Subhash Nagar, Kolhapur',
  },
  {
    artisan: 'Tukaram Kamble',
    stitchPattern: 'Single-Cord Twisted Sinew Stitch',
    soleAssembly: 'Layered Buffalo Leather with Hand-Punched Wooden Nails',
    location: 'Workshop 4, Subhash Nagar, Kolhapur',
  },
  {
    inspector: 'Kolhapur Leather Goods GI Inspection Unit',
    giCertificate: 'GI-LEATHER-MH-2026-0169',
    flexibilityDurabilityScore: 'Grade AA (Surpasses BIS 15844 Standards)',
    location: 'LIDCOM Testing Center, Kolhapur',
  },
  {
    custodian: 'KalaSetu Sovereign Vault Node-2',
    escrowAddress: '0x94D...12A8',
    smartContractState: 'LOCKED_GENUINE',
    location: 'National Crafts Registry, New Delhi',
  }
);

const cptLedger = createProductLedger(
  'KS-CPT-2026-003',
  {
    supplier: 'Cauvery Basin Forest Sustainable Wood Coop',
    woodSpecies: 'Wrightia Tinctoria (Aale-Mara)',
    moistureContent: 'Seasoned to 9.2% equilibrium',
    location: 'Ramanagara Sustainable Forestry Depo',
  },
  {
    processor: 'Channapatna Lacquer Collective',
    resinType: 'Purified Seedlac with Indigo & Curcumin Extract',
    nonToxicAssurance: 'EN-71 / ISO 8124 Food Contact Safe',
    location: 'Bava Nagar Guild Studio, Channapatna',
  },
  {
    artisan: 'Zareena Begum',
    toolingMethod: 'Foot-Treadle & Motorized Precision Wood Lathe',
    polishingMedia: 'Dried Talipot Palm Leaf Friction Burnish',
    location: 'Workshop 18, Toy Colony, Channapatna',
  },
  {
    inspector: 'Karnataka State Handicrafts Dev Corp (KSHDC)',
    giCertificate: 'GI-CRAFT-KA-2026-0023',
    leadContentTest: '0.00 ppm (Heavy Metal Undetected)',
    location: 'Channapatna Crafts Testing Center',
  },
  {
    custodian: 'KalaSetu Sovereign Vault Node-3',
    escrowAddress: '0x33A...7F01',
    smartContractState: 'LOCKED_GENUINE',
    location: 'National Crafts Registry, New Delhi',
  }
);

const bstLedger = createProductLedger(
  'KS-BST-2026-004',
  {
    supplier: 'Bastar Forest Bee Honey & Wax Gatherers',
    waxType: 'Forest Wild Beeswax & Dammar Sal Resin',
    claySource: 'Bastar Forest Anthill Clay Bed',
    location: 'Kondagaon Forest Range, Bastar',
  },
  {
    processor: 'Dokra Ghadwa Artisan Cooperative',
    alloyComposition: '78% Copper, 20% Tin, 2% Zinc Bell Metal',
    cruciblePrep: 'Hand-Moulded Rice Husk & Clay Furnace',
    location: 'Kondagaon Metallurgy Hamlet, Bastar',
  },
  {
    artisan: 'Sukhlal Baghel & Family',
    coilingMethod: 'Hand-Pulled 0.8mm Beeswax Cord Threading',
    firingTemperature: '1,120°C Pit Fire with Sal Charcoal',
    location: 'Ghadwa Basti, Kondagaon, Bastar',
  },
  {
    inspector: 'Chhattisgarh Tribal Craft Council & GI Cell',
    giCertificate: 'GI-METALLURGY-CG-2026-0083',
    spectrometryGrade: 'Authentic Bastar Bell-Metal Ratio Confirmed',
    location: 'Jagdalpur Tribal Handicraft Evaluation Center',
  },
  {
    custodian: 'KalaSetu Sovereign Vault Node-4',
    escrowAddress: '0x18F...AA39',
    smartContractState: 'LOCKED_GENUINE',
    location: 'National Crafts Registry, New Delhi',
  }
);

export const SEED_PRODUCTS: ArtisanProduct[] = [
  {
    id: 'KS-VNS-2026-001',
    isSeed: true,
    artisanId: 'art-rameshwar-vns',
    artisanVerificationStatus: 'Verified',
    passportStatus: 'VERIFIED',
    isRevoked: false,
    provenanceRootHash: vnsLedger[4].hash,
    name: 'Kashi Handloom Banarasi Katan Silk Saree',
    nameHi: 'काशी हथकरघा बनारसी कतान सिल्क साड़ी',
    category: 'Handloom & Traditional Textiles',
    categoryHi: 'हथकरघा एवं पारंपरिक वस्त्र',
    artisanName: 'Rameshwar Prasad',
    artisanNameHi: 'रामेश्वर प्रसाद',
    artisanTitle: '4th-Gen Master Pit-Loom Weaver',
    village: 'Madanpura',
    district: 'Varanasi',
    state: 'Uttar Pradesh',
    gpsCoords: {
      lat: 25.3025,
      lng: 83.0035,
      label: 'Madanpura Weavers Quarter, Varanasi',
    },
    giRegNumber: 'GI Reg #99',
    giAuthority: 'Geographical Indications Registry, Government of India (Silk & Textiles - GI #99)',
    craftHours: 144,
    price: 18500,
    artisanSharePct: 82,
    directTips: 0,
    materials: ['100% Pure Mulberry Silk Warp & Weft', 'Authentic Electroplated Gold Zari (Roopa-Sona)'],
    description:
      'Woven on traditional wooden pit looms with authentic kadhwa motifs representing the heritage floral jangla patterns of ancient Kashi.',
    descriptionHi:
      'प्राचीन काशी के पारंपरिक जंगला पुष्प रूपांकनों से सुसज्जित, पारंपरिक गड्ढा हथकरघे पर विशुद्ध शहतूत रेशम और सुनहरी ज़री से हस्तनिर्मित।',
    imageThumbnail: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80',
    audioStory: {
      durationSeconds: 48,
      title: 'Echoes of the Madanpura Loom: Rameshwar Speaks',
      transcriptEn:
        '"For four generations, my family has woken before dawn to hear the rhythmic click-clack of the pit loom. Every single flower in this sari takes 40 meticulous hand movements. When you wear this, you are wearing 144 hours of our ancestral prayer."',
      transcriptHi:
        '"चार पीढ़ियों से हमारा परिवार भोर में हथकरघे की खनक के साथ जागता है। इस साड़ी का हर फूल हाथ के 40 सूक्ष्म आंदोलनों से बनता है। इसे पहनते हुए आप हमारे पुरखों की 144 घंटों की साधना धारण करते हैं।"',
    },
    evidenceAttachments: [
      {
        id: 'ev-vns-001',
        title: 'Varanasi Weavers Guild GI Inspection Certificate',
        titleHi: 'वाराणसी बुनकर गिल्ड जीआई निरीक्षण प्रमाण पत्र',
        fileType: 'CERTIFICATE',
        fileName: 'GI-VNS-Katan-Guild-Seal.pdf',
        fileHashSha256: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
        fileSizeKb: 342,
        uploadedAt: '2026-10-18T11:45:00Z',
        stageNumber: 4,
        verifiedByNode: 'Node-1 (Varanasi GI Inspection Cell)',
      },
      {
        id: 'ev-vns-002',
        title: 'Pure Mulberry Silk Fiber Microscopy & Density Report',
        titleHi: 'शुद्ध शहतूत रेशम रेशा सूक्ष्मदर्शी एवं घनत्व रिपोर्ट',
        fileType: 'LAB_REPORT',
        fileName: 'Silk-Purity-Chromatography-Report.pdf',
        fileHashSha256: '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8',
        fileSizeKb: 512,
        uploadedAt: '2026-09-19T14:15:00Z',
        stageNumber: 2,
        verifiedByNode: 'Central Silk Board Testing Lab, Varanasi',
      },
      {
        id: 'ev-vns-003',
        title: 'Master Loom Kadhwa Weaving High-Res Workshop Photo',
        titleHi: 'मास्टर लूम कढ़वा बुनाई कार्यशाला छायाचित्र',
        fileType: 'IMAGE',
        fileName: 'pitloom-kadhwa-in-situ.jpg',
        fileHashSha256: '4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a',
        fileSizeKb: 890,
        uploadedAt: '2026-10-04T18:00:00Z',
        stageNumber: 3,
        previewUrl: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80',
      },
    ],
    digitalSignature: {
      signatureHex: '3618d4760fa138ce16e4caf0d94dd6d75cd85e16e35b45a5adb52e6bd3f9a10e319d79aec7623e7d4f270805f980774ed95b713e6f56711f0bd5fac93f97dc43',
      signedByArtisanId: 'art-rameshwar-vns',
      artisanName: 'Rameshwar Prasad',
      algorithm: 'ECDSA-P256-SHA256',
      signedAt: '2026-10-24T16:25:00Z',
      canonicalPayloadHash: 'c45969c03bbd9924d6b45a96e571224924fef5da51c0a5c305cfd19b69c1605b',
      publicKeyJwk: {
        key_ops: ['verify'],
        ext: true,
        kty: 'EC',
        x: 'daQm3W-W4FV4xcZsn9RON5hMg1bqN0cDFv3Po65byeM',
        y: 'hfWM_N14nlJO0A12HfSJ--e1E8rdEU98z753T9SYo4w',
        crv: 'P-256',
      },
    },
    ledger: vnsLedger,
  },
  {
    id: 'KS-KLP-2026-002',
    isSeed: true,
    artisanId: 'art-tukaram-klp',
    artisanVerificationStatus: 'Verified',
    passportStatus: 'VERIFIED',
    isRevoked: false,
    provenanceRootHash: klpLedger[4].hash,
    name: 'Authentic Kolhapuri Hand-Stitched Vegetable-Tanned Chappal',
    nameHi: 'पारंपरिक कोल्हापुरी हस्त-सिलाई वनस्पति चप्पल',
    category: 'Heritage Leather Craft',
    categoryHi: 'पारंपरिक चर्म शिल्प',
    artisanName: 'Tukaram Kamble',
    artisanNameHi: 'तुकाराम कांबळे',
    artisanTitle: 'Master Cobbler & Kolhapur Guild Elder',
    village: 'Subhash Nagar',
    district: 'Kolhapur',
    state: 'Maharashtra',
    gpsCoords: {
      lat: 16.705,
      lng: 74.2433,
      label: 'Subhash Nagar Artisan Hub, Kolhapur',
    },
    giRegNumber: 'GI Reg #169',
    giAuthority: 'GI Registry of India (Leather & Footwear Division - GI #169)',
    craftHours: 48,
    price: 3200,
    artisanSharePct: 85,
    directTips: 0,
    materials: ['Naturally Tanned Buffalo Leather', 'Babool Bark & Harda Extracts', 'Braided Leather Cords'],
    description:
      'Crafted with heritage open-flame sole punching and braided leather sinew stitching without single synthetic adhesive or iron nail.',
    descriptionHi:
      'बिना किसी कृत्रिम गोंद या लोहे की कील के, बबूल की छाल और हरड़ से प्राकृतिक रूप से पकाई गई चमड़े पर हाथों से गूंथी गई विशुद्ध कोल्हापुरी।',
    imageThumbnail: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80',
    audioStory: {
      durationSeconds: 42,
      title: 'The Resonance of Kolhapuri Leather: Tukaram’s Creed',
      transcriptEn:
        '"A factory machine stamps out a thousand plastic soles an hour. But our leather is cured for six weeks in medicinal herbs and stitched with wet leather cords that dry tighter than steel. KalaSetu ensures our sweat is respected, not stolen."',
      transcriptHi:
        '"फैक्टरी की मशीनें एक घंटे में हज़ार प्लास्टिक के जूते निकालती हैं। पर हमारा चमड़ा औषधीय जड़ी-बूटियों में 6 सप्ताह तक पकता है और गीले चमड़े के धागों से सिला जाता है। कलासेतु हमारे पसीने का सम्मान करता है।"',
    },
    evidenceAttachments: [
      {
        id: 'ev-klp-001',
        title: 'Zero Hexavalent Chromium (Cr-VI) Toxic Chemical Certificate',
        titleHi: 'शून्य हेक्सावेलेंट क्रोमियम गैर-विषाक्त प्रमाण पत्र',
        fileType: 'LAB_REPORT',
        fileName: 'LIDCOM-Chrome-Free-Spectrometry.pdf',
        fileHashSha256: 'ef2d127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe39d',
        fileSizeKb: 420,
        uploadedAt: '2026-09-19T14:15:00Z',
        stageNumber: 2,
        verifiedByNode: 'LIDCOM Testing Center, Kolhapur',
      },
      {
        id: 'ev-klp-002',
        title: 'GI Registry Authorized User Certificate & Stitch Audit',
        titleHi: 'जीआई अधिकृत उपयोगकर्ता प्रमाण पत्र एवं सिलाई निरीक्षण',
        fileType: 'CERTIFICATE',
        fileName: 'GI-Kolhapuri-AU-169-2022-104.pdf',
        fileHashSha256: 'ca978112ca1bbdcafac231b39a23dc4da78608141966ccd0fee36b1cb6b1660d',
        fileSizeKb: 298,
        uploadedAt: '2026-10-18T11:45:00Z',
        stageNumber: 4,
        verifiedByNode: 'Kolhapur Leather Goods GI Inspection Unit',
      },
    ],
    digitalSignature: {
      signatureHex: '05f967f660b447589fb86bd7687b966825b91a850d2934a49d8d9881518526d2f50dfb2cc90d9942bd38b17f37287df6da712f92801b9544f6ff40ae9d4ee84f',
      signedByArtisanId: 'art-tukaram-klp',
      artisanName: 'Tukaram Kamble',
      algorithm: 'ECDSA-P256-SHA256',
      signedAt: '2026-10-24T16:25:00Z',
      canonicalPayloadHash: '1813c09ffe7e82ff9b7fbe32350bdb84940ade2d5dc711df3839f2ed9ffe0e3c',
      publicKeyJwk: {
        key_ops: ['verify'],
        ext: true,
        kty: 'EC',
        x: 'i4yAyKixSAXMtG1E9KeP0pR_qiIJnB-CyktXCvGGSQs',
        y: 'x2sro5TjAXo5qwZEhkY7dbnk6bzAEnIkddEdEWUIvAE',
        crv: 'P-256',
      },
    },
    ledger: klpLedger,
  },
  {
    id: 'KS-CPT-2026-003',
    isSeed: true,
    artisanId: 'art-zareena-cpt',
    artisanVerificationStatus: 'Verified',
    passportStatus: 'VERIFIED',
    isRevoked: false,
    provenanceRootHash: cptLedger[4].hash,
    name: 'Channapatna Lacquerware Ivory-Wood Royal Chess Set',
    nameHi: 'चन्नपटन लाखा-काष्ठ राजसी शतरंज सेट',
    category: 'Non-Toxic Lacquer Woodcraft',
    categoryHi: 'पर्यावरण-अनुकूल लाखा-काष्ठ शिल्प',
    artisanName: 'Zareena Begum',
    artisanNameHi: 'ज़रीना बेगम',
    artisanTitle: 'National Award-Winning Toy Artisan',
    village: 'Channapatna',
    district: 'Ramanagara',
    state: 'Karnataka',
    gpsCoords: {
      lat: 12.6518,
      lng: 77.2089,
      label: 'Toy Town Artisan Colony, Channapatna',
    },
    giRegNumber: 'GI Reg #23',
    giAuthority: 'GI Registry of India (Handicrafts of Karnataka - GI #23)',
    craftHours: 62,
    price: 4800,
    artisanSharePct: 80,
    directTips: 0,
    materials: ['Aale-Mara (Wrightia Tinctoria Ivory Wood)', 'Natural Lac Resin', 'Indigo & Turmeric Pigments'],
    description:
      'Turned on lathe with botanical lac application polished using wild talipot palm leaves for safe, non-toxic, mirror-gloss royal figures.',
    descriptionHi:
      'आले-मारा की नरम लकड़ी पर हस्तचालित खराद और ताड़ के पत्तों की प्राकृतिक पॉलिश से तैयार, बाल-सुरक्षित एवं प्राकृतिक रंगों से सुसज्जित राजसी शतरंज।',
    imageThumbnail: 'https://images.unsplash.com/photo-1529699211952-734e80c4d42b?auto=format&fit=crop&w=800&q=80',
    audioStory: {
      durationSeconds: 38,
      title: 'Colors of the Toy Town: Zareena’s Craft',
      transcriptEn:
        '"Children put our toys in their mouths, so we only use turmeric, indigo, and kumkum dissolved in natural tree lac. Every piece is shaped by eye and fingertip touch. KalaSetu protects our heritage from toxic plastic counterfeits."',
      transcriptHi:
        '"बच्चे इन खिलौनों से खेलते हैं, इसलिए हम केवल हल्दी, नील और कुमकुम जैसे प्राकृतिक रंगों का प्रयोग करते हैं। हर मोहरा उंगलियों के स्पर्श से तराशा जाता है। कलासेतु हमें प्लास्टिक की मिलावट से बचाता है।"',
    },
    evidenceAttachments: [
      {
        id: 'ev-cpt-001',
        title: 'EN-71 / ISO 8124 Heavy Metal Safety & Lead-Free Test',
        titleHi: 'ईएन-71 सीसा-मुक्त एवं गैर-विषाक्त खिलौना परीक्षण',
        fileType: 'LAB_REPORT',
        fileName: 'Toy-Safety-EN71-ZeroLead.pdf',
        fileHashSha256: '4e07408562bedb8b60ce05c1decfe3ad16b72230967de01f640b7e4729b49fce',
        fileSizeKb: 388,
        uploadedAt: '2026-10-18T11:45:00Z',
        stageNumber: 4,
        verifiedByNode: 'Karnataka State Handicrafts Dev Corp (KSHDC)',
      },
    ],
    digitalSignature: {
      signatureHex: '5b1141a8e10787137d10f828dc022c3beae352eebf0bf7a4492d148652ff63e5eb77de552c2c811ef5117553d54ae0716eec226b111c6918fb6555a7d39409e3',
      signedByArtisanId: 'art-zareena-cpt',
      artisanName: 'Zareena Begum',
      algorithm: 'ECDSA-P256-SHA256',
      signedAt: '2026-10-24T16:25:00Z',
      canonicalPayloadHash: '92951976bc295ab7719bc079d218fe93aff2be48ddafb82858930514278cebf9',
      publicKeyJwk: {
        key_ops: ['verify'],
        ext: true,
        kty: 'EC',
        x: 'lWpQsVFAkD-9Y3z_xshDGQpgU85dnxPPW24i59_8LIs',
        y: 'kc1WrkWKXaaeL-r_4HEDULT5y-Cl6XG0URk0ySG2zz4',
        crv: 'P-256',
      },
    },
    ledger: cptLedger,
  },
  {
    id: 'KS-BST-2026-004',
    isSeed: true,
    artisanId: 'art-sukhlal-bst',
    artisanVerificationStatus: 'Verified',
    passportStatus: 'VERIFIED',
    isRevoked: false,
    provenanceRootHash: bstLedger[4].hash,
    name: 'Bastar Dokra Lost-Wax Bell Metal Tribal Sculpture',
    nameHi: 'बस्तर ढोकरा लुप्त-मोम कांस्य जनजातीय शिल्प',
    category: 'Tribal Metallurgy & Lost-Wax Casting',
    categoryHi: 'जनजातीय धातु शिल्प एवं ढलाई',
    artisanName: 'Sukhlal Baghel',
    artisanNameHi: 'सुखलाल बघेल',
    artisanTitle: 'National Shilp Guru & Dokra Master',
    village: 'Kondagaon',
    district: 'Bastar',
    state: 'Chhattisgarh',
    gpsCoords: {
      lat: 19.598,
      lng: 81.671,
      label: 'Ghadwa Artisan Basti, Kondagaon, Bastar',
    },
    giRegNumber: 'GI Reg #83',
    giAuthority: 'GI Registry of India (Handicrafts of Chhattisgarh - GI #83; Certification Mark Logo #387)',
    craftHours: 96,
    price: 6500,
    artisanSharePct: 84,
    directTips: 0,
    materials: ['Recycled Bell Metal (Bronze & Brass Alloy)', 'Natural Beeswax Filigree', 'Termite Hill Clay Mould'],
    description:
      'Ancient 4,000-year-old Indus Valley lost-wax process hand-coiled with pure beeswax wires and fired in open pit kilns with local sal wood.',
    descriptionHi:
      'सिंधु घाटी की 4000 वर्ष पुरानी लुप्त-मोम तकनीक से निर्मित, मधुमक्खी के मोम के महीन तारों और दीमक की मिट्टी के सांचे में ढली अनूठी ढोकरा मूर्ति।',
    imageThumbnail: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80',
    audioStory: {
      durationSeconds: 52,
      title: 'Songs of the Bastar Kiln: Sukhlal’s Voice',
      transcriptEn:
        '"Each Dokra piece is born only once. Because the clay mould is shattered to reveal the molten metal, no two sculptures in the entire world can ever be identical. When big factories replicate our sacred deities with machine casting, they destroy our soul. KalaSetu is our shield."',
      transcriptHi:
        '"ढोकरा का हर काम दुनिया में सिर्फ एक बार जन्म लेता है। मिट्टी का सांचा टूट जाता है, इसलिए कोई भी दो मूर्तियां कभी एक जैसी नहीं हो सकतीं। जब मशीनें हमारे पवित्र शिल्प की नकल करती हैं, तो हमारी आत्मा पर वार होता है। कलासेतु हमारा सुरक्षा कवच है।"',
    },
    evidenceAttachments: [
      {
        id: 'ev-bst-001',
        title: 'Tribal Craft Metallurgy Spectrometry Assay (78% Cu / 20% Sn)',
        titleHi: 'जनजातीय धातु विज्ञान स्पेक्ट्रोमेट्री परीक्षण रिपोर्ट',
        fileType: 'LAB_REPORT',
        fileName: 'Bastar-Dokra-Alloy-Assay.pdf',
        fileHashSha256: 'c7f2127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe88c',
        fileSizeKb: 610,
        uploadedAt: '2026-10-18T11:45:00Z',
        stageNumber: 4,
        verifiedByNode: 'Jagdalpur Tribal Handicraft Evaluation Center',
      },
      {
        id: 'ev-bst-002',
        title: 'National Shilp Guru Award Technique Dossier',
        titleHi: 'राष्ट्रीय शिल्प गुरु पुरस्कार तकनीक दस्तावेज़',
        fileType: 'CERTIFICATE',
        fileName: 'Shilp-Guru-LostWax-Confirmation.pdf',
        fileHashSha256: '4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a',
        fileSizeKb: 450,
        uploadedAt: '2026-10-04T18:00:00Z',
        stageNumber: 3,
        verifiedByNode: 'Development Commissioner (Handicrafts), New Delhi',
      },
    ],
    digitalSignature: {
      signatureHex: '37c55e2a2708ab78bc7085786bd44320cbb702fbc4d537e99172636ad4e314a688d402ae87ae10a608cfef2c7600225a2ce3e6205661a940b325c7e61c75e8e4',
      signedByArtisanId: 'art-sukhlal-bst',
      artisanName: 'Sukhlal Baghel',
      algorithm: 'ECDSA-P256-SHA256',
      signedAt: '2026-10-24T16:25:00Z',
      canonicalPayloadHash: 'bb2075a96f45da8b71a392de9a6901e6c3aba58b59823e2858f20e32daf03948',
      publicKeyJwk: {
        key_ops: ['verify'],
        ext: true,
        kty: 'EC',
        x: 'kS7ecHeOjd5ZrQGDrFAVXahcxB5a5kRl4U-UAoJlaHM',
        y: 'IbWfeA3ZtGC3fM0ny_RwbhWKU3nZLXQHS6bXKgNJm8o',
        crv: 'P-256',
      },
    },
    ledger: bstLedger,
  },
];
