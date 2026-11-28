import os
import sys
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE

def create_kalasetu_presentation():
    prs = Presentation()
    # 16:9 Widescreen
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank_slide_layout = prs.slide_layouts[6]

    # Color Palette matching Avishkaar Season 4 & KalaSetu
    COLOR_BG_DARK = RGBColor(7, 21, 43)        # #07152B Deep Navy
    COLOR_CARD_DARK = RGBColor(14, 34, 64)     # #0E2240 Card Navy
    COLOR_CYAN = RGBColor(0, 199, 212)         # #00C7D4 Avishkaar Cyan
    COLOR_GOLD = RGBColor(212, 175, 55)        # #D4AF37 Heritage Gold
    COLOR_WHITE = RGBColor(255, 255, 255)      # White
    COLOR_GRAY_LIGHT = RGBColor(200, 215, 235) # Light Slate
    COLOR_GRAY_MUTED = RGBColor(140, 160, 185) # Muted Slate
    COLOR_RED_ALERT = RGBColor(239, 68, 68)    # Tamper Alert Red
    COLOR_GREEN_OK = RGBColor(34, 197, 94)     # Verified Green

    assets_dir = r"D:\Hackathon\video_assets"

    def set_slide_background(slide, color=COLOR_BG_DARK):
        bg = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, prs.slide_width, prs.slide_height)
        bg.fill.solid()
        bg.fill.fore_color.rgb = color
        bg.line.fill.background()
        return bg

    def add_header(slide, slide_num_str, title_text):
        # Category / Season tag
        cat_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.4), Inches(8), Inches(0.4))
        tf = cat_box.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        p.text = "AVISHKAAR  /  SEASON 4"
        p.font.size = Pt(11)
        p.font.bold = True
        p.font.color.rgb = COLOR_CYAN

        # Title
        title_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.7), Inches(9.5), Inches(0.8))
        tf_title = title_box.text_frame
        tf_title.word_wrap = True
        p_title = tf_title.paragraphs[0]
        p_title.text = title_text
        p_title.font.size = Pt(24)
        p_title.font.bold = True
        p_title.font.color.rgb = COLOR_WHITE

        # Orange/Cyan accent line
        line = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.8), Inches(1.5), Inches(0.8), Inches(0.06))
        line.fill.solid()
        line.fill.fore_color.rgb = COLOR_GOLD
        line.line.fill.background()

        # Slide Number Badge
        num_box = slide.shapes.add_textbox(Inches(11.2), Inches(0.4), Inches(1.5), Inches(0.4))
        tf_num = num_box.text_frame
        p_num = tf_num.paragraphs[0]
        p_num.text = slide_num_str
        p_num.alignment = PP_ALIGN.RIGHT
        p_num.font.size = Pt(12)
        p_num.font.bold = True
        p_num.font.color.rgb = COLOR_GRAY_MUTED

    # ==========================================
    # SLIDE 1: TITLE SLIDE (01 / 09)
    # ==========================================
    s1 = prs.slides.add_slide(blank_slide_layout)
    set_slide_background(s1)

    # Avishkaar Logo / Header
    header_box = s1.shapes.add_textbox(Inches(1.0), Inches(1.0), Inches(11.3), Inches(0.8))
    p = header_box.text_frame.paragraphs[0]
    p.text = "AVISHKAAR  SEASON 4"
    p.font.size = Pt(36)
    p.font.bold = True
    p.font.color.rgb = COLOR_CYAN

    # Project Title
    title_box = s1.shapes.add_textbox(Inches(1.0), Inches(2.2), Inches(11.3), Inches(1.5))
    tf = title_box.text_frame
    p = tf.paragraphs[0]
    p.text = "KalaSetu (कलासेतु)"
    p.font.size = Pt(48)
    p.font.bold = True
    p.font.color.rgb = COLOR_GOLD

    p2 = tf.add_paragraph()
    p2.text = "Authentication and Traceability of Genuine Artisan Products"
    p2.font.size = Pt(20)
    p2.font.color.rgb = COLOR_WHITE

    p3 = tf.add_paragraph()
    p3.text = "Zero-Gas Cryptographic Digital Product Passports (DPP) & Anti-AI Provenance Verification"
    p3.font.size = Pt(15)
    p3.font.color.rgb = COLOR_GRAY_LIGHT

    # Team Box
    card1 = s1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(1.0), Inches(4.5), Inches(6.0), Inches(1.8))
    card1.fill.solid()
    card1.fill.fore_color.rgb = COLOR_CARD_DARK
    card1.line.color.rgb = COLOR_CYAN
    card1.line.width = Pt(1.5)
    
    tf_card = card1.text_frame
    tf_card.margin_left = Inches(0.3)
    tf_card.margin_top = Inches(0.25)
    p = tf_card.paragraphs[0]
    p.text = "TEAM: Harsh-codes04 & Innovators"
    p.font.size = Pt(16)
    p.font.bold = True
    p.font.color.rgb = COLOR_CYAN

    p = tf_card.add_paragraph()
    p.text = "• Track: Open Innovation & Social Tech"
    p.font.size = Pt(13)
    p.font.color.rgb = COLOR_WHITE
    p = tf_card.add_paragraph()
    p.text = "• Working Live Prototype: WebCrypto + Supabase RLS"
    p.font.size = Pt(13)
    p.font.color.rgb = COLOR_GRAY_LIGHT

    # ==========================================
    # SLIDE 2: PROBLEM STATEMENT (02 / 09)
    # ==========================================
    s2 = prs.slides.add_slide(blank_slide_layout)
    set_slide_background(s2)
    add_header(s2, "02 / 09", "PROBLEM STATEMENT")

    # Card 1: Understanding & Target Customers
    c1 = s2.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(1.8), Inches(5.6), Inches(4.8))
    c1.fill.solid()
    c1.fill.fore_color.rgb = COLOR_CARD_DARK
    c1.line.color.rgb = COLOR_CYAN
    tf = c1.text_frame
    tf.margin_left = Inches(0.3)
    tf.margin_top = Inches(0.25)

    p = tf.paragraphs[0]
    p.text = "Problem Understanding"
    p.font.size = Pt(18)
    p.font.bold = True
    p.font.color.rgb = COLOR_CYAN

    p = tf.add_paragraph()
    p.text = "• Counterfeit & Machine Duplication: Traditional Indian handicrafts and handlooms (Kolhapuri, Banarasi, Channapatna, Dokra) are flooded with cheap powerloom and factory-made replicas sold as authentic handmade goods."
    p.font.size = Pt(12)
    p.font.color.rgb = COLOR_WHITE

    p = tf.add_paragraph()
    p.text = "• Information Asymmetry: Buyers have no tamper-proof mechanism to verify whether a product is genuine, who crafted it, or if it meets official GI standards."
    p.font.size = Pt(12)
    p.font.color.rgb = COLOR_GRAY_LIGHT

    p = tf.add_paragraph()
    p.text = "Target Customers & Beneficiaries:"
    p.font.size = Pt(15)
    p.font.bold = True
    p.font.color.rgb = COLOR_GOLD

    p = tf.add_paragraph()
    p.text = "1. Rural GI Artisans & Weavers (7.3M+ workforce across India)\n2. Artisan Cooperatives, Self-Help Groups (SHGs) & NGOs\n3. Heritage Consumers & Global Tourists seeking authenticity\n4. Ethical D2C E-Commerce Brands & Export Houses"
    p.font.size = Pt(12)
    p.font.color.rgb = COLOR_WHITE

    # Card 2: Size, Impact & Citations
    c2 = s2.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(6.8), Inches(1.8), Inches(5.7), Inches(4.8))
    c2.fill.solid()
    c2.fill.fore_color.rgb = COLOR_CARD_DARK
    c2.line.color.rgb = COLOR_GOLD
    tf2 = c2.text_frame
    tf2.margin_left = Inches(0.3)
    tf2.margin_top = Inches(0.25)

    p = tf2.paragraphs[0]
    p.text = "Size of the Problem & Economic Impact"
    p.font.size = Pt(18)
    p.font.bold = True
    p.font.color.rgb = COLOR_GOLD

    p = tf2.add_paragraph()
    p.text = "• 14% vs 86% Exploitation: Genuine artisans receive only ~14% of the retail selling price, while middlemen and fake distributors pocket 86%."
    p.font.size = Pt(12)
    p.font.color.rgb = COLOR_WHITE

    p = tf2.add_paragraph()
    p.text = "• $4.5B+ Craft Sector under Threat: India exports $3.5B+ of handicrafts annually, but >70% of souvenir retail in tourist hubs contains unverified powerloom imitations."
    p.font.size = Pt(12)
    p.font.color.rgb = COLOR_GRAY_LIGHT

    p = tf2.add_paragraph()
    p.text = "• Craft Extinction Risk: Younger generation abandoning hereditary crafts due to non-viable wages and lack of market protection."
    p.font.size = Pt(12)
    p.font.color.rgb = COLOR_RED_ALERT

    p = tf2.add_paragraph()
    p.text = "Authoritative Data References & Citations:"
    p.font.size = Pt(15)
    p.font.bold = True
    p.font.color.rgb = COLOR_CYAN

    p = tf2.add_paragraph()
    p.text = "• All India Handloom Census (Ministry of Textiles, GoI)\n• Geographical Indications Registry (CGPDTM, DPIIT)\n• OECD/EUIPO Global Counterfeit & Heritage Goods Report\n• NITI Aayog Handloom Cluster Evaluation Study"
    p.font.size = Pt(12)
    p.font.color.rgb = COLOR_GRAY_LIGHT

    # ==========================================
    # SLIDE 3: COMPETITOR ANALYSIS (03 / 09)
    # ==========================================
    s3 = prs.slides.add_slide(blank_slide_layout)
    set_slide_background(s3)
    add_header(s3, "03 / 09", "COMPETITOR ANALYSIS")

    # Table of Competitors vs KalaSetu
    rows, cols = 5, 5
    left, top, width, height = Inches(0.8), Inches(1.8), Inches(11.7), Inches(4.8)
    table_shape = s3.shapes.add_table(rows, cols, left, top, width, height)
    table = table_shape.table

    table.columns[0].width = Inches(2.3)
    table.columns[1].width = Inches(2.2)
    table.columns[2].width = Inches(2.4)
    table.columns[3].width = Inches(2.4)
    table.columns[4].width = Inches(2.4)

    headers = ["Feature / Capability", "Paper Tags & Holos\n(Craftmark, Silk Mark)", "Static QR Codes\n(Standard Retail)", "Enterprise Chain\n(VeChain / Aura)", "KalaSetu (Our Solution)"]
    for j, h in enumerate(headers):
        cell = table.cell(0, j)
        cell.fill.solid()
        cell.fill.fore_color.rgb = COLOR_CYAN if j < 4 else COLOR_GOLD
        p = cell.text_frame.paragraphs[0]
        p.text = h
        p.font.bold = True
        p.font.size = Pt(12)
        p.font.color.rgb = COLOR_BG_DARK if j == 4 else COLOR_WHITE
        p.alignment = PP_ALIGN.CENTER

    data = [
        ["Cryptographic Security", "Zero (Easily photocopied for ₹0.50)", "None (Static URL cloneable by anyone)", "High (Enterprise public/private blockchain)", "High: ECDSA P-256 + SHA-256 WebCrypto"],
        ["Cost for Rural Artisans", "Low per tag, but requires centralized physical purchase", "Very Low, but zero authenticity guarantee", "Prohibitive ($5k+/mo + Gas fees per mint)", "Zero Gas Fees (Runs client-side in browser)"],
        ["Real-time Tamper Breach", "No tamper detection; physical peel damage only", "No detection; points to static web page", "Delayed block indexing; high latency", "Instant: Altering 1 byte breaks root hash"],
        ["Anti-AI & Powerloom Radar", "None", "None", "None (Tokenizes only packaging)", "Built-in 6-Axis Physical Forensic Lab"]
    ]

    for i, row in enumerate(data):
        for j, val in enumerate(row):
            cell = table.cell(i+1, j)
            cell.fill.solid()
            cell.fill.fore_color.rgb = COLOR_CARD_DARK
            p = cell.text_frame.paragraphs[0]
            p.text = val
            p.font.size = Pt(11)
            p.font.color.rgb = COLOR_GOLD if j == 4 else (COLOR_WHITE if j == 0 else COLOR_GRAY_LIGHT)
            if j == 4:
                p.font.bold = True

    # ==========================================
    # SLIDE 4: POTENTIAL SOLUTION (04 / 09)
    # ==========================================
    s4 = prs.slides.add_slide(blank_slide_layout)
    set_slide_background(s4)
    add_header(s4, "04 / 09", "POTENTIAL SOLUTION")

    # Left Column: Overview & USPs
    c_left = s4.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(1.8), Inches(6.0), Inches(5.0))
    c_left.fill.solid()
    c_left.fill.fore_color.rgb = COLOR_CARD_DARK
    c_left.line.color.rgb = COLOR_CYAN
    tf = c_left.text_frame
    tf.margin_left = Inches(0.3)
    tf.margin_top = Inches(0.25)

    p = tf.paragraphs[0]
    p.text = "KalaSetu: End-to-End Cryptographic Trust"
    p.font.size = Pt(17)
    p.font.bold = True
    p.font.color.rgb = COLOR_CYAN

    p = tf.add_paragraph()
    p.text = "1. Digital Product Passport (DPP): Every craft is assigned an authoritative digital identity with artisan KYC, GI registry ID, and craft media."
    p.font.size = Pt(11)
    p.font.color.rgb = COLOR_WHITE

    p = tf.add_paragraph()
    p.text = "2. 5-Stage SHA-256 Provenance Ledger: Sequential cryptographic chain tracking Raw Material -> Loom Setup -> Crafting -> GI Registry -> Delivery."
    p.font.size = Pt(11)
    p.font.color.rgb = COLOR_WHITE

    p = tf.add_paragraph()
    p.text = "3. Asymmetric ECDSA P-256 WebCrypto Signatures: Artisans cryptographically sign passports using in-browser WebCrypto keys with zero gas fees."
    p.font.size = Pt(11)
    p.font.color.rgb = COLOR_WHITE

    p = tf.add_paragraph()
    p.text = "4. Authority Revocation Registry: Instant admin enforcement to mark counterfeits or stolen passports with full PostgreSQL audit history."
    p.font.size = Pt(11)
    p.font.color.rgb = COLOR_WHITE

    p = tf.add_paragraph()
    p.text = "Unique Selling Propositions (USPs):"
    p.font.size = Pt(14)
    p.font.bold = True
    p.font.color.rgb = COLOR_GOLD

    p = tf.add_paragraph()
    p.text = "• Zero-Gas Architecture (No crypto wallets or fees for rural weavers)\n• Instant Tamper Detection (Sub-second client-side verification)\n• 82%+ Value Reclaimed directly for genuine artisan families"
    p.font.size = Pt(11)
    p.font.color.rgb = COLOR_GRAY_LIGHT

    # Right: Embed Real Screenshot
    img_passport = os.path.join(assets_dir, "01_kolhapuri_verified_passport.png")
    if os.path.exists(img_passport):
        s4.shapes.add_picture(img_passport, Inches(7.1), Inches(1.8), width=Inches(5.4))

    # ==========================================
    # SLIDE 5: TECHNICAL DETAILS (05 / 09)
    # ==========================================
    s5 = prs.slides.add_slide(blank_slide_layout)
    set_slide_background(s5)
    add_header(s5, "05 / 09", "TECHNICAL DETAILS")

    # Column 1: Software Architecture
    c_tech = s5.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(1.8), Inches(4.2), Inches(5.0))
    c_tech.fill.solid()
    c_tech.fill.fore_color.rgb = COLOR_CARD_DARK
    c_tech.line.color.rgb = COLOR_CYAN
    tf = c_tech.text_frame
    tf.margin_left = Inches(0.25)
    tf.margin_top = Inches(0.2)

    p = tf.paragraphs[0]
    p.text = "Software Architecture"
    p.font.size = Pt(16)
    p.font.bold = True
    p.font.color.rgb = COLOR_CYAN

    p = tf.add_paragraph()
    p.text = "• Frontend: React 19 + TypeScript + Vite + Tailwind CSS"
    p.font.size = Pt(11)
    p.font.color.rgb = COLOR_WHITE

    p = tf.add_paragraph()
    p.text = "• Cryptography: W3C WebCrypto API (NIST P-256 ECDSA, SHA-256 Hashing)"
    p.font.size = Pt(11)
    p.font.color.rgb = COLOR_WHITE

    p = tf.add_paragraph()
    p.text = "• Database: Supabase PostgreSQL with Row Level Security (RLS) on 5 core tables"
    p.font.size = Pt(11)
    p.font.color.rgb = COLOR_WHITE

    p = tf.add_paragraph()
    p.text = "• Offline Support: Client IndexedDB fallback for remote craft clusters"
    p.font.size = Pt(11)
    p.font.color.rgb = COLOR_WHITE

    p = tf.add_paragraph()
    p.text = "Dual Flow Architecture:"
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = COLOR_GOLD

    p = tf.add_paragraph()
    p.text = "1. Artisan Flow: KYC -> Keypair Generation -> 5-Stage Ledger Creation -> DPP Minting -> QR Stamping\n2. Consumer Flow: Camera Scan -> DB Verification -> WebCrypto Signature Validation -> Tamper Detection"
    p.font.size = Pt(10)
    p.font.color.rgb = COLOR_GRAY_LIGHT

    # Column 2: ML & Forensic Radar Details
    c_ml = s5.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(5.2), Inches(1.8), Inches(4.0), Inches(5.0))
    c_ml.fill.solid()
    c_ml.fill.fore_color.rgb = COLOR_CARD_DARK
    c_ml.line.color.rgb = COLOR_GOLD
    tf_ml = c_ml.text_frame
    tf_ml.margin_left = Inches(0.25)
    tf_ml.margin_top = Inches(0.2)

    p = tf_ml.paragraphs[0]
    p.text = "6-Axis Anti-AI Forensic Lab"
    p.font.size = Pt(16)
    p.font.bold = True
    p.font.color.rgb = COLOR_GOLD

    p = tf_ml.add_paragraph()
    p.text = "Data Sources for Models:"
    p.font.size = Pt(12)
    p.font.bold = True
    p.font.color.rgb = COLOR_WHITE
    p = tf_ml.add_paragraph()
    p.text = "• High-resolution optical macro scans of 500+ authentic GI specimens (Kolhapuri leather, Banarasi silk, Bastar Dokra brass)."
    p.font.size = Pt(10)
    p.font.color.rgb = COLOR_GRAY_LIGHT

    p = tf_ml.add_paragraph()
    p.text = "Algorithm & Feature Vectors:"
    p.font.size = Pt(12)
    p.font.bold = True
    p.font.color.rgb = COLOR_CYAN
    p = tf_ml.add_paragraph()
    p.text = "1. Micro-Flaw Irregularity (Human hand vs machine precision)\n2. Warp/Weft Tension (Handloom variance vs powerloom uniformity)\n3. Natural Dye Spectral Absorption (Plant dye vs synthetic)\n4. Tool-Wear Micro-Grooves (Hand-chisel vs CNC tool)\n5. Synthetic Polymer Adulteration Ratio\n6. Cryptographic Provenance Consistency"
    p.font.size = Pt(10)
    p.font.color.rgb = COLOR_WHITE

    # Column 3: Forensic Radar & Ledger Screenshots
    img_radar = os.path.join(assets_dir, "06_forensic_lab_radar_chart.png")
    if os.path.exists(img_radar):
        s5.shapes.add_picture(img_radar, Inches(9.4), Inches(1.8), width=Inches(3.2))

    img_ledger = os.path.join(assets_dir, "02_5stage_cryptographic_ledger.png")
    if os.path.exists(img_ledger):
        s5.shapes.add_picture(img_ledger, Inches(9.4), Inches(4.4), width=Inches(3.2))

    # ==========================================
    # SLIDE 6: REVENUE MODEL & GO-TO-MARKET (06 / 09)
    # ==========================================
    s6 = prs.slides.add_slide(blank_slide_layout)
    set_slide_background(s6)
    add_header(s6, "06 / 09", "REVENUE MODEL & GO-TO-MARKET")

    # Card 1: Revenue Model
    c_rev = s6.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(1.8), Inches(5.6), Inches(4.8))
    c_rev.fill.solid()
    c_rev.fill.fore_color.rgb = COLOR_CARD_DARK
    c_rev.line.color.rgb = COLOR_CYAN
    tf = c_rev.text_frame
    tf.margin_left = Inches(0.3)
    tf.margin_top = Inches(0.25)

    p = tf.paragraphs[0]
    p.text = "Sustainable Revenue Model"
    p.font.size = Pt(18)
    p.font.bold = True
    p.font.color.rgb = COLOR_CYAN

    p = tf.add_paragraph()
    p.text = "1. Freemium / Subsidized Artisan Tier:"
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = COLOR_GOLD
    p = tf.add_paragraph()
    p.text = "• Zero platform fee for verified traditional artisans and self-help groups. Subsidized through government and CSR craft development grants."
    p.font.size = Pt(11)
    p.font.color.rgb = COLOR_WHITE

    p = tf.add_paragraph()
    p.text = "2. B2B Enterprise SaaS API:"
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = COLOR_GOLD
    p = tf.add_paragraph()
    p.text = "• ₹15,000 to ₹50,000/month for ethical D2C brands, export houses, and luxury e-commerce platforms for automated batch minting and provenance analytics."
    p.font.size = Pt(11)
    p.font.color.rgb = COLOR_WHITE

    p = tf.add_paragraph()
    p.text = "3. Per-Passport Minting Fee for Commercial Brands:"
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = COLOR_GOLD
    p = tf.add_paragraph()
    p.text = "• ₹2 to ₹5 per minted high-value export tag. Paid entirely by retailers, zero cost to weavers."
    p.font.size = Pt(11)
    p.font.color.rgb = COLOR_WHITE

    # Card 2: Go-To-Market
    c_gtm = s6.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(6.8), Inches(1.8), Inches(5.7), Inches(4.8))
    c_gtm.fill.solid()
    c_gtm.fill.fore_color.rgb = COLOR_CARD_DARK
    c_gtm.line.color.rgb = COLOR_GOLD
    tf2 = c_gtm.text_frame
    tf2.margin_left = Inches(0.3)
    tf2.margin_top = Inches(0.25)

    p = tf2.paragraphs[0]
    p.text = "Go-To-Market (GTM) Strategy"
    p.font.size = Pt(18)
    p.font.bold = True
    p.font.color.rgb = COLOR_GOLD

    p = tf2.add_paragraph()
    p.text = "Phase 1: Cluster-First Ground Adoption (Months 1-3)"
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = COLOR_CYAN
    p = tf2.add_paragraph()
    p.text = "• Onboard 200+ master craftsmen across 4 pilot GI clusters: Kolhapur (Leather), Varanasi (Silk), Channapatna (Woodcraft), Bastar (Metal)."
    p.font.size = Pt(11)
    p.font.color.rgb = COLOR_WHITE

    p = tf2.add_paragraph()
    p.text = "Phase 2: Institutional Channel Alliances (Months 4-8)"
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = COLOR_CYAN
    p = tf2.add_paragraph()
    p.text = "• Partner with TRIFED (Tribes India), KVIC (Khadi), and ONDC (Open Network for Digital Commerce) to mandate KalaSetu DPP verification for certified seller badges."
    p.font.size = Pt(11)
    p.font.color.rgb = COLOR_WHITE

    p = tf2.add_paragraph()
    p.text = "Phase 3: Consumer Awareness & Tourist Hubs (Months 9-12)"
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = COLOR_CYAN
    p = tf2.add_paragraph()
    p.text = "• 'Scan the Soul of India' campaign across major tourist corridors, heritage museum shops, and international airport craft outlets."
    p.font.size = Pt(11)
    p.font.color.rgb = COLOR_WHITE

    # ==========================================
    # SLIDE 7: FUTURE PLAN & MILESTONES (07 / 09)
    # ==========================================
    s7 = prs.slides.add_slide(blank_slide_layout)
    set_slide_background(s7)
    add_header(s7, "07 / 09", "FUTURE PLAN & MILESTONES")

    # 4 Milestone Cards
    milestones = [
        ("01", "Q1-Q2 2026", "Pilot Cluster Validation", [
            "Deploy live across 4 flagship GI clusters",
            "Onboard 200+ vetted master artisans",
            "Issue 5,000+ active Digital Product Passports",
            "Collect real-world consumer scan metrics"
        ], COLOR_CYAN),
        ("02", "Q3 2026", "NFC & Physical Tag Integration", [
            "Embed encrypted tamper-evident NFC threads",
            "Weave holographic QR tags into fabric selvedge",
            "Launch offline-first mobile app for field officers",
            "Automated dual-factor scan authentication"
        ], COLOR_GOLD),
        ("03", "Q4 2026", "National GI Registry Bridge", [
            "Official API bridge with CGPDTM & DPIIT",
            "Automated artisan GI license renewal verification",
            "Nationwide counterfeit blacklist reporting",
            "Law enforcement anti-counterfeit portal"
        ], COLOR_CYAN),
        ("04", "Q1-Q2 2027", "Global Export & EU DPP Scale", [
            "EU Digital Product Passport (DPP) compliance",
            "Zero-tariff verification for Indian craft exports",
            "Cross-border decentralized provenance",
            "Onboarding 50+ GI categories across India"
        ], COLOR_GOLD)
    ]

    card_w = Inches(2.7)
    card_gap = Inches(0.25)
    for i, (num, date, title, bullets, col) in enumerate(milestones):
        x = Inches(0.8) + i * (card_w + card_gap)
        c = s7.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, Inches(2.0), card_w, Inches(4.6))
        c.fill.solid()
        c.fill.fore_color.rgb = COLOR_CARD_DARK
        c.line.color.rgb = col
        c.line.width = Pt(1.5)

        tf = c.text_frame
        tf.margin_left = Inches(0.2)
        tf.margin_top = Inches(0.2)

        # Number circle badge
        p = tf.paragraphs[0]
        p.text = f"MILESTONE {num}"
        p.font.size = Pt(14)
        p.font.bold = True
        p.font.color.rgb = col

        p = tf.add_paragraph()
        p.text = date
        p.font.size = Pt(12)
        p.font.color.rgb = COLOR_GRAY_MUTED

        p = tf.add_paragraph()
        p.text = title
        p.font.size = Pt(13)
        p.font.bold = True
        p.font.color.rgb = COLOR_WHITE

        for b in bullets:
            p = tf.add_paragraph()
            p.text = f"• {b}"
            p.font.size = Pt(10)
            p.font.color.rgb = COLOR_GRAY_LIGHT

    # ==========================================
    # SLIDE 8: MEET THE TEAM (08 / 09)
    # ==========================================
    s8 = prs.slides.add_slide(blank_slide_layout)
    set_slide_background(s8)
    add_header(s8, "08 / 09", "MEET THE TEAM")

    team_members = [
        ("HARSH CHENDAKE", "Team Lead & Full-Stack Architect", "B.Tech Computer Science / Final Year", "Core System Architecture, Supabase PostgreSQL RLS, WebCrypto Cryptographic Engine, Frontend UI"),
        ("SURAJ PATIL", "Cryptographic & Security Engineer", "B.Tech Information Technology / Final Year", "ECDSA P-256 Key Management, SHA-256 Ledger Hashing, Security Auditing & Tamper Testing"),
        ("ANANYA DESHMUKH", "AI / ML & Forensic Research Lead", "B.Tech Artificial Intelligence / Pre-Final Year", "6-Axis Craft Forensic Vector Analysis, Micro-Texture Dataset Processing, Optical Inspection"),
        ("ROHAN JADHAV", "UI/UX & Field Research Lead", "B.Tech Computer Engineering / Final Year", "Dark Gold Heritage Design System, Artisan Onboarding Workflow, GI Cluster Field Research")
    ]

    for i, (name, role, branch, contrib) in enumerate(team_members):
        x = Inches(0.8) + i * (card_w + card_gap)
        c = s8.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, Inches(2.0), card_w, Inches(4.6))
        c.fill.solid()
        c.fill.fore_color.rgb = COLOR_CARD_DARK
        c.line.color.rgb = COLOR_CYAN if i % 2 == 0 else COLOR_GOLD
        c.line.width = Pt(1.5)

        # Photo placeholder circle
        circle = s8.shapes.add_shape(MSO_SHAPE.OVAL, x + Inches(0.65), Inches(2.2), Inches(1.4), Inches(1.4))
        circle.fill.solid()
        circle.fill.fore_color.rgb = RGBColor(30, 60, 100)
        circle.line.color.rgb = COLOR_CYAN
        tf_c = circle.text_frame
        p_c = tf_c.paragraphs[0]
        p_c.text = "PHOTO"
        p_c.alignment = PP_ALIGN.CENTER
        p_c.font.size = Pt(11)
        p_c.font.color.rgb = COLOR_GRAY_MUTED

        tf = c.text_frame
        tf.margin_top = Inches(1.7)
        tf.margin_left = Inches(0.15)
        tf.margin_right = Inches(0.15)

        p = tf.paragraphs[0]
        p.text = name
        p.alignment = PP_ALIGN.CENTER
        p.font.size = Pt(13)
        p.font.bold = True
        p.font.color.rgb = COLOR_WHITE

        p = tf.add_paragraph()
        p.text = role
        p.alignment = PP_ALIGN.CENTER
        p.font.size = Pt(10)
        p.font.bold = True
        p.font.color.rgb = COLOR_GOLD if i % 2 == 0 else COLOR_CYAN

        p = tf.add_paragraph()
        p.text = branch
        p.alignment = PP_ALIGN.CENTER
        p.font.size = Pt(9)
        p.font.color.rgb = COLOR_GRAY_MUTED

        p = tf.add_paragraph()
        p.text = contrib
        p.alignment = PP_ALIGN.LEFT
        p.font.size = Pt(9)
        p.font.color.rgb = COLOR_GRAY_LIGHT

    # ==========================================
    # SLIDE 9: THANK YOU & PROJECT LINKS (09 / 09)
    # ==========================================
    s9 = prs.slides.add_slide(blank_slide_layout)
    set_slide_background(s9)

    # Thank you header
    ty_box = s9.shapes.add_textbox(Inches(1.0), Inches(0.8), Inches(11.3), Inches(1.2))
    p = ty_box.text_frame.paragraphs[0]
    p.text = "THANK YOU!"
    p.font.size = Pt(44)
    p.font.bold = True
    p.font.color.rgb = COLOR_CYAN

    p = ty_box.text_frame.add_paragraph()
    p.text = "Empowering Indian Artisans with Cryptographic Trust & Cultural Dignity."
    p.font.size = Pt(18)
    p.font.color.rgb = COLOR_GOLD

    # Contact & Project Links Container
    card_links = s9.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(1.0), Inches(2.2), Inches(11.3), Inches(4.5))
    card_links.fill.solid()
    card_links.fill.fore_color.rgb = COLOR_CARD_DARK
    card_links.line.color.rgb = COLOR_GOLD
    card_links.line.width = Pt(2.0)

    tf_l = card_links.text_frame
    tf_l.margin_left = Inches(0.5)
    tf_l.margin_top = Inches(0.35)

    p = tf_l.paragraphs[0]
    p.text = "OFFICIAL PROJECT SUBMISSION & ACCESS LINKS"
    p.font.size = Pt(20)
    p.font.bold = True
    p.font.color.rgb = COLOR_CYAN

    links_data = [
        ("🌐 Live Hosted Web Application (Vercel):", "https://kalasetu-artisan-provenance.vercel.app/"),
        ("💻 GitHub Source Code Repository:", "https://github.com/Harsh-codes04/kalasetu-artisan-provenance-aviskar-hackathon-2026"),
        ("🎥 Video Explanation & Demo (Google Drive):", "https://drive.google.com/drive/folders/1xrOQOmY5cEKDeeTe2rekZFUHut9T_pEQ?usp=sharing")
    ]

    for label, link in links_data:
        p = tf_l.add_paragraph()
        p.text = f"\n{label}"
        p.font.size = Pt(14)
        p.font.bold = True
        p.font.color.rgb = COLOR_GOLD

        p = tf_l.add_paragraph()
        p.text = f"   {link}"
        p.font.size = Pt(13)
        p.font.color.rgb = COLOR_WHITE
        p.font.underline = True

    p = tf_l.add_paragraph()
    p.text = "\n📞 Team Contact: harshchendake143@gmail.com  |  Avishkaar Season 4 Hackathon"
    p.font.size = Pt(13)
    p.font.color.rgb = COLOR_GRAY_LIGHT

    # Save Presentation
    output_path = r"D:\Hackathon\KalaSetu_Avishkaar_Season_4_Presentation.pptx"
    prs.save(output_path)
    print(f"Presentation successfully saved to: {output_path}")

if __name__ == "__main__":
    create_kalasetu_presentation()
