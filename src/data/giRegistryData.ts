import type { GICraftReference } from '../types';

/**
 * Official Geographical Indications Registry of India Reference Dataset
 * 
 * Sources:
 * - Intellectual Property India (ipindia.gov.in)
 * - Geographical Indications Registry, Chennai
 * 
 * Note on Bastar Dhokra:
 * - Bastar Dhokra Handicraft: GI Registration No. 83 (Applied by Bastar Hastshilp Vikas Samiti).
 * - Bastar Dhokra Logo: Registration No. 387 is a separate graphical certification mark.
 */
export const OFFICIAL_GI_REGISTRY: GICraftReference[] = [
  {
    id: 'gi-99-banaras-sarees',
    giRegistrationNumber: 99,
    craftName: 'Banaras Brocades and Sarees',
    craftNameHi: 'बनारस ब्रोकेड्स एवं साड़ियां',
    category: 'Textiles & Handloom',
    state: 'Uttar Pradesh',
    registrationYear: '2009',
    applicantBody: 'Banaras Bunkar Samiti, Human Welfare Association & Joint Directorate of Industries',
    officialRegistryReference: 'GI Application No. 99, Class 24 & Class 25',
    goodsClass: 'Class 24 (Textile Goods) & Class 25 (Clothing)',
    description:
      'Woven on traditional pit looms with mulberry silk warp and weft, featuring gold and silver brocade (Zari), intricate Kadhwa motifs, and traditional floral jangla designs.',
    authorizedUserCount: 1840,
    sourceUrl: 'https://ipindia.gov.in/girindia/treasures_protected/GI_Appln_No_99.pdf',
    lastRegistryVerificationDate: '2026-10-15',
  },
  {
    id: 'gi-169-kolhapuri-chappal',
    giRegistrationNumber: 169,
    craftName: 'Kolhapuri Chappal',
    craftNameHi: 'कोल्हापुरी चप्पल',
    category: 'Leather Goods & Footwear',
    state: 'Maharashtra & Karnataka (Joint GI across 8 districts)',
    registrationYear: '2019',
    applicantBody: 'Sant Rohidas Leather Industries & Charmakar Dev. Corp. (LIDCOM) & Dr. Babu Jagjeevan Ram Leather Dev. Corp.',
    officialRegistryReference: 'GI Application No. 169, Class 25',
    goodsClass: 'Class 25 (Footwear & Handcrafted Leather Goods)',
    description:
      'Open-toe, hand-crafted leather slippers made from vegetable-tanned buffalo and bull hide, cured with natural myrobalan (harda) and babool bark, stitched with wet leather braided thongs without synthetic glue or metallic nails.',
    authorizedUserCount: 520,
    sourceUrl: 'https://ipindia.gov.in/girindia/treasures_protected/GI_Appln_No_169.pdf',
    lastRegistryVerificationDate: '2026-09-20',
  },
  {
    id: 'gi-23-channapatna-toys',
    giRegistrationNumber: 23,
    craftName: 'Channapatna Toys and Dolls',
    craftNameHi: 'चन्नपटन खिलौने एवं गुड़िया',
    category: 'Handicraft & Wood Turnery',
    state: 'Karnataka',
    registrationYear: '2005',
    applicantBody: 'Karnataka State Handicrafts Development Corporation Ltd. (KSHDC)',
    officialRegistryReference: 'GI Application No. 23, Class 20 & Class 28',
    goodsClass: 'Class 20 (Woodwork) & Class 28 (Toys & Games)',
    description:
      'Hand-turned woodcraft made from seasoned Wrightia tinctoria (Aale-Mara ivory wood), coated with purified tree-lac resin infused with non-toxic natural botanical pigments (turmeric, indigo, kumkum) and friction-burnished with dried talipot palm leaves.',
    authorizedUserCount: 310,
    sourceUrl: 'https://ipindia.gov.in/girindia/treasures_protected/GI_Appln_No_23.pdf',
    lastRegistryVerificationDate: '2026-11-01',
  },
  {
    id: 'gi-83-bastar-dhokra',
    giRegistrationNumber: 83,
    craftName: 'Bastar Dhokra',
    craftNameHi: 'बस्तर ढोकरा धातु शिल्प',
    category: 'Tribal Metallurgy & Bell Metal Handicraft',
    state: 'Chhattisgarh',
    registrationYear: '2008',
    applicantBody: 'Bastar Hastshilp Vikas Samiti & Chhattisgarh Handicrafts Development Board',
    officialRegistryReference: 'GI Application No. 83, Class 6 & Class 21',
    goodsClass: 'Class 6 (Unwrought & Part-Wrought Common Metals) & Class 21 (Household Artifacts)',
    logoRegistrationNumber: 387, // Separate distinct logo registration
    description:
      'Ancient 4,000-year-old lost-wax (cire perdue) non-ferrous bell metal casting using pure wild beeswax threads coiled over anthill clay cores, fired in pit kilns with local sal charcoal. Note: Bastar Dhokra Logo is registered separately under GI No. 387.',
    authorizedUserCount: 245,
    sourceUrl: 'https://ipindia.gov.in/girindia/treasures_protected/GI_Appln_No_83.pdf',
    lastRegistryVerificationDate: '2026-10-28',
  },
];
