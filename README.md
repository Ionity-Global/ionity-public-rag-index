# Ionity Public RAG & 3D Orb-Node Ecosystem Index (`v1.2.0`)

**Live Production Gateway:** [https://index.ionity.co.za](https://index.ionity.co.za)  
**Founder & Principal Architect:** Johan Wilhelm van Antwerp ([ORCID: 0009-0005-7181-0347](https://orcid.org/0009-0005-7181-0347))  
**Corporate Entity:** Ionity Global (Pty) Ltd (`Reg. 2026/276325/07`) & Antwerp Designs (`Reg. 2018/649581/07`)  
**Governance:** Policy 986 AED (`v7.3.1`) · License AED 900 · South African ECTA s43 & POPIA Cookie Tracker

---

## Overview

`index.ionity.co.za` is a zero-auth **Online AI RAG & Interactive 3D Orb-Node Index** built on Cloudflare Workers + D1 using the official **TaxPilot (`taxpilot.co.za`) Light/Dark Design System**.

- **Realistic 3D Splitting Orb-Node Network:** Smooth Three.js PBR clearcoat spheres with procedural studio reflections and curved neural filaments. Clicking any primary Orb splits it into smaller child sub-segment Orbs around it.
- **Plain, Literal Directory Naming:**
  - `/00_identity_and_services` — **Johan W. van Antwerp & Ionity Global**
  - `/01_websites_and_cloud_apps` — **Websites & Cloud Apps (37)**
  - `/02_social_media_and_profiles` — **Social Media & Profiles (34)**
  - `/03_templates_brand_and_pdfs` — **Templates, Brand Kit & PDFs**
  - `/04_github_repositories_and_gists` — **GitHub Repositories (415) & Gists (7)**
  - `/05_hardware_iot_and_software_products` — **Hardware, IoT & Software Products**
  - `/06_policy_986_standards_and_books` — **Policy 986 AED, Standards & Books**
  - `/07_games_and_wow_addons` — **Games & World of Warcraft Addons**
  - `/08_public_ai_rag_api` — **Public AI RAG API & Endpoints**
- **Complete 415-Repository Atlas (Strict Private Non-Clickable Rule):**
  - **242 Public Repositories:** Directly clickable GitHub links.
  - **173 Private Repositories:** Listed by name, namespace, language, and safe engineering summary with `url: null` and non-clickable lock cards (`🔒 Private Repository — Link Disabled under Policy 986 AED`).
- **Custom Vector Assets (`/assets/*`):** 12 custom SVGs including `/assets/ionity-orb-mark.svg` and `/assets/og-preview-card.svg`.

## Public AI & Developer Endpoints (`CORS: *`)

| Route | Purpose |
|---|---|
| `GET /llms.txt` | Concise AI discovery index |
| `GET /llms-full.txt` | Complete single-shot Markdown RAG corpus (all sections + 415 repos) |
| `GET /api/rag?q=...` | Ranked keyword/tag RAG search returning JSON + `llm_context_markdown` |
| `GET /api/sites` | All 37 official websites, cloud SaaS apps, and heritage domains |
| `GET /api/socials` | All 34 verified social media, video, academic, and developer profiles |
| `GET /api/assets` | Official `.DOCX` templates, `.PDF` standards, SVG logos, and custom index SVGs |
| `GET /api/repos` | All 415 repositories (`?visibility=all\|public\|private&org=...`) + 7 public Gists |
| `GET /policy-986`, `/terms`, `/cookies` | Policy 986 AED v7.3.1, ECTA s43 Terms, and POPIA Cookie Tracker disclosures |
