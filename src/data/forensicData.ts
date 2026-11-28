import type { ForensicSpecimen } from '../types';

export const FORENSIC_SPECIMENS: ForensicSpecimen[] = [
  {
    id: 'specimen-01-authentic',
    name: 'Authentic Kashi Handloom Silk Macro Inspection',
    nameHi: 'प्रामाणिक काशी हथकरघा सिल्क सूक्ष्म विश्लेषण',
    type: 'genuine',
    sourceTag: 'Varanasi Master Loom Specimen (400x Optical Micrograph)',
    imageUrl: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80',
    overallScore: 98.6,
    verdict: 'GENUINE_HANDCRAFT',
    verdictTitle: '100% Verified Human Handcraft',
    verdictTitleHi: 'शत्-प्रतिशत प्रमाणित मानव हस्तशिल्प',
    keyFinding: 'Natural human micro-tension variance detected: 14.2% organic weave pitch variance characteristic of artisanal pit-loom weaving.',
    keyFindingHi: 'प्राकृतिक मानवीय तनाव-भिन्नता प्रमाणित: 14.2% जैविक बुनाई विचलन जो केवल पारंपरिक हथकरघे में संभव है।',
    metrics: {
      humanMicroVariance: 98.6,
      antiDiffusionScore: 99.4,
      naturalPigmentSpectrum: 96.8,
      structuralIntegrity: 98.2,
    },
    details: [
      'Warp-to-weft tension irregularity index: 0.142 (Within authentic human artisan tolerance of 0.12 - 0.18)',
      'Natural sericin protein signature detected under multi-spectral fluoroscopy',
      'Non-repeating kadhwa floral gold wire tucks confirmed across 64 inspection sectors',
      'Zero synthetic polyester chemical fluorescers found under UV 365nm test'
    ],
  },
  {
    id: 'specimen-02-ai-fake',
    name: 'AI-Generated "Handmade" Product Image Specimen',
    nameHi: 'एआई-जनित "हस्तनिर्मित" आभासी नकली नमूना',
    type: 'ai-fake',
    sourceTag: 'Scraped Marketplace Listing Claiming "Authentic Vintage Dokra"',
    imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
    overallScore: 95.1,
    verdict: 'AI_SYNTHETIC_FAKE',
    verdictTitle: 'Synthetic AI Generation Detected',
    verdictTitleHi: 'सिंथेटिक एआई-जनित जालसाजी चिन्हित',
    keyFinding: 'Latent diffusion artifacts & impossible physical geometry detected: Thread lines merge without warp crossover points.',
    keyFindingHi: 'डिफ्यूजन विकृतियां एवं भौतिक रूप से असंभव संरचना पकड़ी गई: धागे बिना बुनाई क्रॉसओवर के आपस में विलीन हो रहे हैं।',
    metrics: {
      humanMicroVariance: 12.4,
      antiDiffusionScore: 4.9, // 95.1% fake -> 4.9% authentic
      naturalPigmentSpectrum: 18.2,
      structuralIntegrity: 8.5,
    },
    details: [
      'Frequency domain Fourier analysis revealed characteristic 8x8 checkerboard diffusion noise',
      'Impossible weave physics: 28 warp lines terminate mid-fabric without knotting or tension anchors',
      'Over-smoothed hyper-ideal specular highlights conflicting with physical natural silk reflectivity',
      'Synthetic image generation prompt residue detected in high-frequency pixel distribution'
    ],
  },
  {
    id: 'specimen-03-machine-fake',
    name: 'High-Speed Powerloom Factory Imitation',
    nameHi: 'हाई-स्पीड पावरलूम फैक्टरी की मशीन निर्मित नकल',
    type: 'machine-fake',
    sourceTag: 'Industrial Powerloom Replica Sold at 70% Discount Under Fake GI Tag',
    imageUrl: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80',
    overallScore: 92.4,
    verdict: 'FACTORY_COUNTERFEIT',
    verdictTitle: 'Industrial Machine Counterfeit Detected',
    verdictTitleHi: 'औद्योगिक मशीनी नकली उत्पाद चिन्हित',
    keyFinding: 'Zero organic thread irregularity: Mathematical repeating precision of 0.003mm variance proves high-speed industrial loom manufacture.',
    keyFindingHi: 'शून्य जैविक विविधता: 0.003mm का यंत्रीकृत सटीक विचलन साबित करता है कि यह औद्योगिक पावरलूम से बना है।',
    metrics: {
      humanMicroVariance: 7.6,
      antiDiffusionScore: 89.2, // Not AI, but machine
      naturalPigmentSpectrum: 22.4, // Synthetic azo dyes
      structuralIntegrity: 44.0, // Brittle synthetic core
    },
    details: [
      'Tension variance is mathematically uniform at 0.003mm — human hands cannot produce this rigidity',
      'Petroleum-derived synthetic polyester core disguised with thin viscose coating',
      'Chemical spectroscopy identified restricted Azo Dyes prohibited under GI handcraft standards',
      'Absence of genuine master artisan edge binding (selvedge) crimping'
    ],
  },
];
