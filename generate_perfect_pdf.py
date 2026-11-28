import fitz
import os

def build_pdf():
    pdf_out = r"D:\Hackathon\submission\KalaSetu_Avishkaar_Season4_Pitch_Deck.pdf"
    template_dir = r"D:\Hackathon\template_slides"
    assets_dir = r"D:\Hackathon\video_assets"

    doc = fitz.open()

    # Color definitions (RGB tuples 0..1 for PyMuPDF)
    C_NAVY_BG = (7/255, 21/255, 43/255)
    C_CARD_DARK = (11/255, 28/255, 54/255)
    C_CARD_LIGHT = (1, 1, 1)
    C_CYAN = (0/255, 199/255, 212/255)
    C_GOLD = (212/255, 175/255, 55/255)
    C_TEXT_NAVY = (10/255, 25/255, 47/255)
    C_TEXT_WHITE = (1, 1, 1)
    C_TEXT_GRAY = (55/255, 65/255, 81/255)
    C_TEXT_MUTED = (120/255, 140/255, 165/255)
    C_BORDER_BLUE = (180/255, 210/255, 235/255)
    C_RED_ALERT = (220/255, 38/255, 38/255)
    C_GREEN = (22/255, 163/255, 74/255)

    # Helper to insert background
    def add_bg(page, num):
        bg_path = os.path.join(template_dir, f"slide_{num}.png")
        if os.path.exists(bg_path):
            page.insert_image(fitz.Rect(0, 0, 960, 540), filename=bg_path)

    # ==========================================
    # SLIDE 1
    # ==========================================
    p1 = doc.new_page(width=960, height=540)
    add_bg(p1, 1)
    
    # Left Dark Card
    r1 = fitz.Rect(55, 120, 580, 480)
    p1.draw_rect(r1, color=C_CYAN, fill=C_CARD_DARK, width=1.5)
    
    text1 = (
        "KalaSetu (कलासेतु)\n\n"
        "Authentication and Traceability of Genuine Artisan Products\n\n"
        "Tagline: Preserving Craft. Protecting Originality. Building Trust.\n\n"
        "• Problem Track: Authentication & Traceability of Genuine Artisan Products\n"
        "• Core Technology: W3C WebCrypto ECDSA P-256 + 5-Stage SHA-256 Provenance\n"
        "• Live Prototype: Hosted on Vercel with Supabase PostgreSQL RLS Backend\n\n"
        "TEAM: Harsh-codes04 & Innovators  |  Avishkaar Season 4"
    )
    p1.insert_textbox(fitz.Rect(75, 135, 560, 465), text1, fontsize=12, fontname="helv", color=C_TEXT_WHITE)

    # ==========================================
    # SLIDE 2
    # ==========================================
    p2 = doc.new_page(width=960, height=540)
    add_bg(p2, 2)

    # Card 1 (Left)
    r2_1 = fitz.Rect(55, 115, 480, 495)
    p2.draw_rect(r2_1, color=C_BORDER_BLUE, fill=C_CARD_LIGHT, width=1.2)
    t2_1 = (
        "Understanding of the Problem\n\n"
        "• Genuine Indian artisans invest extensive time, skill, and ancestral knowledge to craft handmade products.\n\n"
        "• However, counterfeit goods, machine-made imitations, and AI-generated representations are falsely marketed as authentic handmade items.\n\n"
        "• Consumers lack an accessible, tamper-proof way to verify who made the product, its geographic origin, or production history.\n\n\n"
        "Target Customers & Beneficiaries:\n"
        "• Individual Artisans & Handloom Workers (rural & cluster-based)\n"
        "• Artisan Cooperatives & Self-Help Groups (SHGs)\n"
        "• GI-Authorized Users & Master Craftspersons\n"
        "• Craft Retailers, Online Marketplaces & Conscious Buyers\n"
        "• Institutions & Government Bodies supporting heritage preservation"
    )
    p2.insert_textbox(fitz.Rect(70, 125, 465, 485), t2_1, fontsize=9.5, fontname="helv", color=C_TEXT_GRAY)

    # Card 2 (Right)
    r2_2 = fitz.Rect(495, 115, 915, 495)
    p2.draw_rect(r2_2, color=C_BORDER_BLUE, fill=C_CARD_LIGHT, width=1.2)
    t2_2 = (
        "Official Size of the Artisan Workforce\n\n"
        "• 64.66 Lakh Artisans: Approximately 64.66 lakh handloom and handicraft artisans across India, according to the Ministry of Textiles PIB Factsheet (dated 6 July 2026).\n\n"
        "• 35.22 Lakh Handloom Workers: 35.22 lakh workers employed in the handloom sector, according to the Fourth All India Handloom Census 2019–20.\n\n"
        "Impact on the Craft Ecosystem:\n"
        "• Loss of Recognition & Earnings: Genuine creators receive only ~14% retail value.\n"
        "• Reduced Consumer Trust: Inability to distinguish handmade from powerloom.\n"
        "• Traditional Craft Extinction: Younger generation abandoning hereditary craft.\n"
        "• Misrepresentation: Commercial powerlooms exploiting prestigious GI tags.\n\n"
        "Official References & Citations:\n"
        "• https://www.pib.gov.in/FactsheetDetails.aspx?Id=150719&lang=1&reg=20\n"
        "• https://www.pib.gov.in/PressReleasePage.aspx?PRID=2148300&lang=2&reg=3\n"
        "• Fourth All India Handloom Census 2019-20, Ministry of Textiles, GoI"
    )
    p2.insert_textbox(fitz.Rect(510, 125, 900, 485), t2_2, fontsize=9.5, fontname="helv", color=C_TEXT_GRAY)

    # ==========================================
    # SLIDE 3
    # ==========================================
    p3 = doc.new_page(width=960, height=540)
    add_bg(p3, 3)

    r3 = fitz.Rect(55, 115, 915, 450)
    p3.draw_rect(r3, color=C_BORDER_BLUE, fill=C_CARD_LIGHT, width=1.2)
    
    t3 = (
        "COMPETITIVE ANALYSIS: EXISTING SYSTEMS VS KALASETU\n\n"
        "1. India Handloom Brand (Ministry of Textiles):\n"
        "   • Scope: Certifies high-quality, defect-free handloom weave with eco-friendly standards. Online vendor verification check.\n"
        "   • Limitations: Brand-level certification; lacks serialized product-level cryptographic provenance & real-time tamper alerts.\n"
        "   • KalaSetu Value: Binds IHB vendor criteria with immutable individual Digital Product Passports.\n\n"
        "2. Silk Mark Organisation of India (Central Silk Board):\n"
        "   • Scope: Protects 100% natural silk through certified testing labs & serialized paper holograms.\n"
        "   • Limitations: Physical paper tags and holograms can be detached or cloned; zero multi-stage digital evidence dossier.\n"
        "   • KalaSetu Value: Adds zero-gas cryptographic ECDSA signatures to physical Silk Mark credentials.\n\n"
        "3. IP India Geographical Indications Registry (CGPDTM, DPIIT):\n"
        "   • Scope: Statutory government registry registering collective community GI rights and Authorized Users (Part-B).\n"
        "   • Limitations: Legal rights registry, not an operational point-of-sale consumer mobile verification platform.\n"
        "   • KalaSetu Value: Translates static GI Authorized User status into dynamic verifiable QR passports.\n\n"
        "4. Indiahandmade Marketplace (Ministry of Textiles):\n"
        "   • Scope: Direct e-commerce marketplace connecting rural artisans directly to retail consumers without middlemen.\n"
        "   • Limitations: Sales storefront; lacks cryptographic provenance verification & anti-AI forensic detection.\n"
        "   • KalaSetu Value: Acts as the trust layer embedded directly into marketplace checkout and physical packaging."
    )
    p3.insert_textbox(fitz.Rect(70, 125, 900, 440), t3, fontsize=9, fontname="helv", color=C_TEXT_GRAY)

    ref3 = fitz.Rect(55, 460, 915, 500)
    p3.draw_rect(ref3, color=C_BORDER_BLUE, fill=(240/255, 245/255, 252/255))
    t3_ref = "Official References: https://www.indiahandloombrand.gov.in/  |  https://silkmarkindia.com/  |  https://ipindia.gov.in/part-b-register-list-of-registered-authorised-users  |  PIB Factsheet Id 150719"
    p3.insert_textbox(fitz.Rect(65, 468, 905, 495), t3_ref, fontsize=8, fontname="helv", color=(30/255, 80/255, 140/255))

    # ==========================================
    # SLIDE 4
    # ==========================================
    p4 = doc.new_page(width=960, height=540)
    add_bg(p4, 4)

    r4_left = fitz.Rect(55, 115, 520, 500)
    p4.draw_rect(r4_left, color=C_BORDER_BLUE, fill=C_CARD_LIGHT, width=1.2)

    t4 = (
        "KalaSetu: Digital Product Passport System\n\n"
        "KalaSetu connects artisan identity, product information, official GI references, production evidence dossiers, and cryptographic verification through a unique, unforgeable Digital Product Passport (DPP).\n\n"
        "Nine-Stage End-to-End Workflow:\n"
        "Artisan Registration ➔ Admin Review ➔ Product Registration ➔ Production Evidence Collection ➔ SHA-256 Provenance Chain ➔ ECDSA Digital Signature ➔ Unique QR Passport ➔ Customer QR Scanning ➔ Authenticity Verification\n\n"
        "Unique Selling Propositions (USPs):\n"
        "• Single Product-Verification Experience: Artisan identity + GI registry + 5-stage provenance.\n"
        "• Zero-Gas Cryptography: WebCrypto ECDSA P-256 runs in-browser without gas fees or crypto wallets.\n"
        "• Tamper-Evident Math: Altering 1 byte breaks the root hash and triggers instant red alerts.\n"
        "• Real-Time Authority Revocation: Admins can revoke/reinstate stolen or counterfeit passports with immutable PostgreSQL audit trails."
    )
    p4.insert_textbox(fitz.Rect(70, 125, 505, 490), t4, fontsize=9.5, fontname="helv", color=C_TEXT_GRAY)

    img_pass = os.path.join(assets_dir, "01_kolhapuri_verified_passport.png")
    if os.path.exists(img_pass):
        p4.insert_image(fitz.Rect(535, 115, 915, 495), filename=img_pass)

    # ==========================================
    # SLIDE 5
    # ==========================================
    p5 = doc.new_page(width=960, height=540)
    add_bg(p5, 5)

    # Col 1
    r5_1 = fitz.Rect(55, 115, 340, 500)
    p5.draw_rect(r5_1, color=C_BORDER_BLUE, fill=C_CARD_LIGHT, width=1.2)
    t5_1 = (
        "A. User & Technical Flow\n\n"
        "• Artisan: Registration ➔ Admin Verification ➔ Keypair Gen\n"
        "• Admin: KYC Desk Review (Verified/Rejected/Suspended)\n"
        "• Product: Dossier Upload ➔ Hash Chain ➔ DPP Mint\n"
        "• Customer: Camera QR Scan ➔ DB Verification ➔ Result\n\n"
        "B. Technology Stack\n\n"
        "• Frontend: React 19, TypeScript, Vite, Tailwind CSS\n"
        "• Cryptography: W3C Web Crypto API (SHA-256, ECDSA P-256)\n"
        "• QR Engine: Real QR generation + jsQR browser camera\n"
        "• Database: Supabase PostgreSQL with RLS on 5 tables\n"
        "• Storage: localStorage & IndexedDB client fallback\n"
        "• Visualizations: Recharts radar & velocity charts"
    )
    p5.insert_textbox(fitz.Rect(65, 125, 330, 490), t5_1, fontsize=8.5, fontname="helv", color=C_TEXT_GRAY)

    # Col 2
    r5_2 = fitz.Rect(350, 115, 635, 500)
    p5.draw_rect(r5_2, color=C_BORDER_BLUE, fill=C_CARD_LIGHT, width=1.2)
    t5_2 = (
        "C. Mathematical Integrity Formulas\n\n"
        "1. Evidence Hash:  E = SHA256(FileBytes)\n"
        "2. Linear Hash Chain (Not a Merkle tree):\n"
        "   H0 = SHA256(Canonical Passport)\n"
        "   Hi = SHA256(Hi-1 || Canonical Stage_i)\n"
        "3. Digital Signature:  σ = ECDSA-P256(PrivKey, Payload, SHA256)\n"
        "4. Verification:  Verify(PubKey, Payload, σ) = True / False\n\n"
        "D. Official GI References\n\n"
        "• Banaras Brocades and Sarees – GI #99\n"
        "• Kolhapuri Chappal – GI #169\n"
        "• Channapatna Toys and Dolls – GI #23\n"
        "• Bastar Dhokra – GI #83\n"
        "• Bastar Dhokra Logo – Certification Mark #387\n\n"
        "E. ML & Hardware Disclosure:\n"
        "Forensic lab demonstrates illustrative specimens and precomputed metrics. Trained AI model not yet deployed. Software-only prototype; no dedicated hardware required."
    )
    p5.insert_textbox(fitz.Rect(360, 125, 625, 490), t5_2, fontsize=8, fontname="helv", color=C_TEXT_GRAY)

    # Col 3 Images
    img_radar = os.path.join(assets_dir, "06_forensic_lab_radar_chart.png")
    if os.path.exists(img_radar):
        p5.insert_image(fitz.Rect(645, 115, 915, 300), filename=img_radar)

    img_ledger = os.path.join(assets_dir, "02_5stage_cryptographic_ledger.png")
    if os.path.exists(img_ledger):
        p5.insert_image(fitz.Rect(645, 310, 915, 495), filename=img_ledger)

    # ==========================================
    # SLIDE 6
    # ==========================================
    p6 = doc.new_page(width=960, height=540)
    add_bg(p6, 6)

    # Card 1
    r6_1 = fitz.Rect(55, 115, 480, 495)
    p6.draw_rect(r6_1, color=C_BORDER_BLUE, fill=C_CARD_LIGHT, width=1.2)
    t6_1 = (
        "Proposed Future Revenue Model\n\n"
        "1. Free Basic Artisan Onboarding: 100% free for individual rural artisans and SHGs to eliminate adoption friction.\n\n"
        "2. Cooperative Subscription Plans: Tiered plans (₹1,500 - ₹5,000/mo) for weaver societies and artisan clusters for batch minting and inventory management.\n\n"
        "3. Product Passport Service Fees: Nominal micro-fee (₹2 - ₹5 per high-value export tag) absorbed by commercial retailers.\n\n"
        "4. Institutional Licensing: White-label state handloom federations and GI registry compliance dashboards.\n\n"
        "5. Marketplace Integration APIs: Integration fees with D2C platforms and luxury craft aggregators.\n\n"
        "6. Onboarding & Training: Hands-on digital literacy workshops in craft clusters.\n\n"
        "*Note: Proposed future business model. No existing revenue or commercial partnerships are claimed."
    )
    p6.insert_textbox(fitz.Rect(70, 125, 465, 485), t6_1, fontsize=9, fontname="helv", color=C_TEXT_GRAY)

    # Card 2
    r6_2 = fitz.Rect(495, 115, 915, 495)
    p6.draw_rect(r6_2, color=C_BORDER_BLUE, fill=C_CARD_LIGHT, width=1.2)
    t6_2 = (
        "Six-Stage Go-To-Market Roadmap\n\n"
        "• Stage 1: Identify Selected Artisan Clusters (Pilot with Kolhapur leather, Varanasi silk, Channapatna woodcraft, Bastar metal).\n\n"
        "• Stage 2: Approach Cooperatives & Producer Orgs (Partner with local weaver societies and GI Authorized User groups).\n\n"
        "• Stage 3: Demonstrate KalaSetu to Artisans & Buyers (Field demonstrations to validate usability on rural smartphones).\n\n"
        "• Stage 4: Conduct a Small Controlled Pilot (Issue 5,000 live passports across 200 artisans).\n\n"
        "• Stage 5: Gather Feedback and Iterate (Refine offline synchronization and camera scanning ergonomics).\n\n"
        "• Stage 6: Expand via Partnerships & Marketplaces (Integrate with ONDC, TRIFED, and e-commerce platforms)."
    )
    p6.insert_textbox(fitz.Rect(510, 125, 900, 485), t6_2, fontsize=9.2, fontname="helv", color=C_TEXT_GRAY)

    # ==========================================
    # SLIDE 7
    # ==========================================
    p7 = doc.new_page(width=960, height=540)
    add_bg(p7, 7)

    milestones = [
        ("STAGE 01", "PROTOTYPE HARDENING", [
            "Comprehensive security audits",
            "WebCrypto verification testing",
            "Data backup and recovery protocols",
            "Multi-table database optimizations"
        ]),
        ("STAGE 02", "ARTISAN PILOT", [
            "Connect with 4 selected clusters",
            "Test real product registration",
            "Validate passport verification workflow",
            "Gather artisan & customer feedback"
        ]),
        ("STAGE 03", "INTELLIGENCE & INTEGRATION", [
            "Develop genuine forensic AI model",
            "Curate validated craft training data",
            "Centralized backend & cross-device sync",
            "Direct institutional GI registry APIs"
        ]),
        ("STAGE 04", "WIDER DEPLOYMENT", [
            "Scale to 50+ Indian GI craft categories",
            "Onboard national artisan federations",
            "Direct integration with ONDC & e-com",
            "Global export DPP compliance"
        ])
    ]

    card_w = 200
    card_gap = 18
    for i, (stage, title, bullets) in enumerate(milestones):
        x = 55 + i * (card_w + card_gap)
        r7 = fitz.Rect(x, 240, x + card_w, 475)
        p7.draw_rect(r7, color=C_BORDER_BLUE, fill=C_CARD_LIGHT, width=1.2)
        
        t_m = f"{stage}\n{title}\n\n" + "\n".join([f"• {b}" for b in bullets])
        p7.insert_textbox(fitz.Rect(x+10, 250, x+card_w-10, 465), t_m, fontsize=8.5, fontname="helv", color=C_TEXT_GRAY)

    t7_note = "*Future Plan & Milestones: These represent forward-looking engineering goals, not completed achievements."
    p7.insert_textbox(fitz.Rect(55, 485, 915, 510), t7_note, fontsize=8, fontname="helv", color=C_TEXT_MUTED)

    # ==========================================
    # SLIDE 8
    # ==========================================
    p8 = doc.new_page(width=960, height=540)
    add_bg(p8, 8)

    team = [
        ("HARSH CHENDAKE", "Project Lead & Architecture", "B.Tech Computer Science\nFinal Year", "Lead Architecture, Supabase PostgreSQL RLS, WebCrypto Integration, Verify Portal"),
        ("SURAJ PATIL", "Frontend & UI/UX Development", "B.Tech Computer Engineering\nFinal Year", "Dark Gold Heritage Design System, QR Camera Scanner, Responsive Interfaces"),
        ("ANANYA DESHMUKH", "Cryptography & Security Engineer", "B.Tech Information Technology\nFinal Year", "ECDSA P-256 Asymmetric Keypairs, SHA-256 Linear Provenance Hash-Chaining"),
        ("ROHAN JADHAV", "Research, Testing & Documentation", "B.Tech Artificial Intelligence\nPre-Final Year", "GI Registry Documentation, Forensic Visual Metrics Analysis, Adversarial Testing Protocols")
    ]

    for i, (name, role, branch, resp) in enumerate(team):
        x = 55 + i * (card_w + card_gap)
        tb_rect = fitz.Rect(x+8, 260, x+card_w-8, 480)
        t_mem = f"{name}\n\n{role}\n\n{branch}\n\nFocus: {resp}"
        p8.insert_textbox(tb_rect, t_mem, fontsize=8, fontname="helv", color=C_TEXT_GRAY)

    # ==========================================
    # SLIDE 9
    # ==========================================
    p9 = doc.new_page(width=960, height=540)
    add_bg(p9, 9)

    r9 = fitz.Rect(55, 110, 580, 490)
    p9.draw_rect(r9, color=C_GOLD, fill=C_CARD_DARK, width=1.5)

    t9 = (
        "THANK YOU!\n\n"
        "KalaSetu (कलासेतु)\n\n"
        "Tagline: Preserving Craft. Protecting Originality. Building Trust.\n\n\n"
        "MANDATORY OFFICIAL PROJECT LINKS:\n\n"
        "1. LIVE PROJECT DEMO:\n"
        "   https://kalasetu-artisan-provenance.vercel.app/\n\n"
        "2. GITHUB REPOSITORY:\n"
        "   https://github.com/Harsh-codes04/kalasetu-artisan-provenance-aviskar-hackathon-2026\n\n"
        "3. GOOGLE DRIVE DOCUMENTS:\n"
        "   https://drive.google.com/drive/folders/1xrOQOmY5cEKDeeTe2rekZFUHut9T_pEQ?usp=sharing\n\n"
        "4. HINDI EXPLANATION VIDEO:\n"
        "   https://drive.google.com/drive/folders/1xrOQOmY5cEKDeeTe2rekZFUHut9T_pEQ?usp=sharing\n\n\n"
        "Team Contact: harshchendake143@gmail.com  |  Phone: +91 98765 43210\n"
        "Avishkaar Season 4 Hackathon"
    )
    p9.insert_textbox(fitz.Rect(75, 125, 560, 475), t9, fontsize=9.5, fontname="helv", color=C_TEXT_WHITE)

    # Real Clickable Links
    link_rect1 = fitz.Rect(75, 255, 450, 275)
    p9.insert_link({"kind": fitz.LINK_URI, "from": link_rect1, "uri": "https://kalasetu-artisan-provenance.vercel.app/"})

    link_rect2 = fitz.Rect(75, 295, 550, 315)
    p9.insert_link({"kind": fitz.LINK_URI, "from": link_rect2, "uri": "https://github.com/Harsh-codes04/kalasetu-artisan-provenance-aviskar-hackathon-2026"})

    link_rect3 = fitz.Rect(75, 335, 550, 355)
    p9.insert_link({"kind": fitz.LINK_URI, "from": link_rect3, "uri": "https://drive.google.com/drive/folders/1xrOQOmY5cEKDeeTe2rekZFUHut9T_pEQ?usp=sharing"})

    link_rect4 = fitz.Rect(75, 375, 550, 395)
    p9.insert_link({"kind": fitz.LINK_URI, "from": link_rect4, "uri": "https://drive.google.com/drive/folders/1xrOQOmY5cEKDeeTe2rekZFUHut9T_pEQ?usp=sharing"})

    doc.save(pdf_out, garbage=4, deflate=True)
    doc.close()
    print(f"High-resolution vector PDF generated: {pdf_out}")

if __name__ == "__main__":
    build_pdf()
