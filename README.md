# KalaSetu (कलासेतु)
### Cryptographic & Anti-AI Provenance for Indian Artisans

> **Problem Statement #1 Solution:** "Authentication and Traceability of Genuine Artisan Products"  
> **Built for Hackathon Live Jury Demonstration** — Zero external API dependencies, 100% client-side WebCrypto SHA-256 verification, and out-of-the-box offline resilience.

---

## 🌟 Executive Summary

India is home to over 7 million traditional artisans and more than 400 Geographical Indication (GI) heritage crafts. However, artisans face an existential threat from:
1. **Generative AI Imagery**: Unscrupulous sellers generate synthetic images of non-existent craft items and deceive consumers.
2. **High-Speed Industrial Counterfeits**: Mass powerlooms and plastic injection molding machines replicate handlooms and tribal metallurgy, selling them under fake GI labels.
3. **Exploitative Intermediaries**: Middlemen absorb up to 86% of retail value, leaving master creators with merely 14%.

**KalaSetu (कलासेतु — "The Bridge of Arts")** provides an impenetrable sovereign provenance network. It connects ethical raw-material origins to global consumer verification through deterministic SHA-256 cryptographic ledgers, an Anti-AI Forensic Neural Scanner, oral heritage testimonies, and direct fair-trade tipping.

---

## ⚡ Key Highlights & Core Modules

