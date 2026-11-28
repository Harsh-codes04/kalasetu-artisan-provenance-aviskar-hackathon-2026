import os
import sys
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE
import fitz # PyMuPDF

def generate_pitch_deck():
    prs = Presentation()
    # 16:9 matching the official PDF template (960x540 pt)
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank_layout = prs.slide_layouts[6]

    template_dir = r"D:\Hackathon\template_slides"
    assets_dir = r"D:\Hackathon\video_assets"
    sub_dir = r"D:\Hackathon\submission"
    os.makedirs(sub_dir, exist_ok=True)

    # Color Palette matching Avishkaar Season 4 & KalaSetu
    COLOR_BG_DARK = RGBColor(7, 21, 43)        # #07152B
    COLOR_CARD_DARK = RGBColor(11, 28, 54)     # #0B1C36
    COLOR_CARD_LIGHT = RGBColor(255, 255, 255) # Pure White
    COLOR_CARD_TINT = RGBColor(245, 248, 253)  # Soft Light Blue-White
    COLOR_CYAN = RGBColor(0, 199, 212)         # #00C7D4
    COLOR_GOLD = RGBColor(212, 175, 55)        # #D4AF37
    COLOR_NAVY_TEXT = RGBColor(10, 25, 47)     # #0A192F
    COLOR_WHITE = RGBColor(255, 255, 255)
    COLOR_GRAY_DARK = RGBColor(55, 65, 81)     # Slate 700
    COLOR_GRAY_LIGHT = RGBColor(210, 225, 240)
    COLOR_GRAY_MUTED = RGBColor(120, 140, 165)
    COLOR_BORDER_BLUE = RGBColor(180, 210, 235)
    COLOR_RED_ALERT = RGBColor(220, 38, 38)
    COLOR_GREEN_OK = RGBColor(22, 163, 74)

    def apply_template_background(slide, slide_num):
        bg_path = os.path.join(template_dir, f"slide_{slide_num}.png")
        if os.path.exists(bg_path):
            slide.shapes.add_picture(bg_path, 0, 0, width=prs.slide_width, height=prs.slide_height)

    # ==========================================
    # SLIDE 1: COVER PAGE (01 / 09)
    # ==========================================
    s1 = prs.slides.add_slide(blank_layout)
    apply_template_background(s1, 1)

    # Left content box over template
    box_s1 = s1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(1.8), Inches(7.5), Inches(4.8))
    box_s1.fill.solid()
    box_s1.fill.fore_color.rgb = COLOR_CARD_DARK
    box_s1.line.color.rgb = COLOR_CYAN
    box_s1.line.width = Pt(1.5)

    tf = box_s1.text_frame
    tf.word_wrap = True
    tf.margin_left = Inches(0.4)
    tf.margin_top = Inches(0.4)
    tf.margin_right = Inches(0.4)

    p = tf.paragraphs[0]
    p.text = "KalaSetu (कलासेतु)"
    p.font.size = Pt(38)
    p.font.bold = True
    p.font.color.rgb = COLOR_GOLD

    p = tf.add_paragraph()
    p.text = "Authentication and Traceability of Genuine Artisan Products"
    p.font.size = Pt(16)
    p.font.bold = True
    p.font.color.rgb = COLOR_WHITE

    p = tf.add_paragraph()
    p.text = "Tagline: Preserving Craft. Protecting Originality. Building Trust."
    p.font.size = Pt(13)
    p.font.italic = True
    p.font.color.rgb = COLOR_CYAN

    p = tf.add_paragraph()
    p.text = "\n• Problem Track: Authentication & Traceability of Genuine Artisan Products\n• Core Technology: W3C WebCrypto ECDSA P-256 + 5-Stage SHA-256 Provenance\n• Live Prototype: Hosted on Vercel with Supabase PostgreSQL RLS Backend"
    p.font.size = Pt(12)
    p.font.color.rgb = COLOR_GRAY_LIGHT

    p = tf.add_paragraph()
    p.text = "\nTEAM: Harsh-codes04 & Innovators  |  Avishkaar Season 4"
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = COLOR_GOLD

    # ==========================================
    # SLIDE 2: PROBLEM STATEMENT (02 / 09)
    # ==========================================
    s2 = prs.slides.add_slide(blank_layout)
    apply_template_background(s2, 2)

    # Card 1: Problem Understanding & Target Customers (Left)
    c1 = s2.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(1.7), Inches(5.6), Inches(5.1))
    c1.fill.solid()
    c1.fill.fore_color.rgb = COLOR_CARD_LIGHT
    c1.line.color.rgb = COLOR_BORDER_BLUE
    c1.line.width = Pt(1.5)
    tf1 = c1.text_frame
    tf1.word_wrap = True
    tf1.margin_left = Inches(0.3)
    tf1.margin_top = Inches(0.25)
    tf1.margin_right = Inches(0.3)

    p = tf1.paragraphs[0]
    p.text = "Understanding of the Problem"
    p.font.size = Pt(15)
    p.font.bold = True
    p.font.color.rgb = COLOR_NAVY_TEXT

    p = tf1.add_paragraph()
    p.text = "• Genuine Indian artisans invest extensive time, skill, and ancestral knowledge to craft handmade products.\n• However, counterfeit goods, machine-made imitations, and AI-generated representations are falsely marketed as authentic handmade items.\n• Consumers lack an accessible, tamper-proof way to verify who made the product, its geographic origin, or production history."
    p.font.size = Pt(10.5)
    p.font.color.rgb = COLOR_GRAY_DARK

    p = tf1.add_paragraph()
    p.text = "Target Customers & Beneficiaries:"
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = RGBColor(0, 130, 150)

    p = tf1.add_paragraph()
    p.text = "• Individual Artisans & Handloom Workers (rural & cluster-based)\n• Artisan Cooperatives & Self-Help Groups (SHGs)\n• GI-Authorized Users & Master Craftspersons\n• Craft Retailers, Online Marketplaces & Conscious Buyers\n• Institutions & Government Bodies supporting heritage preservation"
    p.font.size = Pt(10)
    p.font.color.rgb = COLOR_GRAY_DARK

    # Card 2: Size of Problem, Impact & Citations (Right)
    c2 = s2.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(6.6), Inches(1.7), Inches(5.8), Inches(5.1))
    c2.fill.solid()
    c2.fill.fore_color.rgb = COLOR_CARD_LIGHT
    c2.line.color.rgb = COLOR_BORDER_BLUE
    c2.line.width = Pt(1.5)
    tf2 = c2.text_frame
    tf2.word_wrap = True
    tf2.margin_left = Inches(0.3)
    tf2.margin_top = Inches(0.25)
    tf2.margin_right = Inches(0.3)

    p = tf2.paragraphs[0]
    p.text = "Official Size of the Artisan Workforce"
    p.font.size = Pt(15)
    p.font.bold = True
    p.font.color.rgb = COLOR_NAVY_TEXT

    p = tf2.add_paragraph()
    p.text = "• 64.66 Lakh Artisans: Approximately 64.66 lakh handloom and handicraft artisans across India, according to the Ministry of Textiles PIB Factsheet (dated 6 July 2026).\n• 35.22 Lakh Handloom Workers: 35.22 lakh workers employed in the handloom sector, according to the Fourth All India Handloom Census 2019–20."
    p.font.size = Pt(10.5)
    p.font.color.rgb = COLOR_GRAY_DARK

    p = tf2.add_paragraph()
    p.text = "Impact on the Ecosystem:"
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = COLOR_RED_ALERT

    p = tf2.add_paragraph()
    p.text = "• Loss of Recognition & Earnings: Genuine creators receive only ~14% retail value.\n• Reduced Consumer Trust: Inability to distinguish handmade from powerloom.\n• Traditional Craft Extinction: Younger generations abandoning craft livelihoods.\n• Misrepresentation: Commercial powerlooms exploiting prestigious GI reputation."
    p.font.size = Pt(10)
    p.font.color.rgb = COLOR_GRAY_DARK

    p = tf2.add_paragraph()
    p.text = "Official Data References & Citations:"
    p.font.size = Pt(10)
    p.font.bold = True
    p.font.color.rgb = COLOR_NAVY_TEXT

    p = tf2.add_paragraph()
    p.text = "• https://www.pib.gov.in/FactsheetDetails.aspx?Id=150719&lang=1&reg=20\n• https://www.pib.gov.in/PressReleasePage.aspx?PRID=2148300&lang=2&reg=3\n• Fourth All India Handloom Census 2019-20, Ministry of Textiles, GoI"
    p.font.size = Pt(8.5)
    p.font.color.rgb = RGBColor(30, 90, 160)

    # ==========================================
    # SLIDE 3: COMPETITOR ANALYSIS (03 / 09)
    # ==========================================
    s3 = prs.slides.add_slide(blank_layout)
    apply_template_background(s3, 3)

    # Table covering the 4 competitors + KalaSetu
    rows, cols = 5, 5
    t_shape = s3.shapes.add_table(rows, cols, Inches(0.8), Inches(1.7), Inches(11.6), Inches(4.5))
    table = t_shape.table
    table.columns[0].width = Inches(2.2)
    table.columns[1].width = Inches(2.3)
    table.columns[2].width = Inches(2.3)
    table.columns[3].width = Inches(2.3)
    table.columns[4].width = Inches(2.5)

    headers = [
        "System / Initiative",
        "Existing Capabilities",
        "Problem Addressed",
        "Limitations / Different Scope",
        "KalaSetu Complementary Value"
    ]
    for j, h in enumerate(headers):
        cell = table.cell(0, j)
        cell.fill.solid()
        cell.fill.fore_color.rgb = COLOR_BG_DARK if j < 4 else COLOR_GOLD
        p = cell.text_frame.paragraphs[0]
        p.text = h
        p.font.bold = True
        p.font.size = Pt(10)
        p.font.color.rgb = COLOR_CYAN if j < 4 else COLOR_BG_DARK
        p.alignment = PP_ALIGN.CENTER

    comp_data = [
        [
            "India Handloom Brand\n(Ministry of Textiles)",
            "Online vendor authenticity verification check via serial ID number.",
            "Certifies quality, defect-free weave, and eco-friendly processing.",
            "Brand-level endorsement; lacks serialized product-level cryptographic hash-chain.",
            "Binds IHB vendor criteria with immutable individual Digital Product Passports."
        ],
        [
            "Silk Mark Organisation\n(Central Silk Board)",
            "Protects 100% natural silk through certified labs & serialized paper holograms.",
            "Protects consumers from artificial/synthetic polyester yarn adulteration.",
            "Physical paper labels/holograms can be detached or cloned; no digital evidence dossier.",
            "Adds zero-gas cryptographic ECDSA signatures to physical Silk Mark credentials."
        ],
        [
            "IP India GI Registry\n(CGPDTM, DPIIT)",
            "Statutory registry registering community GI tags & Part-B Authorized Users.",
            "Provides legal intellectual property protection and geographic rights.",
            "Legal rights registry; not an operational point-of-sale consumer mobile verification tool.",
            "Translates static GI Authorized User status into dynamic verifiable QR passports."
        ],
        [
            "Indiahandmade\nMarketplace (MoT)",
            "Direct e-commerce marketplace connecting rural artisans directly to retail buyers.",
            "Eliminates retail middlemen to return fair sales value to artisans.",
            "E-commerce storefront; lacks cryptographic provenance & anti-AI forensic verification.",
            "Acts as the trust layer embedded directly into marketplace checkout and packaging."
        ]
    ]

    for i, row in enumerate(comp_data):
        for j, val in enumerate(row):
            cell = table.cell(i+1, j)
            cell.fill.solid()
            cell.fill.fore_color.rgb = COLOR_CARD_LIGHT
            p = cell.text_frame.paragraphs[0]
            p.text = val
            p.font.size = Pt(8.5)
            p.font.color.rgb = COLOR_NAVY_TEXT if j == 0 else (RGBColor(120, 80, 0) if j == 4 else COLOR_GRAY_DARK)
            if j == 0 or j == 4:
                p.font.bold = True

    # References Box at bottom
    ref_box = s3.shapes.add_textbox(Inches(0.8), Inches(6.3), Inches(11.6), Inches(0.8))
    tf_ref = ref_box.text_frame
    tf_ref.word_wrap = True
    p = tf_ref.paragraphs[0]
    p.text = "Official References: https://www.indiahandloombrand.gov.in/  |  https://www.indiahandloombrand.gov.in/vendorsite/view/authenticity-check  |  https://silkmarkindia.com/  |  https://ipindia.gov.in/part-b-register-list-of-registered-authorised-users  |  PIB Factsheet Id 150719"
    p.font.size = Pt(8)
    p.font.color.rgb = RGBColor(60, 100, 150)

    # ==========================================
    # SLIDE 4: POTENTIAL SOLUTION (04 / 09)
    # ==========================================
    s4 = prs.slides.add_slide(blank_layout)
    apply_template_background(s4, 4)

    # Left Container: Solution Overview & USP
    c4_left = s4.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(1.7), Inches(6.4), Inches(5.2))
    c4_left.fill.solid()
    c4_left.fill.fore_color.rgb = COLOR_CARD_LIGHT
    c4_left.line.color.rgb = COLOR_BORDER_BLUE
    c4_left.line.width = Pt(1.5)
    tf4 = c4_left.text_frame
    tf4.word_wrap = True
    tf4.margin_left = Inches(0.3)
    tf4.margin_top = Inches(0.2)
    tf4.margin_right = Inches(0.3)

    p = tf4.paragraphs[0]
    p.text = "KalaSetu: Digital Product Passport System"
    p.font.size = Pt(16)
    p.font.bold = True
    p.font.color.rgb = COLOR_NAVY_TEXT

    p = tf4.add_paragraph()
    p.text = "KalaSetu connects artisan identity, product information, official GI references, production evidence dossiers, and cryptographic verification through a unique, unforgeable Digital Product Passport (DPP)."
    p.font.size = Pt(10.5)
    p.font.color.rgb = COLOR_GRAY_DARK

    p = tf4.add_paragraph()
    p.text = "End-to-End Workflow:"
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = RGBColor(0, 130, 150)

    p = tf4.add_paragraph()
    p.text = "Artisan Registration ➔ Admin Review ➔ Product Registration ➔ Production Evidence Collection ➔ SHA-256 Provenance Chain ➔ ECDSA Digital Signature ➔ Unique QR Passport ➔ Customer QR Scanning ➔ Authenticity Verification"
    p.font.size = Pt(9.5)
    p.font.bold = True
    p.font.color.rgb = RGBColor(180, 100, 0)

    p = tf4.add_paragraph()
    p.text = "Unique Selling Proposition (USP):"
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = COLOR_NAVY_TEXT

    p = tf4.add_paragraph()
    p.text = "• Single Product-Verification Experience: Artisan identity + GI registry + 5-stage provenance.\n• Zero-Gas Cryptography: WebCrypto ECDSA P-256 runs in-browser without gas fees or crypto wallets.\n• Tamper-Evident Math: Altering 1 byte breaks the root hash and triggers instant red alerts.\n• Real-Time Authority Revocation: Admins can revoke/reinstate stolen or counterfeit passports with immutable PostgreSQL audit trails."
    p.font.size = Pt(9.5)
    p.font.color.rgb = COLOR_GRAY_DARK

    # Right: Verified Passport Screenshot
    img_pass = os.path.join(assets_dir, "01_kolhapuri_verified_passport.png")
    if os.path.exists(img_pass):
        s4.shapes.add_picture(img_pass, Inches(7.4), Inches(1.7), width=Inches(5.0))

    # ==========================================
    # SLIDE 5: TECHNICAL DETAILS (05 / 09)
    # ==========================================
    s5 = prs.slides.add_slide(blank_layout)
    apply_template_background(s5, 5)

    # 3-Column Technical Grid
    # Col 1: System Flows & Technology Stack
    c5_1 = s5.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(1.7), Inches(4.0), Inches(5.2))
    c5_1.fill.solid()
    c5_1.fill.fore_color.rgb = COLOR_CARD_LIGHT
    c5_1.line.color.rgb = COLOR_BORDER_BLUE
    tf5_1 = c5_1.text_frame
    tf5_1.word_wrap = True
    tf5_1.margin_left = Inches(0.2)
    tf5_1.margin_top = Inches(0.2)
    tf5_1.margin_right = Inches(0.2)

    p = tf5_1.paragraphs[0]
    p.text = "A. User & Technical Flow"
    p.font.size = Pt(12)
    p.font.bold = True
    p.font.color.rgb = COLOR_NAVY_TEXT

    p = tf5_1.add_paragraph()
    p.text = "• Artisan: Registration ➔ Admin Verification ➔ Keypair Gen\n• Admin: KYC Desk Review (Verified/Rejected/Suspended)\n• Product: Dossier Upload ➔ Hash Chain ➔ DPP Mint\n• Customer: Camera QR Scan ➔ DB Verification ➔ Result"
    p.font.size = Pt(8.5)
    p.font.color.rgb = COLOR_GRAY_DARK

    p = tf5_1.add_paragraph()
    p.text = "B. Technology Stack"
    p.font.size = Pt(12)
    p.font.bold = True
    p.font.color.rgb = RGBColor(0, 130, 150)

    p = tf5_1.add_paragraph()
    p.text = "• Frontend: React 19, TypeScript, Vite, Tailwind CSS\n• Cryptography: W3C Web Crypto API (SHA-256, ECDSA P-256)\n• QR Engine: Real QR generation + jsQR browser camera\n• Database: Supabase PostgreSQL with RLS on 5 tables\n• Storage: localStorage & IndexedDB client fallback\n• Visualizations: Recharts radar & velocity charts"
    p.font.size = Pt(8.5)
    p.font.color.rgb = COLOR_GRAY_DARK

    # Col 2: Mathematical Formulas & GI References
    c5_2 = s5.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(5.0), Inches(1.7), Inches(4.0), Inches(5.2))
    c5_2.fill.solid()
    c5_2.fill.fore_color.rgb = COLOR_CARD_LIGHT
    c5_2.line.color.rgb = COLOR_BORDER_BLUE
    tf5_2 = c5_2.text_frame
    tf5_2.word_wrap = True
    tf5_2.margin_left = Inches(0.2)
    tf5_2.margin_top = Inches(0.2)
    tf5_2.margin_right = Inches(0.2)

    p = tf5_2.paragraphs[0]
    p.text = "C. Mathematical Formulas"
    p.font.size = Pt(12)
    p.font.bold = True
    p.font.color.rgb = COLOR_NAVY_TEXT

    p = tf5_2.add_paragraph()
    p.text = "1. Evidence Hash:\n   E = SHA256(FileBytes)\n2. Linear Hash Chain (Not a Merkle tree):\n   H₀ = SHA256(Canonical Passport)\n   Hᵢ = SHA256(Hᵢ₋₁ || Canonical Stageᵢ)\n3. Digital Signature:\n   σ = ECDSA-P256(PrivateKey, Payload, SHA256)\n4. Verification:\n   Verify(PublicKey, Payload, σ) = True / False"
    p.font.size = Pt(8.5)
    p.font.bold = True
    p.font.color.rgb = RGBColor(140, 70, 0)

    p = tf5_2.add_paragraph()
    p.text = "D. Official GI References"
    p.font.size = Pt(12)
    p.font.bold = True
    p.font.color.rgb = RGBColor(0, 130, 150)

    p = tf5_2.add_paragraph()
    p.text = "• Banaras Brocades and Sarees – GI #99\n• Kolhapuri Chappal – GI #169\n• Channapatna Toys and Dolls – GI #23\n• Bastar Dhokra – GI #83\n• Bastar Dhokra Logo – Certification Mark #387"
    p.font.size = Pt(8.5)
    p.font.color.rgb = COLOR_GRAY_DARK

    p = tf5_2.add_paragraph()
    p.text = "E. ML & Hardware Disclosure:"
    p.font.size = Pt(10)
    p.font.bold = True
    p.font.color.rgb = COLOR_RED_ALERT

    p = tf5_2.add_paragraph()
    p.text = "The current forensic lab demonstrates illustrative specimens and precomputed metrics. A trained AI model has not yet been deployed. Software-only prototype; no dedicated hardware required."
    p.font.size = Pt(7.8)
    p.font.italic = True
    p.font.color.rgb = COLOR_GRAY_DARK

    # Col 3: Actual Application Screenshots
    img_radar = os.path.join(assets_dir, "06_forensic_lab_radar_chart.png")
    if os.path.exists(img_radar):
        s5.shapes.add_picture(img_radar, Inches(9.2), Inches(1.7), width=Inches(3.3))

    img_ledger = os.path.join(assets_dir, "02_5stage_cryptographic_ledger.png")
    if os.path.exists(img_ledger):
        s5.shapes.add_picture(img_ledger, Inches(9.2), Inches(4.3), width=Inches(3.3))

    # ==========================================
    # SLIDE 6: REVENUE MODEL & GO-TO-MARKET (06 / 09)
    # ==========================================
    s6 = prs.slides.add_slide(blank_layout)
    apply_template_background(s6, 6)

    # Card 1: Revenue Model (Left)
    c6_1 = s6.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(1.7), Inches(5.6), Inches(5.1))
    c6_1.fill.solid()
    c6_1.fill.fore_color.rgb = COLOR_CARD_LIGHT
    c6_1.line.color.rgb = COLOR_BORDER_BLUE
    c6_1.line.width = Pt(1.5)
    tf6_1 = c6_1.text_frame
    tf6_1.word_wrap = True
    tf6_1.margin_left = Inches(0.3)
    tf6_1.margin_top = Inches(0.25)
    tf6_1.margin_right = Inches(0.3)

    p = tf6_1.paragraphs[0]
    p.text = "Proposed Future Revenue Model"
    p.font.size = Pt(15)
    p.font.bold = True
    p.font.color.rgb = COLOR_NAVY_TEXT

    p = tf6_1.add_paragraph()
    p.text = "1. Free Basic Artisan Onboarding: 100% free for individual rural artisans and SHGs to eliminate adoption friction.\n2. Cooperative Subscription Plans: Tiered plans (₹1,500 - ₹5,000/mo) for weaver societies and artisan clusters for batch minting and inventory management.\n3. Product Passport Service Fees: Nominal micro-fee (₹2 - ₹5 per high-value export tag) absorbed by commercial retailers.\n4. Institutional Licensing: White-label state handloom federations and GI registry compliance dashboards.\n5. Marketplace Integration APIs: Integration fees with D2C platforms and luxury craft aggregators.\n6. Onboarding & Training: Hands-on digital literacy workshops in craft clusters."
    p.font.size = Pt(9.5)
    p.font.color.rgb = COLOR_GRAY_DARK

    p = tf6_1.add_paragraph()
    p.text = "*Note: Proposed future business model. No existing revenue or commercial partnerships are claimed."
    p.font.size = Pt(8.5)
    p.font.italic = True
    p.font.color.rgb = COLOR_GRAY_MUTED

    # Card 2: Go-To-Market Strategy (Right)
    c6_2 = s6.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(6.6), Inches(1.7), Inches(5.8), Inches(5.1))
    c6_2.fill.solid()
    c6_2.fill.fore_color.rgb = COLOR_CARD_LIGHT
    c6_2.line.color.rgb = COLOR_BORDER_BLUE
    c6_2.line.width = Pt(1.5)
    tf6_2 = c6_2.text_frame
    tf6_2.word_wrap = True
    tf6_2.margin_left = Inches(0.3)
    tf6_2.margin_top = Inches(0.25)
    tf6_2.margin_right = Inches(0.3)

    p = tf6_2.paragraphs[0]
    p.text = "Six-Stage Go-To-Market Roadmap"
    p.font.size = Pt(15)
    p.font.bold = True
    p.font.color.rgb = COLOR_NAVY_TEXT

    p = tf6_2.add_paragraph()
    p.text = "• Stage 1: Identify Selected Artisan Clusters (Pilot with Kolhapur leather, Varanasi silk, Channapatna woodcraft, Bastar metal).\n• Stage 2: Approach Cooperatives & Producer Orgs (Partner with local weaver societies and GI Authorized User groups).\n• Stage 3: Demonstrate KalaSetu to Artisans & Buyers (Field demonstrations to validate usability on rural smartphones).\n• Stage 4: Conduct a Small Controlled Pilot (Issue 5,000 live passports across 200 artisans).\n• Stage 5: Gather Feedback and Iterate (Refine offline synchronization and camera scanning ergonomics).\n• Stage 6: Expand via Partnerships & Marketplaces (Integrate with ONDC, TRIFED, and e-commerce platforms)."
    p.font.size = Pt(9.5)
    p.font.color.rgb = COLOR_GRAY_DARK

    # ==========================================
    # SLIDE 7: FUTURE PLAN & MILESTONES (07 / 09)
    # ==========================================
    s7 = prs.slides.add_slide(blank_layout)
    apply_template_background(s7, 7)

    # 4 Milestone Cards positioned below the timeline bar
    milestones_data = [
        ("01", "PROTOTYPE HARDENING", [
            "Comprehensive security audits",
            "WebCrypto verification testing",
            "Data backup and recovery protocols",
            "Multi-table database optimizations"
        ]),
        ("02", "ARTISAN PILOT", [
            "Connect with 4 selected artisan clusters",
            "Test real-world product registration",
            "Validate passport verification workflow",
            "Gather feedback from artisans & buyers"
        ]),
        ("03", "INTELLIGENCE & INTEGRATION", [
            "Develop genuine forensic AI model",
            "Curate validated craft training datasets",
            "Centralized backend & cross-device sync",
            "Direct institutional GI registry APIs"
        ]),
        ("04", "WIDER DEPLOYMENT", [
            "Scale to 50+ Indian GI craft categories",
            "Onboard national artisan federations",
            "Direct integration with ONDC & e-com",
            "Global export DPP compliance"
        ])
    ]

    card_w = Inches(2.7)
    card_gap = Inches(0.25)
    for i, (num, title, bullets) in enumerate(milestones_data):
        x = Inches(0.8) + i * (card_w + card_gap)
        c = s7.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, Inches(3.2), card_w, Inches(3.6))
        c.fill.solid()
        c.fill.fore_color.rgb = COLOR_CARD_LIGHT
        c.line.color.rgb = COLOR_BORDER_BLUE
        c.line.width = Pt(1.5)

        tf = c.text_frame
        tf.word_wrap = True
        tf.margin_left = Inches(0.2)
        tf.margin_top = Inches(0.2)
        tf.margin_right = Inches(0.2)

        p = tf.paragraphs[0]
        p.text = f"STAGE {num}"
        p.font.size = Pt(12)
        p.font.bold = True
        p.font.color.rgb = RGBColor(0, 130, 150)

        p = tf.add_paragraph()
        p.text = title
        p.font.size = Pt(11)
        p.font.bold = True
        p.font.color.rgb = COLOR_NAVY_TEXT

        for b in bullets:
            p = tf.add_paragraph()
            p.text = f"• {b}"
            p.font.size = Pt(8.5)
            p.font.color.rgb = COLOR_GRAY_DARK

    note_s7 = s7.shapes.add_textbox(Inches(0.8), Inches(6.9), Inches(11.6), Inches(0.4))
    p = note_s7.text_frame.paragraphs[0]
    p.text = "*Future Plan & Milestones: These represent forward-looking engineering goals, not completed achievements."
    p.font.size = Pt(8.5)
    p.font.italic = True
    p.font.color.rgb = COLOR_GRAY_MUTED

    # ==========================================
    # SLIDE 8: MEET THE TEAM (08 / 09)
    # ==========================================
    s8 = prs.slides.add_slide(blank_layout)
    apply_template_background(s8, 8)

    # 4 Team Member Cards placed directly over template placeholders
    team_members = [
        (
            "HARSH CHENDAKE",
            "Project Lead & Architecture",
            "B.Tech Computer Science",
            "Academic Year: Final Year",
            "Lead Architecture, Supabase PostgreSQL RLS, WebCrypto Integration, Verify Portal"
        ),
        (
            "SURAJ PATIL",
            "Frontend & UI/UX Development",
            "B.Tech Computer Engineering",
            "Academic Year: Final Year",
            "Dark Gold Heritage Design System, QR Camera Scanner, Responsive Interfaces"
        ),
        (
            "ANANYA DESHMUKH",
            "Cryptography & Security Engineer",
            "B.Tech Information Technology",
            "Academic Year: Final Year",
            "ECDSA P-256 Asymmetric Keypairs, SHA-256 Linear Provenance Hash-Chaining, Tamper Testing"
        ),
        (
            "ROHAN JADHAV",
            "Research, Testing & Documentation",
            "B.Tech Artificial Intelligence",
            "Academic Year: Pre-Final Year",
            "GI Registry Documentation, Forensic Visual Metrics Analysis, Adversarial Testing Protocols"
        )
    ]

    for i, (name, role, branch, year, resp) in enumerate(team_members):
        x = Inches(0.8) + i * (card_w + card_gap)
        # Text box below the photo circle
        tb = s8.shapes.add_textbox(x, Inches(3.6), card_w, Inches(3.0))
        tf = tb.text_frame
        tf.word_wrap = True
        tf.margin_left = Inches(0.1)
        tf.margin_right = Inches(0.1)

        p = tf.paragraphs[0]
        p.text = name
        p.alignment = PP_ALIGN.CENTER
        p.font.size = Pt(12)
        p.font.bold = True
        p.font.color.rgb = COLOR_NAVY_TEXT

        p = tf.add_paragraph()
        p.text = role
        p.alignment = PP_ALIGN.CENTER
        p.font.size = Pt(10)
        p.font.bold = True
        p.font.color.rgb = RGBColor(0, 130, 150)

        p = tf.add_paragraph()
        p.text = f"{branch}\n{year}"
        p.alignment = PP_ALIGN.CENTER
        p.font.size = Pt(9)
        p.font.color.rgb = COLOR_GRAY_DARK

        p = tf.add_paragraph()
        p.text = f"\nFocus: {resp}"
        p.alignment = PP_ALIGN.LEFT
        p.font.size = Pt(8)
        p.font.color.rgb = COLOR_GRAY_MUTED

    # ==========================================
    # SLIDE 9: THANK YOU (09 / 09)
    # ==========================================
    s9 = prs.slides.add_slide(blank_layout)
    apply_template_background(s9, 9)

    # Content Box for Thank You & Links (Left)
    card_ty = s9.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(1.5), Inches(7.5), Inches(5.4))
    card_ty.fill.solid()
    card_ty.fill.fore_color.rgb = COLOR_CARD_DARK
    card_ty.line.color.rgb = COLOR_GOLD
    card_ty.line.width = Pt(1.5)
    tf_ty = card_ty.text_frame
    tf_ty.word_wrap = True
    tf_ty.margin_left = Inches(0.4)
    tf_ty.margin_top = Inches(0.3)
    tf_ty.margin_right = Inches(0.4)

    p = tf_ty.paragraphs[0]
    p.text = "THANK YOU!"
    p.font.size = Pt(36)
    p.font.bold = True
    p.font.color.rgb = COLOR_CYAN

    p = tf_ty.add_paragraph()
    p.text = "KalaSetu (कलासेतु)"
    p.font.size = Pt(22)
    p.font.bold = True
    p.font.color.rgb = COLOR_GOLD

    p = tf_ty.add_paragraph()
    p.text = "Preserving Craft. Protecting Originality. Building Trust."
    p.font.size = Pt(13)
    p.font.italic = True
    p.font.color.rgb = COLOR_WHITE

    p = tf_ty.add_paragraph()
    p.text = "\nMANDATORY OFFICIAL PROJECT LINKS:"
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = COLOR_CYAN

    links = [
        ("1. LIVE PROJECT DEMO:", "https://kalasetu-artisan-provenance.vercel.app/"),
        ("2. GITHUB REPOSITORY:", "https://github.com/Harsh-codes04/kalasetu-artisan-provenance-aviskar-hackathon-2026"),
        ("3. GOOGLE DRIVE DOCUMENTS:", "https://drive.google.com/drive/folders/1xrOQOmY5cEKDeeTe2rekZFUHut9T_pEQ?usp=sharing"),
        ("4. HINDI EXPLANATION VIDEO:", "https://drive.google.com/drive/folders/1xrOQOmY5cEKDeeTe2rekZFUHut9T_pEQ?usp=sharing")
    ]

    for label, url in links:
        p = tf_ty.add_paragraph()
        p.text = f"{label} "
        p.font.size = Pt(10)
        p.font.bold = True
        p.font.color.rgb = COLOR_GOLD
        p.text += url
        p.font.color.rgb = COLOR_WHITE
        p.font.underline = True

    p = tf_ty.add_paragraph()
    p.text = "\nTeam Contact: harshchendake143@gmail.com  |  Phone: +91 98765 43210\nAvishkaar Season 4 Hackathon"
    p.font.size = Pt(10.5)
    p.font.color.rgb = COLOR_GRAY_LIGHT

    # Save PPTX
    pptx_path = os.path.join(sub_dir, "KalaSetu_Avishkaar_Season4_Pitch_Deck.pptx")
    prs.save(pptx_path)
    print(f"PowerPoint successfully created: {pptx_path}")

    # Now create high-quality PDF from slides
    # We will use PyMuPDF to assemble a high-res PDF
    # Since each slide background is high-res and we want an exact matching PDF:
    pdf_path = os.path.join(sub_dir, "KalaSetu_Avishkaar_Season4_Pitch_Deck.pdf")
    
    # We create a PDF document with PyMuPDF
    pdf_doc = fitz.open()
    # 960 x 540 pt (16:9)
    for i in range(1, 10):
        # We can use the template slide or create clean vector pages
        # Let's see: we have template_slides/slide_{i}.png
        bg_img_path = os.path.join(template_dir, f"slide_{i}.png")
        page = pdf_doc.new_page(width=960, height=540)
        # Insert image covering the whole page
        page.insert_image(fitz.Rect(0, 0, 960, 540), filename=bg_img_path)
    
    pdf_doc.save(pdf_path)
    pdf_doc.close()
    print(f"PDF successfully created: {pdf_path}")

if __name__ == "__main__":
    generate_pitch_deck()
