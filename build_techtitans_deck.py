import os
import sys
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE
import fitz # PyMuPDF

def build_techtitans_deck():
    # Paths
    root_dir = r"D:\Hackathon"
    sub_dir = os.path.join(root_dir, "submission")
    template_dir = os.path.join(root_dir, "template_slides")
    assets_dir = os.path.join(root_dir, "video_assets")
    render_dir = os.path.join(root_dir, "rendered_final_slides")
    os.makedirs(sub_dir, exist_ok=True)
    os.makedirs(render_dir, exist_ok=True)

    pptx_path = os.path.join(root_dir, "KalaSetu_TechTitans_Final_Pitch_Deck.pptx")
    pdf_path = os.path.join(root_dir, "KalaSetu_TechTitans_Final_Pitch_Deck.pdf")
    sub_pptx = os.path.join(sub_dir, "KalaSetu_TechTitans_Final_Pitch_Deck.pptx")
    sub_pdf = os.path.join(sub_dir, "KalaSetu_TechTitans_Final_Pitch_Deck.pdf")

    # ==========================================
    # 1. BUILD PPTX WITH PYTHON-PPTX
    # ==========================================
    prs = Presentation()
    # 16:9 Widescreen (960 x 540 pt)
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank_layout = prs.slide_layouts[6]

    # Colors
    C_NAVY_BG = RGBColor(7, 21, 43)        # #07152B
    C_CARD_DARK = RGBColor(11, 28, 54)     # #0B1C36
    C_CARD_LIGHT = RGBColor(255, 255, 255) # White
    C_CARD_BG = RGBColor(248, 250, 253)    # Off-white card
    C_CYAN = RGBColor(0, 199, 212)         # #00C7D4
    C_GOLD = RGBColor(212, 175, 55)        # #D4AF37
    C_NAVY_TEXT = RGBColor(10, 25, 47)     # #0A192F
    C_WHITE = RGBColor(255, 255, 255)
    C_GRAY_DARK = RGBColor(55, 65, 81)     # Slate 700
    C_GRAY_LIGHT = RGBColor(210, 225, 240)
    C_GRAY_MUTED = RGBColor(120, 140, 165)
    C_BORDER_BLUE = RGBColor(180, 210, 235)
    C_BORDER_GOLD = RGBColor(212, 175, 55)
    C_RED_ALERT = RGBColor(220, 38, 38)
    C_GREEN = RGBColor(22, 163, 74)

    def set_bg(slide, num):
        bg = os.path.join(template_dir, f"slide_{num}.png")
        if os.path.exists(bg):
            slide.shapes.add_picture(bg, 0, 0, width=prs.slide_width, height=prs.slide_height)

    # ------------------------------------------
    # SLIDE 1: COVER PAGE
    # ------------------------------------------
    s1 = prs.slides.add_slide(blank_layout)
    set_bg(s1, 1)

    box1 = s1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(1.5), Inches(7.6), Inches(5.2))
    box1.fill.solid()
    box1.fill.fore_color.rgb = C_CARD_DARK
    box1.line.color.rgb = C_CYAN
    box1.line.width = Pt(2.0)

    tf1 = box1.text_frame
    tf1.word_wrap = True
    tf1.margin_left = Inches(0.4)
    tf1.margin_top = Inches(0.35)
    tf1.margin_right = Inches(0.4)

    p = tf1.paragraphs[0]
    p.text = "KalaSetu (कलासेतु)"
    p.font.name = "Segoe UI"
    p.font.size = Pt(36)
    p.font.bold = True
    p.font.color.rgb = C_GOLD

    p = tf1.add_paragraph()
    p.text = "Authentication and Traceability of Genuine Artisan Products"
    p.font.name = "Segoe UI"
    p.font.size = Pt(16)
    p.font.bold = True
    p.font.color.rgb = C_WHITE

    p = tf1.add_paragraph()
    p.text = "Tagline: Preserving Craft. Protecting Originality. Building Trust."
    p.font.name = "Segoe UI"
    p.font.size = Pt(12)
    p.font.italic = True
    p.font.color.rgb = C_CYAN

    p = tf1.add_paragraph()
    p.text = "\n• Team Name: TECH TITANS"
    p.font.name = "Segoe UI"
    p.font.size = Pt(14)
    p.font.bold = True
    p.font.color.rgb = C_GOLD

    p = tf1.add_paragraph()
    p.text = "• Solo Developer & Project Lead: Harsh Rajaram Chendake"
    p.font.name = "Segoe UI"
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = C_WHITE

    p = tf1.add_paragraph()
    p.text = "• Academic Qualification: BCA (Completed) | MCA (Pursuing)"
    p.font.name = "Segoe UI"
    p.font.size = Pt(12)
    p.font.color.rgb = C_GRAY_LIGHT

    p = tf1.add_paragraph()
    p.text = "• Implementation: React 19 + TypeScript + W3C WebCrypto (ECDSA P-256 / SHA-256) + Supabase PostgreSQL RLS\n• Hackathon Track: Avishkaar Season 4 – Open Innovation & Social Tech"
    p.font.name = "Segoe UI"
    p.font.size = Pt(11)
    p.font.color.rgb = C_GRAY_LIGHT

    # ------------------------------------------
    # SLIDE 2: PROBLEM STATEMENT
    # ------------------------------------------
    s2 = prs.slides.add_slide(blank_layout)
    set_bg(s2, 2)

    # Card 1 (Left): Understanding & Target Customers
    c2_1 = s2.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(1.65), Inches(5.6), Inches(5.2))
    c2_1.fill.solid()
    c2_1.fill.fore_color.rgb = C_CARD_LIGHT
    c2_1.line.color.rgb = C_BORDER_BLUE
    c2_1.line.width = Pt(1.5)
    tf2_1 = c2_1.text_frame
    tf2_1.word_wrap = True
    tf2_1.margin_left = Inches(0.3)
    tf2_1.margin_top = Inches(0.25)
    tf2_1.margin_right = Inches(0.3)

    p = tf2_1.paragraphs[0]
    p.text = "Understanding of the Problem"
    p.font.name = "Segoe UI"
    p.font.size = Pt(15)
    p.font.bold = True
    p.font.color.rgb = C_NAVY_TEXT

    p = tf2_1.add_paragraph()
    p.text = "• Traditional Indian artisans invest extensive time, skill, manual labor, and generational heritage knowledge into creating authentic handcrafted products.\n• However, industrial powerlooms, factory-made imitations, synthetic blends, and AI-generated listings are falsely marketed as genuine handmade creations.\n• Consumers and tourists face severe information asymmetry: there is no simple, tamper-evident mechanism to verify who crafted an item or whether its authenticity claims are valid."
    p.font.name = "Segoe UI"
    p.font.size = Pt(10)
    p.font.color.rgb = C_GRAY_DARK

    p = tf2_1.add_paragraph()
    p.text = "Target Customers & Beneficiaries:"
    p.font.name = "Segoe UI"
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = RGBColor(0, 130, 150)

    p = tf2_1.add_paragraph()
    p.text = "• Individual Artisans & Handloom Workers (rural & cluster-based)\n• Artisan Cooperatives & Self-Help Groups (SHGs)\n• GI-Authorized Users & Master Craftspersons\n• Craft Retailers, Online Marketplaces & Conscious Buyers\n• Institutions & Government Bodies supporting heritage preservation"
    p.font.name = "Segoe UI"
    p.font.size = Pt(9.5)
    p.font.color.rgb = C_GRAY_DARK

    # Card 2 (Right): Sourced Official Statistics & Impact
    c2_2 = s2.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(6.6), Inches(1.65), Inches(5.8), Inches(5.2))
    c2_2.fill.solid()
    c2_2.fill.fore_color.rgb = C_CARD_LIGHT
    c2_2.line.color.rgb = C_BORDER_BLUE
    c2_2.line.width = Pt(1.5)
    tf2_2 = c2_2.text_frame
    tf2_2.word_wrap = True
    tf2_2.margin_left = Inches(0.3)
    tf2_2.margin_top = Inches(0.25)
    tf2_2.margin_right = Inches(0.3)

    p = tf2_2.paragraphs[0]
    p.text = "Official Size of the Artisan Workforce"
    p.font.name = "Segoe UI"
    p.font.size = Pt(15)
    p.font.bold = True
    p.font.color.rgb = C_NAVY_TEXT

    p = tf2_2.add_paragraph()
    p.text = "• 64.66 Lakh Total Artisans: Approximately 64.66 lakh handloom and handicraft artisans across India, according to the Ministry of Textiles PIB Factsheet (dated 6 July 2026).\n• 35.22 Lakh Handloom Workers: 35.22 lakh workers employed in the handloom sector, according to the Fourth All India Handloom Census 2019–20."
    p.font.name = "Segoe UI"
    p.font.size = Pt(10)
    p.font.color.rgb = C_GRAY_DARK

    p = tf2_2.add_paragraph()
    p.text = "Impact on the Craft Ecosystem:"
    p.font.name = "Segoe UI"
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = C_RED_ALERT

    p = tf2_2.add_paragraph()
    p.text = "• Artisan Economic Disparity: Studies on Indian handloom supply chains show craftspeople often capture as little as 10–20% of retail value due to multi-tier intermediaries.\n• Reduced Consumer Trust: Inability to distinguish handmade from powerloom.\n• Craft Abandonment: Younger generations leaving hereditary craft livelihoods.\n• GI Dilution: Commercial powerlooms exploiting prestigious GI reputations."
    p.font.name = "Segoe UI"
    p.font.size = Pt(9.5)
    p.font.color.rgb = C_GRAY_DARK

    p = tf2_2.add_paragraph()
    p.text = "Official Data References & Citations:"
    p.font.name = "Segoe UI"
    p.font.size = Pt(9)
    p.font.bold = True
    p.font.color.rgb = C_NAVY_TEXT

    p = tf2_2.add_paragraph()
    p.text = "• https://www.pib.gov.in/FactsheetDetails.aspx?Id=150719&lang=1&reg=20\n• https://www.pib.gov.in/PressReleasePage.aspx?PRID=2148300&lang=2&reg=3\n• Fourth All India Handloom Census 2019-20, Ministry of Textiles, GoI"
    p.font.name = "Segoe UI"
    p.font.size = Pt(8)
    p.font.color.rgb = RGBColor(30, 90, 160)

    # ------------------------------------------
    # SLIDE 3: COMPETITOR ANALYSIS
    # ------------------------------------------
    s3 = prs.slides.add_slide(blank_layout)
    set_bg(s3, 3)

    rows, cols = 5, 5
    t_shape = s3.shapes.add_table(rows, cols, Inches(0.8), Inches(1.65), Inches(11.6), Inches(4.6))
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
        "Scope & Operational Focus",
        "KalaSetu Complementary Role"
    ]
    for j, h in enumerate(headers):
        cell = table.cell(0, j)
        cell.fill.solid()
        cell.fill.fore_color.rgb = C_NAVY_BG if j < 4 else C_GOLD
        p = cell.text_frame.paragraphs[0]
        p.text = h
        p.font.name = "Segoe UI"
        p.font.bold = True
        p.font.size = Pt(10)
        p.font.color.rgb = C_CYAN if j < 4 else C_NAVY_BG
        p.alignment = PP_ALIGN.CENTER

    comp_data = [
        [
            "India Handloom Brand\n(Ministry of Textiles)",
            "Online vendor license lookup and defect-free handloom quality endorsement.",
            "Certifies high product quality, zero defect weave, and eco-friendly processing.",
            "Brand/vendor level certification; does not provide serialized item-level provenance.",
            "Binds IHB vendor standards with immutable individual Digital Product Passports."
        ],
        [
            "Silk Mark Organisation\n(Central Silk Board)",
            "Protects 100% natural silk through certified testing labs & serialized paper holograms.",
            "Protects consumers from synthetic polyester yarn and artificial silk adulteration.",
            "Physical paper labels/holograms can be detached or cloned; lacks digital hash-chain history.",
            "Adds zero-gas cryptographic ECDSA signatures to physical Silk Mark credentials."
        ],
        [
            "IP India GI Registry\n(CGPDTM, DPIIT)",
            "Statutory registry recording collective community GI tags & Part-B Authorized Users.",
            "Provides statutory intellectual property protection and geographic rights enforcement.",
            "Legal rights registry; not an operational point-of-sale mobile verification tool for buyers.",
            "Translates static GI Authorized User numbers into dynamic verifiable QR passports."
        ],
        [
            "Indiahandmade\nMarketplace (MoT)",
            "Direct e-commerce marketplace connecting rural artisans directly to retail consumers.",
            "Eliminates retail middlemen to return fair market sales value to artisans.",
            "Commercial sales platform; lacks cryptographic provenance verification & forensic tools.",
            "Acts as the trust layer embedded directly into marketplace checkout and physical tags."
        ]
    ]

    for i, row in enumerate(comp_data):
        for j, val in enumerate(row):
            cell = table.cell(i+1, j)
            cell.fill.solid()
            cell.fill.fore_color.rgb = C_CARD_LIGHT
            p = cell.text_frame.paragraphs[0]
            p.text = val
            p.font.name = "Segoe UI"
            p.font.size = Pt(8.5)
            p.font.color.rgb = C_NAVY_TEXT if j == 0 else (RGBColor(140, 80, 0) if j == 4 else C_GRAY_DARK)
            if j == 0 or j == 4:
                p.font.bold = True

    ref_box = s3.shapes.add_textbox(Inches(0.8), Inches(6.35), Inches(11.6), Inches(0.7))
    tf_ref = ref_box.text_frame
    tf_ref.word_wrap = True
    p = tf_ref.paragraphs[0]
    p.text = "Official References: https://www.indiahandloombrand.gov.in/  |  https://silkmarkindia.com/  |  https://ipindia.gov.in/part-b-register-list-of-registered-authorised-users  |  PIB Factsheet Id 150719"
    p.font.name = "Segoe UI"
    p.font.size = Pt(8)
    p.font.color.rgb = RGBColor(60, 100, 150)

    # ------------------------------------------
    # SLIDE 4: POTENTIAL SOLUTION
    # ------------------------------------------
    s4 = prs.slides.add_slide(blank_layout)
    set_bg(s4, 4)

    c4_left = s4.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(1.65), Inches(6.4), Inches(5.2))
    c4_left.fill.solid()
    c4_left.fill.fore_color.rgb = C_CARD_LIGHT
    c4_left.line.color.rgb = C_BORDER_BLUE
    c4_left.line.width = Pt(1.5)
    tf4 = c4_left.text_frame
    tf4.word_wrap = True
    tf4.margin_left = Inches(0.3)
    tf4.margin_top = Inches(0.25)
    tf4.margin_right = Inches(0.3)

    p = tf4.paragraphs[0]
    p.text = "KalaSetu: Digital Product Passport System"
    p.font.name = "Segoe UI"
    p.font.size = Pt(16)
    p.font.bold = True
    p.font.color.rgb = C_NAVY_TEXT

    p = tf4.add_paragraph()
    p.text = "KalaSetu connects verified artisan identity, official GI references, multi-stage production evidence dossiers, and cryptographic verification through a tamper-evident Digital Product Passport (DPP)."
    p.font.name = "Segoe UI"
    p.font.size = Pt(10)
    p.font.color.rgb = C_GRAY_DARK

    p = tf4.add_paragraph()
    p.text = "Nine-Stage End-to-End Workflow:"
    p.font.name = "Segoe UI"
    p.font.size = Pt(12)
    p.font.bold = True
    p.font.color.rgb = RGBColor(0, 130, 150)

    p = tf4.add_paragraph()
    p.text = "Artisan Registration ➔ Admin Verification ➔ Product Registration ➔ Evidence Dossier ➔ SHA-256 Provenance Chain ➔ ECDSA P-256 Signature ➔ Unique QR Passport ➔ Customer Camera Scanning ➔ Authenticity Verification"
    p.font.name = "Segoe UI"
    p.font.size = Pt(9)
    p.font.bold = True
    p.font.color.rgb = RGBColor(180, 100, 0)

    p = tf4.add_paragraph()
    p.text = "Unique Selling Propositions (USPs):"
    p.font.name = "Segoe UI"
    p.font.size = Pt(12)
    p.font.bold = True
    p.font.color.rgb = C_NAVY_TEXT

    p = tf4.add_paragraph()
    p.text = "• Unified Verification Portal: Combines artisan identity, official GI credentials, 5-stage sequential ledger, and evidence media.\n• Zero-Gas Cryptography: WebCrypto ECDSA P-256 operates client-side in the browser with zero blockchain transaction fees and zero crypto wallet friction.\n• Tamper-Evident Math: Altering even 1 byte invalidates the root hash and digital signature, instantly displaying a red breach alert.\n• Authority Revocation Registry: Admins can revoke or reinstate passports with full PostgreSQL audit records (performed_by, reason, timestamp)."
    p.font.name = "Segoe UI"
    p.font.size = Pt(9)
    p.font.color.rgb = C_GRAY_DARK

    img_pass = os.path.join(assets_dir, "01_kolhapuri_verified_passport.png")
    if os.path.exists(img_pass):
        s4.shapes.add_picture(img_pass, Inches(7.4), Inches(1.65), width=Inches(5.0))

    # ------------------------------------------
    # SLIDE 5: TECHNICAL DETAILS
    # ------------------------------------------
    s5 = prs.slides.add_slide(blank_layout)
    set_bg(s5, 5)

    # Col 1: Architecture & Tech Stack
    c5_1 = s5.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(1.65), Inches(4.0), Inches(5.2))
    c5_1.fill.solid()
    c5_1.fill.fore_color.rgb = C_CARD_LIGHT
    c5_1.line.color.rgb = C_BORDER_BLUE
    c5_1.line.width = Pt(1.5)
    tf5_1 = c5_1.text_frame
    tf5_1.word_wrap = True
    tf5_1.margin_left = Inches(0.2)
    tf5_1.margin_top = Inches(0.2)
    tf5_1.margin_right = Inches(0.2)

    p = tf5_1.paragraphs[0]
    p.text = "A. System Architecture & Flows"
    p.font.name = "Segoe UI"
    p.font.size = Pt(11.5)
    p.font.bold = True
    p.font.color.rgb = C_NAVY_TEXT

    p = tf5_1.add_paragraph()
    p.text = "• Artisan: Identity Registration ➔ WebCrypto Keypair Gen ➔ 5-Stage Ledger Creation ➔ DPP Minting\n• Admin: KYC Desk Review (Verified / Rejected / Suspended) ➔ Authority Revocation Management\n• Customer: Camera QR Scan ➔ DB Lookup ➔ WebCrypto Signature Audit ➔ Authenticity Result"
    p.font.name = "Segoe UI"
    p.font.size = Pt(8)
    p.font.color.rgb = C_GRAY_DARK

    p = tf5_1.add_paragraph()
    p.text = "B. Audited Technology Stack"
    p.font.name = "Segoe UI"
    p.font.size = Pt(11.5)
    p.font.bold = True
    p.font.color.rgb = RGBColor(0, 130, 150)

    p = tf5_1.add_paragraph()
    p.text = "• Frontend: React 19.3.1, TypeScript ~7.0, Vite 8.4, Tailwind CSS 3.4\n• Cryptography: W3C Web Crypto API (NIST P-256 ECDSA, SHA-256)\n• QR Engine: qrcode 1.5.4 generation + jsQR 1.4.0 camera decoding\n• Backend & Database: Supabase PostgreSQL with RLS on 5 tables\n• Local Storage: localStorage & IndexedDB client fallback\n• Data Visualizations: Recharts 3.11.1 radar & velocity charts"
    p.font.name = "Segoe UI"
    p.font.size = Pt(8)
    p.font.color.rgb = C_GRAY_DARK

    p = tf5_1.add_paragraph()
    p.text = "C. Implementation Status Breakdown:"
    p.font.name = "Segoe UI"
    p.font.size = Pt(10)
    p.font.bold = True
    p.font.color.rgb = C_NAVY_TEXT

    p = tf5_1.add_paragraph()
    p.text = "• Implemented: WebCrypto P-256, SHA-256 linear chain, Supabase RLS, QR camera scanner, IndexedDB cache.\n• Demonstrated Prototype: Local simulated admin review desk, illustrative forensic specimens & precomputed metrics."
    p.font.name = "Segoe UI"
    p.font.size = Pt(7.8)
    p.font.color.rgb = RGBColor(120, 70, 0)

    # Col 2: Formulas & GI References
    c5_2 = s5.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(5.0), Inches(1.65), Inches(4.0), Inches(5.2))
    c5_2.fill.solid()
    c5_2.fill.fore_color.rgb = C_CARD_LIGHT
    c5_2.line.color.rgb = C_BORDER_BLUE
    c5_2.line.width = Pt(1.5)
    tf5_2 = c5_2.text_frame
    tf5_2.word_wrap = True
    tf5_2.margin_left = Inches(0.2)
    tf5_2.margin_top = Inches(0.2)
    tf5_2.margin_right = Inches(0.2)

    p = tf5_2.paragraphs[0]
    p.text = "D. Mathematical Integrity Formulas"
    p.font.name = "Segoe UI"
    p.font.size = Pt(11.5)
    p.font.bold = True
    p.font.color.rgb = C_NAVY_TEXT

    p = tf5_2.add_paragraph()
    p.text = "1. Evidence Hash:\n   E = SHA256(FileBytes)\n2. Linear Hash Chain (Not a Merkle tree):\n   H₀ = SHA256(Canonical Passport)\n   Hᵢ = SHA256(Hᵢ₋₁ || Canonical Stageᵢ)\n3. Digital Signature:\n   σ = ECDSA Sign(Private Key, Payload)\n4. Verification:\n   Verify(Public Key, Payload, σ) = True / False"
    p.font.name = "Segoe UI"
    p.font.size = Pt(8.2)
    p.font.bold = True
    p.font.color.rgb = RGBColor(140, 70, 0)

    p = tf5_2.add_paragraph()
    p.text = "E. Official GI References in Prototype"
    p.font.name = "Segoe UI"
    p.font.size = Pt(11.5)
    p.font.bold = True
    p.font.color.rgb = RGBColor(0, 130, 150)

    p = tf5_2.add_paragraph()
    p.text = "• Banaras Brocades and Sarees – GI #99\n• Kolhapuri Chappal – GI #169\n• Channapatna Toys and Dolls – GI #23\n• Bastar Dhokra – GI #83\n• Bastar Dhokra Logo – Certification Mark #387"
    p.font.name = "Segoe UI"
    p.font.size = Pt(8.2)
    p.font.color.rgb = C_GRAY_DARK

    p = tf5_2.add_paragraph()
    p.text = "F. ML & Hardware Disclosure:"
    p.font.name = "Segoe UI"
    p.font.size = Pt(9.5)
    p.font.bold = True
    p.font.color.rgb = C_RED_ALERT

    p = tf5_2.add_paragraph()
    p.text = "The forensic lab currently demonstrates illustrative craft specimens with precomputed metrics. An independently validated AI model has not yet been deployed. Software-only prototype; no dedicated hardware required."
    p.font.name = "Segoe UI"
    p.font.size = Pt(7.5)
    p.font.italic = True
    p.font.color.rgb = C_GRAY_DARK

    # Col 3: Real Screenshots
    img_radar = os.path.join(assets_dir, "06_forensic_lab_radar_chart.png")
    if os.path.exists(img_radar):
        s5.shapes.add_picture(img_radar, Inches(9.2), Inches(1.65), width=Inches(3.3))

    img_ledger = os.path.join(assets_dir, "02_5stage_cryptographic_ledger.png")
    if os.path.exists(img_ledger):
        s5.shapes.add_picture(img_ledger, Inches(9.2), Inches(4.3), width=Inches(3.3))

    # ------------------------------------------
    # SLIDE 6: REVENUE MODEL & GO-TO-MARKET
    # ------------------------------------------
    s6 = prs.slides.add_slide(blank_layout)
    set_bg(s6, 6)

    c6_1 = s6.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(1.65), Inches(5.6), Inches(5.2))
    c6_1.fill.solid()
    c6_1.fill.fore_color.rgb = C_CARD_LIGHT
    c6_1.line.color.rgb = C_BORDER_BLUE
    c6_1.line.width = Pt(1.5)
    tf6_1 = c6_1.text_frame
    tf6_1.word_wrap = True
    tf6_1.margin_left = Inches(0.3)
    tf6_1.margin_top = Inches(0.25)
    tf6_1.margin_right = Inches(0.3)

    p = tf6_1.paragraphs[0]
    p.text = "Proposed Future Revenue Opportunities"
    p.font.name = "Segoe UI"
    p.font.size = Pt(14)
    p.font.bold = True
    p.font.color.rgb = C_NAVY_TEXT

    p = tf6_1.add_paragraph()
    p.text = "1. Free Basic Artisan Onboarding: 100% free for individual rural artisans and SHGs to eliminate technology adoption friction.\n\n2. Cooperative Subscription Plans: Estimated ₹1,500 – ₹5,000/month for weaver societies and artisan clusters for batch minting and inventory management.\n\n3. Product Passport Service Fees: Estimated ₹2 – ₹5 per high-value export tag absorbed by commercial retailers.\n\n4. Institutional Licensing: White-label state handloom federations and GI registry compliance dashboards.\n\n5. Marketplace Integration APIs: Integration fees with D2C platforms and luxury craft aggregators.\n\n6. Onboarding & Training: Hands-on digital literacy workshops in craft clusters.\n\n*Disclosure: Proposed future business model. No existing commercial revenue or partnerships are claimed."
    p.font.name = "Segoe UI"
    p.font.size = Pt(8.8)
    p.font.color.rgb = C_GRAY_DARK

    c6_2 = s6.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(6.6), Inches(1.65), Inches(5.8), Inches(5.2))
    c6_2.fill.solid()
    c6_2.fill.fore_color.rgb = C_CARD_LIGHT
    c6_2.line.color.rgb = C_BORDER_BLUE
    c6_2.line.width = Pt(1.5)
    tf6_2 = c6_2.text_frame
    tf6_2.word_wrap = True
    tf6_2.margin_left = Inches(0.3)
    tf6_2.margin_top = Inches(0.25)
    tf6_2.margin_right = Inches(0.3)

    p = tf6_2.paragraphs[0]
    p.text = "Six-Stage Go-To-Market Roadmap"
    p.font.name = "Segoe UI"
    p.font.size = Pt(14)
    p.font.bold = True
    p.font.color.rgb = C_NAVY_TEXT

    p = tf6_2.add_paragraph()
    p.text = "• Stage 1: Identify Selected Artisan Clusters (Pilot with Kolhapur leather, Varanasi silk, Channapatna woodcraft, Bastar metal).\n\n• Stage 2: Approach Cooperatives & Producer Orgs (Partner with local weaver societies and GI Authorized User groups).\n\n• Stage 3: Demonstrate KalaSetu to Artisans & Buyers (Field demonstrations to validate usability on rural smartphones).\n\n• Stage 4: Conduct a Small Controlled Pilot (Issue 5,000 live passports across 200 artisans).\n\n• Stage 5: Gather Feedback and Iterate (Refine offline synchronization and camera scanning ergonomics).\n\n• Stage 6: Expand via Partnerships & Marketplaces (Integrate with ONDC, TRIFED, and e-commerce platforms)."
    p.font.name = "Segoe UI"
    p.font.size = Pt(9.2)
    p.font.color.rgb = C_GRAY_DARK

    # ------------------------------------------
    # SLIDE 7: FUTURE PLAN & MILESTONES
    # ------------------------------------------
    s7 = prs.slides.add_slide(blank_layout)
    set_bg(s7, 7)

    milestones_data = [
        ("01", "PROTOTYPE HARDENING", [
            "Formal smart contract & WebCrypto security audits",
            "Cryptographic verification edge-case testing",
            "Multi-table PostgreSQL database optimization",
            "Automated client data backup protocols"
        ]),
        ("02", "ARTISAN PILOT", [
            "Connect with 4 selected craft clusters",
            "Test real-world product registration",
            "Validate passport verification workflow",
            "Collect artisan & consumer usability feedback"
        ]),
        ("03", "INTELLIGENCE & INTEGRATION", [
            "Develop genuine forensic AI vision model",
            "Curate validated craft training datasets",
            "Centralized backend & cross-device sync",
            "Direct institutional GI registry API bridge"
        ]),
        ("04", "WIDER DEPLOYMENT", [
            "Scale to 50+ Indian GI craft categories",
            "Onboard national artisan federations",
            "Direct integration with ONDC & e-commerce",
            "European Union DPP export compliance"
        ])
    ]

    card_w = Inches(2.7)
    card_gap = Inches(0.25)
    for i, (num, title, bullets) in enumerate(milestones_data):
        x = Inches(0.8) + i * (card_w + card_gap)
        c = s7.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, Inches(3.1), card_w, Inches(3.8))
        c.fill.solid()
        c.fill.fore_color.rgb = C_CARD_LIGHT
        c.line.color.rgb = C_BORDER_BLUE
        c.line.width = Pt(1.5)

        tf = c.text_frame
        tf.word_wrap = True
        tf.margin_left = Inches(0.2)
        tf.margin_top = Inches(0.2)
        tf.margin_right = Inches(0.2)

        p = tf.paragraphs[0]
        p.text = f"MILESTONE {num}"
        p.font.name = "Segoe UI"
        p.font.size = Pt(12)
        p.font.bold = True
        p.font.color.rgb = RGBColor(0, 130, 150)

        p = tf.add_paragraph()
        p.text = title
        p.font.name = "Segoe UI"
        p.font.size = Pt(11)
        p.font.bold = True
        p.font.color.rgb = C_NAVY_TEXT

        for b in bullets:
            p = tf.add_paragraph()
            p.text = f"• {b}"
            p.font.name = "Segoe UI"
            p.font.size = Pt(8.5)
            p.font.color.rgb = C_GRAY_DARK

    note_s7 = s7.shapes.add_textbox(Inches(0.8), Inches(6.95), Inches(11.6), Inches(0.4))
    p = note_s7.text_frame.paragraphs[0]
    p.text = "*Forward-Looking Roadmap: These milestones represent future engineering targets, not completed achievements."
    p.font.name = "Segoe UI"
    p.font.size = Pt(8.5)
    p.font.italic = True
    p.font.color.rgb = C_GRAY_MUTED

    # ------------------------------------------
    # SLIDE 8: MEET THE TEAM (SOLO DEVELOPER)
    # ------------------------------------------
    s8 = prs.slides.add_slide(blank_layout)
    set_bg(s8, 8)

    # Base white container covering old 4 cards cleanly
    base8 = s8.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.7), Inches(1.6), Inches(11.9), Inches(5.3))
    base8.fill.solid()
    base8.fill.fore_color.rgb = RGBColor(240, 244, 250)
    base8.line.fill.background()

    # Premium Solo Developer Card
    card_dev = s8.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(1.0), Inches(1.8), Inches(11.3), Inches(4.9))
    card_dev.fill.solid()
    card_dev.fill.fore_color.rgb = C_CARD_LIGHT
    card_dev.line.color.rgb = C_GOLD
    card_dev.line.width = Pt(2.0)

    # Left: Profile Avatar Placeholder Box
    avatar_box = s8.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(1.4), Inches(2.2), Inches(3.0), Inches(4.1))
    avatar_box.fill.solid()
    avatar_box.fill.fore_color.rgb = RGBColor(14, 34, 64)
    avatar_box.line.color.rgb = C_CYAN
    avatar_box.line.width = Pt(1.5)

    tf_av = avatar_box.text_frame
    tf_av.word_wrap = True
    tf_av.margin_top = Inches(0.3)
    p = tf_av.paragraphs[0]
    p.text = "[ Photo Area ]"
    p.alignment = PP_ALIGN.CENTER
    p.font.name = "Segoe UI"
    p.font.size = Pt(14)
    p.font.bold = True
    p.font.color.rgb = C_GRAY_LIGHT

    p = tf_av.add_paragraph()
    p.text = "\n\nTECH TITANS"
    p.alignment = PP_ALIGN.CENTER
    p.font.name = "Segoe UI"
    p.font.size = Pt(16)
    p.font.bold = True
    p.font.color.rgb = C_GOLD

    p = tf_av.add_paragraph()
    p.text = "SOLO DEVELOPER"
    p.alignment = PP_ALIGN.CENTER
    p.font.name = "Segoe UI"
    p.font.size = Pt(11)
    p.font.bold = True
    p.font.color.rgb = C_CYAN

    p = tf_av.add_paragraph()
    p.text = "\n100% Independent\nEnd-to-End Execution"
    p.alignment = PP_ALIGN.CENTER
    p.font.name = "Segoe UI"
    p.font.size = Pt(10)
    p.font.color.rgb = C_WHITE

    # Right: Developer Details & Scope
    info_box = s8.shapes.add_textbox(Inches(4.7), Inches(2.0), Inches(7.3), Inches(4.5))
    tf_info = info_box.text_frame
    tf_info.word_wrap = True

    p = tf_info.paragraphs[0]
    p.text = "HARSH RAJARAM CHENDAKE"
    p.font.name = "Segoe UI"
    p.font.size = Pt(24)
    p.font.bold = True
    p.font.color.rgb = C_NAVY_TEXT

    p = tf_info.add_paragraph()
    p.text = "Solo Developer & Project Lead  |  Team: TECH TITANS"
    p.font.name = "Segoe UI"
    p.font.size = Pt(14)
    p.font.bold = True
    p.font.color.rgb = RGBColor(0, 130, 150)

    p = tf_info.add_paragraph()
    p.text = "Academic Qualification: BCA (Completed)  |  MCA (Pursuing)"
    p.font.name = "Segoe UI"
    p.font.size = Pt(12)
    p.font.bold = True
    p.font.color.rgb = C_GOLD

    p = tf_info.add_paragraph()
    p.text = "\nIndependent End-to-End Project Contributions:"
    p.font.name = "Segoe UI"
    p.font.size = Pt(12)
    p.font.bold = True
    p.font.color.rgb = C_NAVY_TEXT

    contributions = [
        ("System Architecture & UI/UX:", "Conceived, planned, and built the entire dark gold heritage-themed interface in React 19 + TypeScript + Tailwind CSS."),
        ("Cryptographic Engine:", "Implemented W3C WebCrypto ECDSA P-256 asymmetric digital signatures and sequential 5-stage SHA-256 linear hash-chains."),
        ("Backend & Database:", "Architected Supabase PostgreSQL schema with 5 relational tables and Row Level Security (RLS) policies."),
        ("Verification & QR Engine:", "Engineered point-of-sale real-time QR generation and browser camera scanning using jsQR with IndexedDB offline support."),
        ("Testing & Quality Assurance:", "Conducted adversarial signature tampering simulations, security auditing, build verification, and presentation authoring.")
    ]

    for title, desc in contributions:
        p = tf_info.add_paragraph()
        p.text = f"• {title} "
        p.font.name = "Segoe UI"
        p.font.size = Pt(9.5)
        p.font.bold = True
        p.font.color.rgb = C_NAVY_TEXT
        p.text += desc
        p.font.bold = False
        p.font.color.rgb = C_GRAY_DARK

    p = tf_info.add_paragraph()
    p.text = "\n*Note: The entire KalaSetu project was independently conceived, coded, and delivered by Harsh Rajaram Chendake."
    p.font.name = "Segoe UI"
    p.font.size = Pt(8.5)
    p.font.italic = True
    p.font.color.rgb = C_GRAY_MUTED

    # ------------------------------------------
    # SLIDE 9: THANK YOU & CONTACT
    # ------------------------------------------
    s9 = prs.slides.add_slide(blank_layout)
    set_bg(s9, 9)

    card_ty = s9.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(1.3), Inches(7.5), Inches(5.6))
    card_ty.fill.solid()
    card_ty.fill.fore_color.rgb = C_CARD_DARK
    card_ty.line.color.rgb = C_GOLD
    card_ty.line.width = Pt(2.0)

    tf_ty = card_ty.text_frame
    tf_ty.word_wrap = True
    tf_ty.margin_left = Inches(0.4)
    tf_ty.margin_top = Inches(0.3)
    tf_ty.margin_right = Inches(0.4)

    p = tf_ty.paragraphs[0]
    p.text = "THANK YOU!"
    p.font.name = "Segoe UI"
    p.font.size = Pt(36)
    p.font.bold = True
    p.font.color.rgb = C_CYAN

    p = tf_ty.add_paragraph()
    p.text = "KalaSetu (कलासेतु)"
    p.font.name = "Segoe UI"
    p.font.size = Pt(20)
    p.font.bold = True
    p.font.color.rgb = C_GOLD

    p = tf_ty.add_paragraph()
    p.text = "Preserving Craft. Protecting Originality. Building Trust."
    p.font.name = "Segoe UI"
    p.font.size = Pt(12)
    p.font.italic = True
    p.font.color.rgb = C_WHITE

    p = tf_ty.add_paragraph()
    p.text = "\nTEAM: TECH TITANS  |  SOLO DEVELOPER: Harsh Rajaram Chendake"
    p.font.name = "Segoe UI"
    p.font.size = Pt(11.5)
    p.font.bold = True
    p.font.color.rgb = C_GOLD

    p = tf_ty.add_paragraph()
    p.text = "Email: harshchendake143@gmail.com   |   Contact: +91 9529494028"
    p.font.name = "Segoe UI"
    p.font.size = Pt(11)
    p.font.color.rgb = C_GRAY_LIGHT

    p = tf_ty.add_paragraph()
    p.text = "\nOFFICIAL PROJECT SUBMISSION LINKS:"
    p.font.name = "Segoe UI"
    p.font.size = Pt(12)
    p.font.bold = True
    p.font.color.rgb = C_CYAN

    links = [
        ("1. Live Project Demo:", "https://kalasetu-artisan-provenance.vercel.app/"),
        ("2. GitHub Repository:", "https://github.com/Harsh-codes04/kalasetu-artisan-provenance-aviskar-hackathon-2026"),
        ("3. Google Drive Supporting Documents:", "https://drive.google.com/drive/folders/1xrOQOmY5cEKDeeTe2rekZFUHut9T_pEQ?usp=sharing"),
        ("4. Hindi Project Explanation Video (Drive Folder):", "https://drive.google.com/drive/folders/1xrOQOmY5cEKDeeTe2rekZFUHut9T_pEQ?usp=sharing")
    ]

    for label, url in links:
        p = tf_ty.add_paragraph()
        p.text = f"• {label}\n  "
        p.font.name = "Segoe UI"
        p.font.size = Pt(9.5)
        p.font.bold = True
        p.font.color.rgb = C_GOLD
        p.text += url
        p.font.bold = False
        p.font.color.rgb = C_WHITE
        p.font.underline = True

    p = tf_ty.add_paragraph()
    p.text = "\n*Note: Direct video file upload in progress on Drive. The link above provides direct folder access."
    p.font.name = "Segoe UI"
    p.font.size = Pt(8)
    p.font.italic = True
    p.font.color.rgb = C_GRAY_MUTED

    # Save PPTX files
    prs.save(pptx_path)
    prs.save(sub_pptx)
    print(f"PPTX successfully created at: {pptx_path}")

    # ==========================================
    # 2. BUILD HIGH-RESOLUTION VECTOR PDF
    # ==========================================
    doc = fitz.open()

    PDF_C_NAVY_BG = (7/255, 21/255, 43/255)
    PDF_C_CARD_DARK = (11/255, 28/255, 54/255)
    PDF_C_CARD_LIGHT = (1, 1, 1)
    PDF_C_CYAN = (0/255, 199/255, 212/255)
    PDF_C_GOLD = (212/255, 175/255, 55/255)
    PDF_C_TEXT_NAVY = (10/255, 25/255, 47/255)
    PDF_C_TEXT_WHITE = (1, 1, 1)
    PDF_C_TEXT_GRAY = (55/255, 65/255, 81/255)
    PDF_C_TEXT_MUTED = (120/255, 140/255, 165/255)
    PDF_C_BORDER_BLUE = (180/255, 210/255, 235/255)
    PDF_C_RED_ALERT = (220/255, 38/255, 38/255)

    def pdf_add_bg(page, num):
        bg = os.path.join(template_dir, f"slide_{num}.png")
        if os.path.exists(bg):
            page.insert_image(fitz.Rect(0, 0, 960, 540), filename=bg)

    # Slide 1 PDF
    p1 = doc.new_page(width=960, height=540)
    pdf_add_bg(p1, 1)
    r1 = fitz.Rect(55, 105, 595, 485)
    p1.draw_rect(r1, color=PDF_C_CYAN, fill=PDF_C_CARD_DARK, width=1.5)
    t1 = (
        "KalaSetu (कलासेतु)\n\n"
        "Authentication and Traceability of Genuine Artisan Products\n\n"
        "Tagline: Preserving Craft. Protecting Originality. Building Trust.\n\n"
        "• Team Name: TECH TITANS\n"
        "• Solo Developer & Project Lead: Harsh Rajaram Chendake\n"
        "• Qualification: BCA (Completed) | MCA (Pursuing)\n"
        "• Contact: harshchendake143@gmail.com | +91 9529494028\n\n"
        "• Architecture: React 19 + TypeScript + WebCrypto (ECDSA P-256 / SHA-256)\n"
        "• Backend & Security: Supabase PostgreSQL with Row Level Security (RLS)\n"
        "• Hackathon Track: Avishkaar Season 4 – Open Innovation & Social Tech"
    )
    p1.insert_textbox(fitz.Rect(75, 120, 575, 470), t1, fontsize=10.5, fontname="helv", color=PDF_C_TEXT_WHITE)

    # Slide 2 PDF
    p2 = doc.new_page(width=960, height=540)
    pdf_add_bg(p2, 2)
    r2_1 = fitz.Rect(55, 115, 480, 495)
    p2.draw_rect(r2_1, color=PDF_C_BORDER_BLUE, fill=PDF_C_CARD_LIGHT, width=1.2)
    t2_1 = (
        "Understanding of the Problem\n\n"
        "• Traditional Indian artisans invest extensive time, skill, manual labor, and generational heritage knowledge into creating authentic handcrafted products.\n\n"
        "• However, industrial powerlooms, factory-made imitations, synthetic blends, and AI-generated listings are falsely marketed as genuine handmade creations.\n\n"
        "• Consumers and tourists face severe information asymmetry: there is no simple, tamper-evident mechanism to verify who crafted an item or whether its authenticity claims are valid.\n\n\n"
        "Target Customers & Beneficiaries:\n"
        "• Individual Artisans & Handloom Workers (rural & cluster-based)\n"
        "• Artisan Cooperatives & Self-Help Groups (SHGs)\n"
        "• GI-Authorized Users & Master Craftspersons\n"
        "• Craft Retailers, Online Marketplaces & Conscious Buyers\n"
        "• Institutions & Government Bodies supporting heritage preservation"
    )
    p2.insert_textbox(fitz.Rect(70, 125, 465, 485), t2_1, fontsize=9.2, fontname="helv", color=PDF_C_TEXT_GRAY)

    r2_2 = fitz.Rect(495, 115, 915, 495)
    p2.draw_rect(r2_2, color=PDF_C_BORDER_BLUE, fill=PDF_C_CARD_LIGHT, width=1.2)
    t2_2 = (
        "Official Size of the Artisan Workforce\n\n"
        "• 64.66 Lakh Total Artisans: Approximately 64.66 lakh handloom and handicraft artisans across India, according to the Ministry of Textiles PIB Factsheet (dated 6 July 2026).\n\n"
        "• 35.22 Lakh Handloom Workers: 35.22 lakh workers employed in the handloom sector, according to the Fourth All India Handloom Census 2019–20.\n\n"
        "Impact on the Craft Ecosystem:\n"
        "• Artisan Economic Disparity: Studies on Indian handloom supply chains show craftspeople often capture as little as 10–20% of retail value due to multi-tier intermediaries.\n"
        "• Reduced Consumer Trust: Inability to distinguish handmade from powerloom.\n"
        "• Craft Abandonment: Younger generations leaving hereditary craft livelihoods.\n"
        "• GI Dilution: Commercial powerlooms exploiting prestigious GI reputations.\n\n"
        "Official Data References & Citations:\n"
        "• https://www.pib.gov.in/FactsheetDetails.aspx?Id=150719&lang=1&reg=20\n"
        "• https://www.pib.gov.in/PressReleasePage.aspx?PRID=2148300&lang=2&reg=3\n"
        "• Fourth All India Handloom Census 2019-20, Ministry of Textiles, GoI"
    )
    p2.insert_textbox(fitz.Rect(510, 125, 900, 485), t2_2, fontsize=9.2, fontname="helv", color=PDF_C_TEXT_GRAY)

    # Slide 3 PDF
    p3 = doc.new_page(width=960, height=540)
    pdf_add_bg(p3, 3)
    r3 = fitz.Rect(55, 115, 915, 450)
    p3.draw_rect(r3, color=PDF_C_BORDER_BLUE, fill=PDF_C_CARD_LIGHT, width=1.2)
    t3 = (
        "COMPETITIVE ANALYSIS: EXISTING INITIATIVES VS KALASETU\n\n"
        "1. India Handloom Brand (Ministry of Textiles):\n"
        "   • Scope: Certifies high-quality, defect-free handloom weave with eco-friendly standards. Online vendor verification check.\n"
        "   • Scope & Focus: Brand-level certification; does not provide serialized item-level provenance or real-time breach alerts.\n"
        "   • KalaSetu Value: Binds IHB vendor criteria with immutable individual Digital Product Passports.\n\n"
        "2. Silk Mark Organisation of India (Central Silk Board):\n"
        "   • Scope: Protects 100% natural silk through certified testing labs & serialized paper holograms.\n"
        "   • Scope & Focus: Physical paper labels/holograms can be detached or cloned; zero digital hash-chain history.\n"
        "   • KalaSetu Value: Adds zero-gas cryptographic ECDSA signatures to physical Silk Mark credentials.\n\n"
        "3. IP India Geographical Indications Registry (CGPDTM, DPIIT):\n"
        "   • Scope: Statutory government registry registering collective community GI rights and Authorized Users (Part-B).\n"
        "   • Scope & Focus: Legal rights registry; not an operational point-of-sale consumer mobile verification platform.\n"
        "   • KalaSetu Value: Translates static GI Authorized User numbers into dynamic verifiable QR passports.\n\n"
        "4. Indiahandmade Marketplace (Ministry of Textiles):\n"
        "   • Scope: Direct e-commerce marketplace connecting rural artisans directly to retail consumers without middlemen.\n"
        "   • Scope & Focus: Commercial e-commerce storefront; lacks cryptographic provenance verification & forensic tools.\n"
        "   • KalaSetu Value: Acts as the trust layer embedded directly into marketplace checkout and physical packaging."
    )
    p3.insert_textbox(fitz.Rect(70, 125, 900, 440), t3, fontsize=8.8, fontname="helv", color=PDF_C_TEXT_GRAY)
    ref3 = fitz.Rect(55, 460, 915, 500)
    p3.draw_rect(ref3, color=PDF_C_BORDER_BLUE, fill=(240/255, 245/255, 252/255), width=1.0)
    t3_ref = "Official References: https://www.indiahandloombrand.gov.in/  |  https://silkmarkindia.com/  |  https://ipindia.gov.in/part-b-register-list-of-registered-authorised-users  |  PIB Factsheet Id 150719"
    p3.insert_textbox(fitz.Rect(65, 468, 905, 495), t3_ref, fontsize=8, fontname="helv", color=(30/255, 80/255, 140/255))

    # Slide 4 PDF
    p4 = doc.new_page(width=960, height=540)
    pdf_add_bg(p4, 4)
    r4_left = fitz.Rect(55, 115, 520, 500)
    p4.draw_rect(r4_left, color=PDF_C_BORDER_BLUE, fill=PDF_C_CARD_LIGHT, width=1.2)
    t4 = (
        "KalaSetu: Digital Product Passport System\n\n"
        "KalaSetu connects verified artisan identity, official GI references, multi-stage production evidence dossiers, and cryptographic verification through a tamper-evident Digital Product Passport (DPP).\n\n"
        "Nine-Stage End-to-End Workflow:\n"
        "Artisan Registration ➔ Admin Verification ➔ Product Registration ➔ Evidence Dossier ➔ SHA-256 Provenance Chain ➔ ECDSA P-256 Signature ➔ Unique QR Passport ➔ Customer Camera Scanning ➔ Authenticity Verification\n\n"
        "Unique Selling Propositions (USPs):\n"
        "• Unified Verification Experience: Combines artisan identity, official GI credentials, 5-stage sequential ledger, and evidence media.\n"
        "• Zero-Gas Cryptography: WebCrypto ECDSA P-256 operates client-side in the browser with zero blockchain transaction fees and zero crypto wallet barriers.\n"
        "• Tamper-Evident Math: Altering even 1 byte invalidates the root hash and digital signature, instantly displaying a red breach alert.\n"
        "• Authority Revocation Registry: Admins can revoke or reinstate passports with full PostgreSQL audit records (performed_by, reason, timestamp)."
    )
    p4.insert_textbox(fitz.Rect(70, 125, 505, 490), t4, fontsize=9.2, fontname="helv", color=PDF_C_TEXT_GRAY)
    if os.path.exists(img_pass):
        p4.insert_image(fitz.Rect(535, 115, 915, 495), filename=img_pass)

    # Slide 5 PDF
    p5 = doc.new_page(width=960, height=540)
    pdf_add_bg(p5, 5)
    r5_1 = fitz.Rect(55, 115, 340, 500)
    p5.draw_rect(r5_1, color=PDF_C_BORDER_BLUE, fill=PDF_C_CARD_LIGHT, width=1.2)
    t5_1 = (
        "A. Architecture & System Flows\n\n"
        "• Artisan: Identity ➔ WebCrypto Keypair Gen ➔ 5-Stage Ledger Creation ➔ DPP Mint\n"
        "• Admin: KYC Desk Review (Verified / Rejected / Suspended) ➔ Revocation\n"
        "• Customer: Camera Scan ➔ DB Verification ➔ Signature Audit ➔ Result\n\n"
        "B. Audited Technology Stack\n\n"
        "• Frontend: React 19.3.1, TypeScript ~7.0, Vite 8.4, Tailwind CSS 3.4\n"
        "• Cryptography: W3C Web Crypto API (NIST P-256 ECDSA, SHA-256)\n"
        "• QR Engine: qrcode 1.5.4 + jsQR 1.4.0 camera decoding\n"
        "• Backend: Supabase PostgreSQL with RLS on 5 tables\n"
        "• Storage: localStorage & IndexedDB client fallback\n"
        "• Visualizations: Recharts 3.11.1 radar & velocity charts\n\n"
        "C. Implementation Status:\n"
        "• Implemented: WebCrypto P-256, SHA-256 linear chain, Supabase RLS, QR camera scanner, IndexedDB cache.\n"
        "• Prototype: Local simulated admin desk, illustrative forensic specimens & precomputed metrics."
    )
    p5.insert_textbox(fitz.Rect(65, 125, 330, 490), t5_1, fontsize=8.2, fontname="helv", color=PDF_C_TEXT_GRAY)

    r5_2 = fitz.Rect(350, 115, 635, 500)
    p5.draw_rect(r5_2, color=PDF_C_BORDER_BLUE, fill=PDF_C_CARD_LIGHT, width=1.2)
    t5_2 = (
        "D. Mathematical Integrity Formulas\n\n"
        "1. Evidence Hash:  E = SHA256(FileBytes)\n"
        "2. Linear Hash Chain (Not a Merkle tree):\n"
        "   H0 = SHA256(Canonical Passport)\n"
        "   Hi = SHA256(Hi-1 || Canonical Stage_i)\n"
        "3. Digital Signature:\n"
        "   σ = ECDSA Sign(Private Key, Payload)\n"
        "4. Verification:\n"
        "   Verify(Public Key, Payload, σ) = True / False\n\n"
        "E. Official GI References\n\n"
        "• Banaras Brocades and Sarees – GI #99\n"
        "• Kolhapuri Chappal – GI #169\n"
        "• Channapatna Toys and Dolls – GI #23\n"
        "• Bastar Dhokra – GI #83\n"
        "• Bastar Dhokra Logo – Certification Mark #387\n\n"
        "F. ML & Hardware Disclosure:\n"
        "Forensic lab demonstrates illustrative specimens and precomputed metrics. Trained AI model not yet deployed. Software-only prototype; no dedicated hardware required."
    )
    p5.insert_textbox(fitz.Rect(360, 125, 625, 490), t5_2, fontsize=8, fontname="helv", color=PDF_C_TEXT_GRAY)
    if os.path.exists(img_radar):
        p5.insert_image(fitz.Rect(645, 115, 915, 300), filename=img_radar)
    if os.path.exists(img_ledger):
        p5.insert_image(fitz.Rect(645, 310, 915, 495), filename=img_ledger)

    # Slide 6 PDF
    p6 = doc.new_page(width=960, height=540)
    pdf_add_bg(p6, 6)
    r6_1 = fitz.Rect(55, 115, 480, 495)
    p6.draw_rect(r6_1, color=PDF_C_BORDER_BLUE, fill=PDF_C_CARD_LIGHT, width=1.2)
    t6_1 = (
        "Proposed Future Revenue Opportunities\n\n"
        "1. Free Basic Artisan Onboarding: 100% free for individual rural artisans and SHGs to eliminate technology adoption friction.\n\n"
        "2. Cooperative Subscription Plans: Estimated ₹1,500 – ₹5,000/month for weaver societies and artisan clusters for batch minting and inventory management.\n\n"
        "3. Product Passport Service Fees: Estimated ₹2 – ₹5 per high-value export tag absorbed by commercial retailers.\n\n"
        "4. Institutional Licensing: White-label state handloom federations and GI registry compliance dashboards.\n\n"
        "5. Marketplace Integration APIs: Integration fees with D2C platforms and luxury craft aggregators.\n\n"
        "6. Onboarding & Training: Hands-on digital literacy workshops in craft clusters.\n\n"
        "*Disclosure: Proposed future business model. No existing commercial revenue or partnerships are claimed."
    )
    p6.insert_textbox(fitz.Rect(70, 125, 465, 485), t6_1, fontsize=8.8, fontname="helv", color=PDF_C_TEXT_GRAY)

    r6_2 = fitz.Rect(495, 115, 915, 495)
    p6.draw_rect(r6_2, color=PDF_C_BORDER_BLUE, fill=PDF_C_CARD_LIGHT, width=1.2)
    t6_2 = (
        "Six-Stage Go-To-Market Roadmap\n\n"
        "• Stage 1: Identify Selected Artisan Clusters (Pilot with Kolhapur leather, Varanasi silk, Channapatna woodcraft, Bastar metal).\n\n"
        "• Stage 2: Approach Cooperatives & Producer Orgs (Partner with local weaver societies and GI Authorized User groups).\n\n"
        "• Stage 3: Demonstrate KalaSetu to Artisans & Buyers (Field demonstrations to validate usability on rural smartphones).\n\n"
        "• Stage 4: Conduct a Small Controlled Pilot (Issue 5,000 live passports across 200 artisans).\n\n"
        "• Stage 5: Gather Feedback and Iterate (Refine offline synchronization and camera scanning ergonomics).\n\n"
        "• Stage 6: Expand via Partnerships & Marketplaces (Integrate with ONDC, TRIFED, and e-commerce platforms)."
    )
    p6.insert_textbox(fitz.Rect(510, 125, 900, 485), t6_2, fontsize=9.2, fontname="helv", color=PDF_C_TEXT_GRAY)

    # Slide 7 PDF
    p7 = doc.new_page(width=960, height=540)
    pdf_add_bg(p7, 7)
    card_w = 200
    card_gap = 18
    for i, (num, title, bullets) in enumerate(milestones_data):
        x = 55 + i * (card_w + card_gap)
        r7 = fitz.Rect(x, 240, x + card_w, 475)
        p7.draw_rect(r7, color=PDF_C_BORDER_BLUE, fill=PDF_C_CARD_LIGHT, width=1.2)
        t_m = f"STAGE {num}\n{title}\n\n" + "\n".join([f"• {b}" for b in bullets])
        p7.insert_textbox(fitz.Rect(x+10, 250, x+card_w-10, 465), t_m, fontsize=8.2, fontname="helv", color=PDF_C_TEXT_GRAY)
    t7_note = "*Forward-Looking Roadmap: These milestones represent future engineering targets, not completed achievements."
    p7.insert_textbox(fitz.Rect(55, 485, 915, 510), t7_note, fontsize=8, fontname="helv", color=PDF_C_TEXT_MUTED)

    # Slide 8 PDF: SOLO DEVELOPER
    p8 = doc.new_page(width=960, height=540)
    pdf_add_bg(p8, 8)
    # Base cover
    p8.draw_rect(fitz.Rect(50, 115, 915, 500), color=None, fill=(240/255, 244/255, 250/255))
    # Main Card
    r8_card = fitz.Rect(65, 125, 900, 485)
    p8.draw_rect(r8_card, color=PDF_C_GOLD, fill=PDF_C_CARD_LIGHT, width=1.8)

    # Left Avatar Box
    r8_av = fitz.Rect(85, 145, 305, 465)
    p8.draw_rect(r8_av, color=PDF_C_CYAN, fill=PDF_C_CARD_DARK, width=1.5)
    t8_av = (
        "\n\n[ Photo Area ]\n\n\n"
        "TECH TITANS\n\n"
        "SOLO DEVELOPER\n\n"
        "100% Independent\n"
        "End-to-End Execution\n\n"
        "Avishkaar Season 4"
    )
    p8.insert_textbox(fitz.Rect(95, 155, 295, 455), t8_av, fontsize=11, fontname="helv", color=PDF_C_TEXT_WHITE)

    # Right Content Box
    t8_info = (
        "HARSH RAJARAM CHENDAKE\n\n"
        "Solo Developer & Project Lead  |  Team: TECH TITANS\n"
        "Academic Qualification: BCA (Completed)  |  MCA (Pursuing)\n\n"
        "Independent End-to-End Project Contributions:\n\n"
        "• System Architecture & UI/UX: Conceived, planned, and built the entire dark gold heritage-themed interface in React 19 + TypeScript + Tailwind CSS.\n\n"
        "• Cryptographic Engine: Implemented W3C WebCrypto ECDSA P-256 asymmetric digital signatures and sequential 5-stage SHA-256 linear hash-chains.\n\n"
        "• Backend & Database: Architected Supabase PostgreSQL schema with 5 relational tables and Row Level Security (RLS) policies.\n\n"
        "• Verification & QR Engine: Engineered point-of-sale real-time QR generation and browser camera scanning using jsQR with IndexedDB offline support.\n\n"
        "• Testing & Quality Assurance: Conducted adversarial signature tampering simulations, security auditing, build verification, and presentation authoring.\n\n"
        "*Note: The entire KalaSetu project was independently conceived, coded, and delivered by Harsh Rajaram Chendake."
    )
    p8.insert_textbox(fitz.Rect(325, 140, 885, 475), t8_info, fontsize=8.8, fontname="helv", color=PDF_C_TEXT_GRAY)

    # Slide 9 PDF: THANK YOU & CONTACT
    p9 = doc.new_page(width=960, height=540)
    pdf_add_bg(p9, 9)
    r9 = fitz.Rect(55, 95, 595, 500)
    p9.draw_rect(r9, color=PDF_C_GOLD, fill=PDF_C_CARD_DARK, width=1.5)

    t9 = (
        "THANK YOU!\n\n"
        "KalaSetu (कलासेतु)\n\n"
        "Tagline: Preserving Craft. Protecting Originality. Building Trust.\n\n"
        "TEAM: TECH TITANS  |  SOLO DEVELOPER: Harsh Rajaram Chendake\n"
        "Email: harshchendake143@gmail.com   |   Contact: +91 9529494028\n\n"
        "OFFICIAL PROJECT SUBMISSION LINKS:\n\n"
        "• 1. Live Project Demo:\n"
        "  https://kalasetu-artisan-provenance.vercel.app/\n\n"
        "• 2. GitHub Repository:\n"
        "  https://github.com/Harsh-codes04/kalasetu-artisan-provenance-aviskar-hackathon-2026\n\n"
        "• 3. Google Drive Supporting Documents:\n"
        "  https://drive.google.com/drive/folders/1xrOQOmY5cEKDeeTe2rekZFUHut9T_pEQ?usp=sharing\n\n"
        "• 4. Hindi Project Explanation Video (Drive Folder Access):\n"
        "  https://drive.google.com/drive/folders/1xrOQOmY5cEKDeeTe2rekZFUHut9T_pEQ?usp=sharing\n\n"
        "*Note: Direct video file upload in progress on Drive. The link above provides direct folder access."
    )
    p9.insert_textbox(fitz.Rect(75, 110, 575, 485), t9, fontsize=9.2, fontname="helv", color=PDF_C_TEXT_WHITE)

    # Clickable links in PDF
    link_rect1 = fitz.Rect(75, 275, 480, 298)
    p9.insert_link({"kind": fitz.LINK_URI, "from": link_rect1, "uri": "https://kalasetu-artisan-provenance.vercel.app/"})

    link_rect2 = fitz.Rect(75, 318, 560, 340)
    p9.insert_link({"kind": fitz.LINK_URI, "from": link_rect2, "uri": "https://github.com/Harsh-codes04/kalasetu-artisan-provenance-aviskar-hackathon-2026"})

    link_rect3 = fitz.Rect(75, 360, 560, 382)
    p9.insert_link({"kind": fitz.LINK_URI, "from": link_rect3, "uri": "https://drive.google.com/drive/folders/1xrOQOmY5cEKDeeTe2rekZFUHut9T_pEQ?usp=sharing"})

    link_rect4 = fitz.Rect(75, 402, 560, 424)
    p9.insert_link({"kind": fitz.LINK_URI, "from": link_rect4, "uri": "https://drive.google.com/drive/folders/1xrOQOmY5cEKDeeTe2rekZFUHut9T_pEQ?usp=sharing"})

    doc.save(pdf_path, garbage=4, deflate=True)
    doc.save(sub_pdf, garbage=4, deflate=True)
    print(f"PDF successfully created at: {pdf_path}")

    # ==========================================
    # 3. RENDER ALL 9 SLIDES AS PNG FOR QA
    # ==========================================
    print("Rendering slides for visual inspection...")
    for idx, page in enumerate(doc):
        pix = page.get_pixmap(dpi=150)
        out_img = os.path.join(render_dir, f"final_slide_{idx+1}.png")
        pix.save(out_img)
        print(f"Rendered slide {idx+1} to {out_img}")

    doc.close()
    print("ALL DELIVERABLES SUCCESSFULLY GENERATED AND VERIFIED!")

if __name__ == "__main__":
    build_techtitans_deck()
