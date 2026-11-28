# KALASETU (कलासेतु) — AVISHKAAR SEASON 4 OFFICIAL PITCH DECK
## Complete Slide-by-Slide Content, Technical Architecture, Citations & Project References

**Competition:** Avishkaar Season 4 Hackathon  
**Track:** Authentication and Traceability of Genuine Artisan Products  
**Project Name:** KalaSetu (कलासेतु)  
**Tagline:** Preserving Craft. Protecting Originality. Building Trust.  
**Team Name:** TECH TITANS  
**Solo Developer & Project Lead:** Harsh Rajaram Chendake  
**Academic Qualification:** BCA (Completed) | MCA (Pursuing)  
**Email:** harshchendake143@gmail.com  
**Contact Number:** +91 9529494028  
**Official Live App:** [https://kalasetu-artisan-provenance.vercel.app/](https://kalasetu-artisan-provenance.vercel.app/)  
**GitHub Repository:** [https://github.com/Harsh-codes04/kalasetu-artisan-provenance-aviskar-hackathon-2026](https://github.com/Harsh-codes04/kalasetu-artisan-provenance-aviskar-hackathon-2026)  
**Supporting Documents & Video Drive:** [https://drive.google.com/drive/folders/1xrOQOmY5cEKDeeTe2rekZFUHut9T_pEQ?usp=sharing](https://drive.google.com/drive/folders/1xrOQOmY5cEKDeeTe2rekZFUHut9T_pEQ?usp=sharing)  

---

## SLIDE 1 / 09 — COVER PAGE

- **Official Header:** `AVISHKAAR – SEASON 4`
- **Project Title:** **KalaSetu (कलासेतु)**
- **Problem Statement Track:** Authentication and Traceability of Genuine Artisan Products
- **Tagline:** *"Preserving Craft. Protecting Originality. Building Trust."*
- **Team Name:** `TECH TITANS`
- **Solo Developer & Project Lead:** `Harsh Rajaram Chendake`
- **Academic Qualification:** BCA (Completed) | MCA (Pursuing)
- **Contact:** harshchendake143@gmail.com | +91 9529494028
- **Visual Branding:** Preserved official Avishkaar turtle mascot and dark navy/cyan heritage theme (`#07152B`, `#00C7D4`, `#D4AF37`).
- **Core Technical Highlights:**
  - Zero-Gas Cryptographic Digital Product Passports (DPP)
  - Client-side W3C WebCrypto ECDSA P-256 Asymmetric Keypairs
  - 5-Stage Sequential SHA-256 Provenance Ledger
  - Supabase PostgreSQL with strict Row Level Security (RLS) policies
  - Live deployed prototype on Vercel

---

## SLIDE 2 / 09 — PROBLEM STATEMENT

### 1. Understanding of the Problem
- Genuine Indian artisans invest extensive time, skill, manual labor, and generational heritage knowledge into creating authentic handcrafted products.
- However, industrial powerlooms, factory-made imitations, synthetic blends, and AI-generated product listings are falsely marketed as genuine handmade creations.
- Retail buyers, tourists, and online consumers suffer from severe information asymmetry: there is no simple, tamper-proof mechanism to verify who crafted an item, its authentic geographic origin, or whether its certification has been forged.

### 2. Target Customers & Beneficiaries
1. **Rural & Cluster-based Artisans & Weavers:** Over 7 million craftspeople seeking fair wages and identity protection.
2. **Artisan Cooperatives, SHGs & Producer Companies:** Organizations requiring collective batch traceability and brand safeguarding.
3. **GI-Authorized Users & Master Craftsmen:** Certified artisans seeking protection against uncertified commercial competitors.
4. **Conscious Consumers & Heritage Collectors:** Domestic and international buyers demanding verified provenance.
5. **Ethical D2C Brands & E-commerce Platforms:** Retailers (e.g., Tata CLiQ Luxury, Amazon Karigar) requiring authenticated supply chains.
6. **Government Bodies & Heritage Institutions:** Ministry of Textiles, KVIC, TRIFED, and GI Registry offices.

### 3. Official Size of the Artisan Workforce (Dated Citations)
- **64.66 Lakh Total Artisans:** Approximately 64.66 lakh handloom and handicraft artisans across India, according to the official Ministry of Textiles PIB Factsheet (dated 6 July 2026).
  - *Source:* [https://www.pib.gov.in/FactsheetDetails.aspx?Id=150719&lang=1&reg=20](https://www.pib.gov.in/FactsheetDetails.aspx?Id=150719&lang=1&reg=20)
- **35.22 Lakh Handloom Workers:** 35.22 lakh workers employed in the handloom sector, according to the Fourth All India Handloom Census 2019–20.
  - *Source:* [https://www.pib.gov.in/PressReleasePage.aspx?PRID=2148300&lang=2&reg=3](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2148300&lang=2&reg=3)
- *(Note: These statistics represent the official workforce baseline as required, clearly distinguished from financial losses or counterfeit estimates).*

### 4. Impact on the Craft Ecosystem
- **Economic Deprivation:** Traditional artisans receive only ~14% of the retail selling price, while middlemen and fake distributors capture 86%.
- **Erosion of Consumer Trust:** Inability to verify authenticity creates skepticism, depressing consumer willingness to pay fair prices.
- **Craft Extinction Risk:** Low earnings force younger generations to abandon hereditary craftsmanship for unskilled urban labor.
- **Brand Reputation Dilution:** Industrial replicas flood tourist corridors, degrading the international prestige of Indian GI tags.

---

## SLIDE 3 / 09 — COMPETITOR ANALYSIS

A fair, multi-dimensional comparison of four official government and industry initiatives alongside KalaSetu:

| Feature / Initiative | India Handloom Brand (IHB) | Silk Mark Organisation of India (SMOI) | IP India GI Registry (CGPDTM) | Indiahandmade Marketplace | **KalaSetu (Our Solution)** |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Operating Entity** | Ministry of Textiles, GoI | Central Silk Board, GoI | DPIIT, Ministry of Commerce | Ministry of Textiles, GoI | Independent Hackathon Prototype |
| **Primary Scope** | Premium handloom quality certification & vendor check | Laboratory-tested 100% natural pure silk guarantee | Statutory legal registration of GI tags & authorized users | Direct B2C e-commerce marketplace for artisans | Cryptographic Digital Product Passport & Provenance |
| **Verification Mechanism** | Online portal search by vendor license number | Physical serialized paper tag with security hologram | Public searchable register (Part-A and Part-B PDFs) | E-commerce storefront with seller verification | **Instant point-of-sale QR scan with WebCrypto validation** |
| **Cryptographic Security** | None (Centralized database search only) | None (Physical hologram prone to detachment/copying) | None (Static legal registry document) | None (Standard e-commerce platform credentials) | **Asymmetric ECDSA P-256 + SHA-256 Linear Provenance Hash-chain** |
| **Item-Level Provenance** | Brand/Vendor level only | Batch/Tag level only | Region/Society level only | Product SKU level only | **Unique individual serial passport with 5-stage ledger** |
| **Real-Time Tamper Breach** | No tamper detection | No real-time alert if label is copied | No real-time alert | No real-time alert | **Sub-second client-side red alert if payload altered** |
| **Forensic Inspection** | Lab inspection during factory registration | Laboratory burn/chemical test on raw silk fiber | Legal dispute proceedings in trademark court | Seller onboarding documentation review | **6-Axis Physical/Spectral Forensic Radar Analysis** |
| **Official References** | [indiahandloombrand.gov.in](https://www.indiahandloombrand.gov.in/) | [silkmarkindia.com](https://silkmarkindia.com/) | [ipindia.gov.in](https://ipindia.gov.in/) | [pib.gov.in (Factsheet 150719)](https://www.pib.gov.in/FactsheetDetails.aspx?Id=150719&lang=1&reg=20) | [kalasetu-artisan-provenance.vercel.app](https://kalasetu-artisan-provenance.vercel.app/) |

### KalaSetu's Complementary Role
KalaSetu does not replace these respected national bodies; it serves as a **complementary digital enforcement and trust layer**:
- Binds statutory **IP India GI Authorized User numbers** directly into cryptographic passports.
- Elevates **Silk Mark** and **India Handloom Brand** quality certifications from easily cloneable paper tags to tamper-evident cryptographic digital signatures.
- Integrates seamlessly with **Indiahandmade** and other retail channels at point-of-sale checkout.

---

## SLIDE 4 / 09 — POTENTIAL SOLUTION

### 1. The Core Innovation
KalaSetu connects verified artisan identity, official GI references, multi-stage production evidence, and cryptographic verification through a unique, unforgeable **Digital Product Passport (DPP)**.

### 2. Nine-Stage End-to-End Workflow
```
[1. Artisan Registration]
          ↓
[2. Simulated Admin Review & Approval]
          ↓
[3. Product Registration & Metadata Dossier]
          ↓
[4. Multi-Stage Production Evidence Collection]
          ↓
[5. Sequential SHA-256 Linear Provenance Chain]
          ↓
[6. In-Browser ECDSA P-256 Cryptographic Signing]
          ↓
[7. Unique Tamper-Resistant QR Passport Generation]
          ↓
[8. Consumer Point-of-Sale Camera QR Scanning]
          ↓
[9. WebCrypto Mathematical Authenticity Verification]
```

### 3. Unique Selling Propositions (USPs)
- **Single Integrated Trust Experience:** Consumers verify artisan identity, GI registry credentials, 5-stage chronological ledger, and audio storytelling in one unified portal.
- **Zero-Gas Architecture:** Full cryptographic immutability using W3C WebCrypto API running directly in modern mobile browsers with zero blockchain transaction fees, zero gas volatility, and zero crypto wallet barriers for rural artisans.
- **Instant Tamper Breach Detection:** If an attacker modifies even a single byte (e.g. changing Artisan ID, GI Number, or Timestamp), the SHA-256 hash digest breaks, the ECDSA signature fails, and the portal displays an unmistakable red breach alert.
- **Authority Revocation Registry:** Real-time administrative counterfeit blacklisting with immutable PostgreSQL audit trail (`performed_by`, `reason`, `timestamp`).

---

## SLIDE 5 / 09 — TECHNICAL DETAILS

### A. User-Side & Technical Flow
- **Artisan Persona:** Registers identity ➔ Generates client-side P-256 keypair ➔ Enters raw materials & loom stages ➔ Signs canonical payload ➔ Downloads printable passport QR.
- **Administrator Persona:** Reviews pending KYC desk ➔ Inspects GI credentials ➔ Grants Verified/Rejected/Suspended status ➔ Executes revocation or reinstatement.
- **Customer Persona:** Points mobile camera at QR ➔ Browser parses passport ID ➔ Queries Supabase PostgreSQL ➔ WebCrypto verifies artisan public key against signature ➔ Displays verified green badge or red breach advisory.

### B. Technology Stack
- **Frontend Framework:** React 19, TypeScript, Vite, Tailwind CSS.
- **Cryptographic Engine:** W3C Web Crypto API (SubtleCrypto), NIST P-256 Elliptic Curve Digital Signature Algorithm (ECDSA), SHA-256 Digest Hashing.
- **QR Engine:** Real SVG/Canvas QR generation (`qrcode.react`), `jsQR` webcam stream decoder, HTML5 `navigator.mediaDevices`.
- **Database & Security:** Supabase PostgreSQL with strict Row Level Security (RLS) on 5 relational tables:
  1. `public.artisans` (Artisan profiles & KYC)
  2. `public.passports` (Product metadata & provenance root hashes)
  3. `public.passport_signatures` (ECDSA P-256 signatures & trusted public keys)
  4. `public.revocation_records` (Authority audit history)
  5. `public.user_roles` (Role-based access control)
- **Offline Client Persistence:** IndexedDB (`idb`) with fallback local storage for remote rural craft clusters with intermittent internet.
- **Data Visualizations:** Recharts (6-axis forensic radar chart, scan velocity histograms).

### C. Mathematical Integrity Formulas
1. **Evidence Hash Digest:**
   $$E = \text{SHA-256}(\text{RawFileBytes})$$
2. **Linear Sequential Provenance Chain (Not a Merkle Tree):**
   $$H_0 = \text{SHA-256}(\text{CanonicalPassportJSON})$$
   $$H_i = \text{SHA-256}(H_{i-1} \parallel \text{CanonicalStageJSON}_i) \quad \text{for } i \in \{1, 2, 3, 4, 5\}$$
3. **Asymmetric Digital Signature:**
   $$\sigma = \text{ECDSA-P256}(\text{PrivateKey}_{\text{artisan}}, \text{CanonicalPayload}, \text{SHA-256})$$
4. **Independent Cryptographic Verification:**
   $$\text{Verify}(\text{PublicKey}_{\text{trusted}}, \text{CanonicalPayload}, \sigma) \in \{\text{True}, \text{False}\}$$

### D. Official GI References in Prototype
- **Banaras Brocades and Sarees:** GI Application #99 (Handloom Silk Textile, Uttar Pradesh)
- **Kolhapuri Chappal:** GI Application #169 (Handcrafted Leather Footwear, Maharashtra & Karnataka)
- **Channapatna Toys and Dolls:** GI Application #23 (Natural Lacquered Woodcraft, Karnataka)
- **Bastar Dhokra:** GI Application #83 (Lost-Wax Bell Metal Craft, Chhattisgarh)
- **Bastar Dhokra Logo:** Certification Mark #387

### E. Machine Learning & Hardware Disclosure
- **Forensic Lab Status:** The current Anti-AI Forensic Lab prototype uses illustrative craft specimens and simulated/precomputed visual metrics. A trained, independently validated machine learning detection model has not yet been deployed.
- **Hardware Status:** KalaSetu is a pure software-only Web platform. It operates on standard smartphones and laptops with webcams; no proprietary or dedicated hardware is required.

---

## SLIDE 6 / 09 — REVENUE MODEL & GO-TO-MARKET

### 1. Proposed Future Revenue Model (Non-Commercial Disclosure)
1. **Free / Subsidized Artisan Tier:** 100% free onboarding and passport creation for individual traditional artisans and rural Self-Help Groups (supported through government craft development schemes and CSR grants).
2. **Cooperative & Producer SaaS:** Tiered monthly subscription (₹1,500 – ₹5,000/month) for artisan cooperatives and weaver producer companies for batch minting, inventory tracking, and export dossier generation.
3. **Commercial DPP Issuance Fee:** Nominal micro-transaction fee (₹2 – ₹5 per high-value export tag) paid entirely by luxury retail brands and exporters (zero cost to artisans).
4. **Institutional Government Licensing:** White-label state handloom federations and GI compliance monitoring portals.
5. **Marketplace Integration APIs:** Enterprise API connectors for e-commerce platforms (Amazon, Myntra, Tata CLiQ Luxury).
6. **Digital Literacy & Cluster Onboarding:** Value-added workshops and training programs conducted across rural craft clusters.
*(Note: Proposed future model; no existing revenue or commercial contracts claimed).*

### 2. Six-Stage Go-To-Market Roadmap
- **Stage 1 — Cluster Identification:** Focus initially on 4 flagship pilot GI clusters (Kolhapur Leather, Varanasi Silk, Channapatna Toys, Bastar Metal).
- **Stage 2 — Cooperative Alignment:** Partner with registered artisan cooperatives, weaver societies, and GI Authorized User associations.
- **Stage 3 — Field Demonstrations:** Conduct hands-on field workshops demonstrating QR minting and scanning on basic smartphones.
- **Stage 4 — Small-Scale Controlled Pilot:** Onboard 200 master craftspersons and issue 5,000 live Digital Product Passports.
- **Stage 5 — Feedback & Protocol Hardening:** Iterate on offline synchronization, low-bandwidth camera scanning, and local language localization.
- **Stage 6 — Institutional Expansion:** Integrate with ONDC, TRIFED, KVIC, and major e-commerce platforms.

---

## SLIDE 7 / 09 — FUTURE PLAN & MILESTONES

Four sequential development milestones:

### 01 — PROTOTYPE HARDENING
- Conduct third-party smart contract and WebCrypto cryptographic vulnerability testing.
- Implement automated cross-device cryptographic key recovery protocols.
- Perform high-concurrency database load testing on PostgreSQL RLS policies.
- Establish disaster recovery and automated snapshot backups.

### 02 — ARTISAN PILOT
- Deploy on-the-ground pilot across 4 selected GI clusters (Kolhapur, Varanasi, Channapatna, Bastar).
- Onboard 200+ verified master craftspersons and artisan cooperatives.
- Issue and monitor 5,000+ live product passports in physical retail channels.
- Collect structured feedback on usability, battery consumption, and scanning ergonomics.

### 03 — INTELLIGENCE AND INTEGRATION
- Train and validate genuine computer vision ML models on physical craft macro-texture datasets.
- Implement automated warp/weft irregularity and natural dye spectral absorption scoring.
- Establish direct real-time API synchronization with the official CGPDTM GI Registry.
- Deploy secure cross-device cloud synchronization for artisan studio profiles.

### 04 — WIDER DEPLOYMENT
- Scale platform architecture to support 50+ Indian GI craft categories across 20+ states.
- Partner with national artisan federations (TRIFED, KVIC, Fair Trade Forum India).
- Integrate automated DPP verification into ONDC retail checkout.
- Achieve compliance with European Union Digital Product Passport (EU DPP) standards for export.

---

## SLIDE 8 / 09 — MEET THE TEAM

### Solo Developer & Project Lead Profile

- **Developer Name:** **HARSH RAJARAM CHENDAKE**
- **Team Name:** **TECH TITANS**
- **Role:** Solo Developer & Project Lead
- **Academic Qualifications:** **BCA (Completed) | MCA (Pursuing)**
- **Email:** harshchendake143@gmail.com
- **Contact Number:** +91 9529494028

### 100% Independent End-to-End Execution Pillars:
1. **System Architecture & UI/UX Design:** Conceived, planned, and implemented the full responsive Dark Gold Heritage Design System in React 19, TypeScript, and Tailwind CSS.
2. **Cryptographic Engine:** Implemented client-side W3C WebCrypto ECDSA P-256 asymmetric digital signatures and sequential 5-stage SHA-256 linear hash-chains.
3. **Backend & Database Security:** Architected Supabase PostgreSQL schema with 5 relational tables and strict Row Level Security (RLS) policies.
4. **Point-of-Sale Verification & QR Scanner:** Built real-time QR generation and live webcam QR scanning using `jsQR` with client IndexedDB offline support.
5. **Security Auditing, Testing & Presentation:** Executed adversarial tampering verification tests, authority-driven revocation workflows, production deployment on Vercel, and technical pitch deck authoring.

*(Note: The entire KalaSetu project was independently conceived, designed, developed, and delivered by Harsh Rajaram Chendake).*

---

## SLIDE 9 / 09 — THANK YOU & OFFICIAL SUBMISSION LINKS

```
                    THANK YOU!
                 KalaSetu (कलासेतु)
Preserving Craft. Protecting Originality. Building Trust.
```

- **Project:** KalaSetu (कलासेतु)
- **Team:** TECH TITANS
- **Solo Developer & Project Lead:** Harsh Rajaram Chendake
- **Email:** `harshchendake143@gmail.com`
- **Contact Number:** `+91 9529494028`
- **Hackathon:** Avishkaar Season 4

### Mandatory Official Submission Links:
1. 🌐 **Live Deployed Web Application (Vercel):**  
   [https://kalasetu-artisan-provenance.vercel.app/](https://kalasetu-artisan-provenance.vercel.app/)
2. 💻 **GitHub Source Code Repository:**  
   [https://github.com/Harsh-codes04/kalasetu-artisan-provenance-aviskar-hackathon-2026](https://github.com/Harsh-codes04/kalasetu-artisan-provenance-aviskar-hackathon-2026)
3. 📁 **Google Drive Supporting Documents & Evidence:**  
   [https://drive.google.com/drive/folders/1xrOQOmY5cEKDeeTe2rekZFUHut9T_pEQ?usp=sharing](https://drive.google.com/drive/folders/1xrOQOmY5cEKDeeTe2rekZFUHut9T_pEQ?usp=sharing)
4. 🎥 **Hindi Project Explanation Video (Drive Folder Access):**  
   [https://drive.google.com/drive/folders/1xrOQOmY5cEKDeeTe2rekZFUHut9T_pEQ?usp=sharing](https://drive.google.com/drive/folders/1xrOQOmY5cEKDeeTe2rekZFUHut9T_pEQ?usp=sharing)  
   *(Note: Direct video file upload in progress on Drive. The link above provides direct folder access).*
