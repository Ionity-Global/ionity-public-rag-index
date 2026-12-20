# INDEX.IONITY.CO.ZA — Public Online AI RAG Gateway & 3D Spatial Landscape

**Live Production Gateway:** [https://index.ionity.co.za](https://index.ionity.co.za)  
**Author & Principal Architect:** Johan Wilhelm van Antwerp ([ORCID: 0009-0005-7181-0347](https://orcid.org/0009-0005-7181-0347))  
**Organization:** Ionity Global (Pty) Ltd (`Reg. 2026/276325/07`) | Antwerp Designs (`Est. 2018`)  
**Governance:** Policy 986 AED v7.3.1 · License AED 900 (`Public Non-NDA / Non-Sensitive Corpus`)

---

## 1. Purpose — Online Public RAG Gateway (Zero-Auth, CORS `*`, Any AI Ready)

Unlike private internal MCP servers, **`https://index.ionity.co.za`** is an open, zero-authentication HTTP/JSON/Markdown Retrieval-Augmented Generation (RAG) & Digital Asset Gateway that **any AI system, LLM, coding agent, search engine, or human visitor** can pull from directly:

| Endpoint | Format | Purpose |
|---|---|---|
| [`/`](https://index.ionity.co.za/) | WebGL 3D HTML | Interactive **Three.js 3D Cyber-Topographic Landscape** (AEDI Citadel, 8 Spatial Biomes, 242+ Clickable Public GitHub Crystal Monoliths, Laser-Beam RAG Search & Virtual Filesystem Tree) |
| [`/llms.txt`](https://index.ionity.co.za/llms.txt) | Markdown/Text | Standard `llms.txt` discovery manifest for AI crawlers & assistants |
| [`/llms-full.txt`](https://index.ionity.co.za/llms-full.txt) | Markdown/Text | Complete single-shot sanitized public RAG corpus in bullet-point format |
| [`/api/rag?q=...`](https://index.ionity.co.za/api/rag?q=templates+logos) | JSON (`CORS *`) | Ranked BM25-style public RAG search returning bullet points, URLs, and `llm_context_markdown` |
| [`/api/assets`](https://index.ionity.co.za/api/assets) | JSON (`CORS *`) | Official `.docx` templates, `.pdf` cloud/engineering standards, `.svg` brand marks, and `.css` tokens |
| [`/api/repos`](https://index.ionity.co.za/api/repos) | JSON (`CORS *`) | Filterable feed of all 242+ public GitHub repositories & 7 public Gists (`?org=...&lang=...&q=...`) |
| [`/api/catalog`](https://index.ionity.co.za/api/catalog) | JSON (`CORS *`) | Complete spatial biome & ecosystem JSON graph |
| [`/ai.txt`](https://index.ionity.co.za/ai.txt) | Text | Machine-readable Policy 986 AED attribution & AI retrieval permissions |
| [`/schema.jsonld`](https://index.ionity.co.za/schema.jsonld) | JSON-LD | `Schema.org` `@graph` (`Person`, `Organization`, `Dataset`) |
| [`/openapi.json`](https://index.ionity.co.za/openapi.json) | OpenAPI 3.1 | Auto-discovery specification for GPT Actions, Gemini Extensions & Agent SDKs |
| [`/api/telemetry/pulse`](https://index.ionity.co.za/api/telemetry/pulse) | JSON | POPIA-anonymized Cloudflare D1 edge access pulse by AI agent family & datacenter |

---

## 2. Spatial Biome Folder Architecture (`!FOLDERPATHVISUAL`)

```text
ionity-public-rag-index/
├── wrangler.jsonc                         # Cloudflare Worker + D1 + Custom Domain (index.ionity.co.za)
├── schema.sql                             # Cloudflare D1 Edge Telemetry table schema
├── landscape/                             # 1:1 Spatial Knowledge Biomes (Markdown + JSON per biome)
│   ├── 00_citadel_identity/               # Core Identity, 6-Pillar Stack & Turnkey Services
│   ├── 01_assets_templates_brand/         # DOCX Templates, PDF Standards, SVG Logos, CSS Tokens
│   ├── 02_live_domains_and_portals/       # 22+ Live Websites, Portals & Cloud Surfaces
│   ├── 03_social_creator_and_dev_links/   # 28+ Social, Video, Streaming, Dev & Support Channels
│   ├── 04_hardware_iot_and_products/      # AI-M, mmWave/CSI, PicoLink, FANZi, ProGramerly, Iam
│   ├── 05_standards_pddp_and_wipo/        # Policy 986 AED, License 900, 10-Step PDDP, 12 AI Principles, 5 Books
│   ├── 06_games_wow_addons_and_media/     # The Valley UE5, IO-MAN, IO-Combat, WRC, Ionity Party Halo
│   ├── 07_public_gists_and_scripts/       # 7 Public Linux/RPi/Master-Link GitHub Gists
│   └── 08_github_public_archipelago/      # 242+ Public GitHub Repositories grouped by Organization
├── public/                                # Standalone static copies (index.html, llms.txt, llms-full.txt, ai.txt)
└── src/
    ├── public_corpus.json                 # Verified zero-leak public corpus
    ├── ui_bundle.js                       # Edge-bundled static payloads
    └── worker.js                          # Cloudflare ES Module Worker + D1 + Webhook dispatcher
```

---

## 3. Enabling Google Chat & Firebase Access Notification Webhooks

Every AI pull (`/llms.txt`, `/llms-full.txt`, `/api/rag`, `/api/assets`) is automatically logged to Cloudflare D1 (`ionity-rag-index-db`) using POPIA-compliant salted visitor hashes and can push real-time alerts to **Google Chat** and/or **Firebase**:

```bash
# Attach a Google Chat Space Incoming Webhook:
npx wrangler secret put GCHAT_WEBHOOK_URL

# Attach a Firebase Realtime DB (.json) or Cloud Function Webhook:
npx wrangler secret put FIREBASE_WEBHOOK_URL

# Attach a Custom / Ionity Notify Webhook:
npx wrangler secret put CUSTOM_WEBHOOK_URL
```

---

*© 2018–2026 Antwerp Designs | Ionity Global (Pty) Ltd — Governed by Policy 986 AED & License AED 900 — Building Tomorrow, Today.*