### 1. 🛡️ Verify Passport (Consumer & Marketplace Verification)
* **Flagship Heritage Showcase**: Instant quick-select pills for 4 pre-loaded GI crafts:
  * `KS-VNS-2026-001`: Kashi Handloom Banarasi Katan Silk Saree (Varanasi, UP | GI Reg #99 | 144 Hours | ₹18,500)
  * `KS-KLP-2026-002`: Authentic Kolhapuri Vegetable-Tanned Chappal (Kolhapur, MH | GI Reg #169 | 48 Hours | ₹3,200)
  * `KS-CPT-2026-003`: Channapatna Lacquerware Ivory-Wood Chess Set (Channapatna, KA | GI Reg #23 | 62 Hours | ₹4,800)
  * `KS-BST-2026-004`: Bastar Dokra Lost-Wax Bell Metal Sculpture (Kondagaon, CG | GI Reg #115 | 96 Hours | ₹6,500)
* **Deterministic SVG QR Code Component**: Custom high-resolution vector QR generator with zero external library risks; renders finder squares, alignment cells, and central emblem.
* **5-Stage Cryptographic Hash Chain**:
  `Raw Sourcing -> Natural Dyeing -> Artisan Handcrafting -> GI Guild Seal -> Marketplace Custody`
* **🔥 Killer Live Jury Feature — "Simulate Tamper Attack"**:
  Clicking alters Stage 2 material data (e.g., substituting pure mulberry silk with synthetic polyester), immediately re-computes hashes, breaks downstream integrity, flips header badge to red (`TAMPERED / COUNTERFEIT DETECTED`), and highlights the breached stage. "Restore Authentic Chain" heals the chain back to emerald (`VERIFIED GENUINE`).
* **Interactive Oral Craft Audio Story**: Simulated real-time oscillating sound wave, second counter, and bilingual transcript in English and Hindi.
* **Fair-Trade Split & Direct Tips**: Compares 82%+ KalaSetu direct payout vs. 14% traditional middleman retail, with working `+₹100` and `+₹500` direct artisan tip buttons.

### 2. ✨ Artisan Studio (Mint Cryptographic Craft IP)
* User-friendly craft registration form with village/district inputs, craft hours, material breakdown, and GI authority registration tags.
* Computes client-side multi-stage SHA-256 hash chains with zero gas fees.
* Instantly generates unique Passport IDs and SVG QR codes, adding them to global state with a "View Minted Passport" one-click action.

### 3. 🔬 Anti-AI & Craft Forensic Lab
* Evaluates craft micrographs against AI-generation and powerloom replication.
* Includes 3 built-in inspection specimens:
  1. *Authentic Handloom Silk Macro* (98.6% Human Handcraft | Natural tension variance detected).
  2. *AI-Generated Fake* (95.1% Synthetic Fake | Diffusion smoothness & impossible weave geometry detected).
  3. *Powerloom Factory Imitation* (92.4% Industrial Counterfeit | Zero organic thread irregularity).
* Multi-axis Recharts visualization: Toggle between Radar and Bar Charts analyzing Human Micro-Variance, Anti-Diffusion Authenticity, Natural Pigment Spectrum, and Structural Integrity.
* Custom user image upload with real-time forensic scanning animation.

### 4. 🏆 Jury Impact & Pitch Dashboard
* **Live KPI Counters**: Verified Passports minted, Counterfeits intercepted, +285% direct income uplift, and ₹18.4 Cr protected craft value.
* **System Architecture**: 4-phase end-to-end pipeline.
* **Sustainable Revenue Model**: 2.5% fair-trade platform micro-fee and B2B enterprise marketplace verification API licensing.
* **Scalability Roadmap**: Phase 1 (50 GI clusters), Phase 2 (State handicraft corporation SDKs), Phase 3 (EU Digital Product Passport DPP compliance).
* **Jury Defense Q&A Guide**: Technical FAQ addressing offline rural village usage, counterfeit QR copying prevention, and WebCrypto rationale.

---

## 🏛️ System Architecture Flow

```
+-----------------------------------------------------------------------------------+
|                        KALASETU DECENTRALIZED PROTOCOL                            |
+-----------------------------------------------------------------------------------+
                                         │
                 ┌───────────────────────┴───────────────────────┐
                 ▼                                               ▼
     [ PHYSICAL CRAFT INGESTION ]                    [ FORENSIC INSPECTION ]
   • Certified Cooperative Batch                   • 400x Optical Micrograph
   • Master Artisan GPS Location                   • 2D Fourier Noise Spectrum
   • Optical Hologram Micro-Print                  • Yarn Tension Entropy Test
                 │                                               │
                 └───────────────────────┬───────────────────────┘
                                         ▼
                     [ 5-STAGE WEBCRYPTO SHA-256 LEDGER ]
  Stage 1: Raw Material  ──► Hash_1 = SHA256(Genesis + S1_Data)
  Stage 2: Organic Dye   ──► Hash_2 = SHA256(Hash_1  + S2_Data)
  Stage 3: Handcrafting  ──► Hash_3 = SHA256(Hash_2  + S3_Data)
  Stage 4: GI Guild Seal ──► Hash_4 = SHA256(Hash_3  + S4_Data)
  Stage 5: Custody Vault ──► Hash_5 = SHA256(Hash_4  + S5_Data)
                                         │
                 ┌───────────────────────┴───────────────────────┐
                 ▼                                               ▼
      [ CONSUMER VERIFICATION ]                     [ VALUE REDISTRIBUTION ]
   • Instant Camera QR Decode                     • 82%–86% Direct Artisan Payout
   • Oral Story Audio Stream                      • Zero-Fee Direct Micro-Tips
   • Real-Time Tamper Alarm                       • Middleman Cut Eliminated (14% -> 82%)
```

---

## 📂 Folder Structure

```
d:/Hackathon/
├── public/                     # Static assets & icons
├── src/
│   ├── components/
│   │   ├── Header.tsx           # Heritage-Tech header with EN/HI toggle & reset demo
│   │   ├── VerifyPortal.tsx     # Module 1: Passport verification & tamper simulation
│   │   ├── QRCodeSVG.tsx        # High-precision deterministic SVG QR Code generator
│   │   ├── ScanModal.tsx        # Hologram & camera laser scan simulation modal
│   │   ├── AudioWaveformStory.tsx # Interactive oral heritage testimony audio player
│   │   ├── ArtisanStudio.tsx    # Module 2: Minting flow & ledger block generation
│   │   ├── ForensicLab.tsx      # Module 3: Anti-AI Fourier & micro-tension lab
│   │   └── ImpactDashboard.tsx  # Module 4: KPIs, Architecture, Roadmap & Jury Q&A
│   ├── data/
│   │   ├── seedProducts.ts      # 4 flagship authentic Indian GI products with ledger
│   │   └── forensicData.ts      # 3 inspection specimens with forensic metrics
│   ├── types/
│   │   └── index.ts             # Strict TypeScript definitions & ledger interfaces
│   ├── utils/
│   │   ├── crypto.ts            # WebCrypto subtle SHA-256 with synchronous fallback
│   │   └── translations.ts      # Bilingual English / हिंदी localization dictionary
│   ├── App.tsx                  # Core state orchestration & module routing
│   ├── index.css                # Tailwind base, dark obsidian theme & glow effects
│   └── main.tsx                 # React entry point
├── package.json                 # Dependencies (lucide-react, recharts, react-is)
├── tailwind.config.js           # Heritage-Tech color palette (obsidian, saffron, emerald)
├── tsconfig.json                # TypeScript configuration
├── vite.config.ts               # Vite build configuration with chunk optimization
└── README.md                    # Comprehensive repository documentation
```

---

## 🛠️ Tech Stack & Dependencies

* **Frontend Framework**: React 18+ with TypeScript
* **Build Tool**: Vite (Lightning-fast HMR and optimized production bundles)
* **Styling**: Tailwind CSS with custom Heritage-Tech palette (`#0B0D12` obsidian, `#151922` charcoal, `#F59E0B` saffron, `#10B981` emerald, `#EF4444` crimson)
* **Cryptography**: Native Web Crypto API (`window.crypto.subtle`) + Synchronous pure TypeScript SHA-256 fallback
* **Iconography**: `lucide-react`
* **Data Visualization**: `recharts` (Radar & Bar charts)
* **QR Rendering**: Custom native SVG QR generator component (zero bundle failures)
* **External APIs**: **Zero** (100% self-contained, fully operable offline or in sandboxed demo environments)

---

## 🚀 Step-by-Step Run Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
```bash
npm run dev
```
Open your browser at `http://localhost:5173/` (or the port shown in your terminal).

### 3. Production Build & Verification
```bash
npm run build
npm run preview
```

---

## 🎯 Live Jury Demonstration Script

1. **Verify Genuine Craft**: Select the Varanasi Banarasi Saree (`KS-VNS-2026-001`). Observe the emerald "GENUINE GI PRODUCT" badge and inspect the 5 linked SHA-256 hashes.
2. **Execute Tamper Attack**: Click the red **"Simulate Tamper Attack"** button. Point out how Stage 2's hash changes and the downstream chain breaks, flipping the status to **"TAMPERED / COUNTERFEIT DETECTED"**. Click **"Restore Authentic Chain"** to witness cryptographic healing.
3. **Play Oral Audio Story**: Press play on the audio waveform to hear the voice of the 4th-generation weaver Rameshwar Prasad with synchronized transcript.
4. **Direct Artisan Tip**: Click `+₹100` or `+₹500` to show live fair-trade value transfers directly to the artisan.
5. **Mint Craft IP in Artisan Studio**: Switch to the **Artisan Studio** tab, review the pre-filled Patola Saree form, and click **"Mint Cryptographic Craft Passport"**. Click **"View Minted Passport"** to view it instantly in the verify tab.
6. **Detect Synthetic AI in Forensic Lab**: Navigate to **Anti-AI Forensic Lab**, click through the 3 specimens, and highlight the Radar and Bar breakdown showing 95.1% AI fake detection.
7. **Jury Q&A & Impact**: Open the **Jury Impact & Pitch** tab to review the live KPIs and answer jury questions using the interactive defense guide.

---

## 📄 License
Released under the MIT License for open public benefit and artisan empowerment.
