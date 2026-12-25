// =====================================================================================
// IONITY PUBLIC RAG, UNIFORM RELATIONS & 3D ECOSYSTEM INDEX v1.7.0 — CLOUDFLARE WORKER
// Domain      : https://index.ionity.co.za (Official Logos · TaxPilot Theme · Light/Dark)
// Author      : Johan Wilhelm van Antwerp | Ionity Global (Pty) Ltd (Reg. 2026/276325/07)
// Governance  : Policy 986 AED v7.3.1 | License AED 900 / AED 990 | RULES 991 | POPIA
// =====================================================================================

import CORPUS from "./public_corpus.json";
import { INDEX_HTML, LLMS_TXT, LLMS_FULL_TXT, AI_TXT, SCHEMA_JSONLD, SVG_ASSETS } from "./ui_bundle.js";
import { CODEX_HTML, CODEX_BOOK_MD, CODEX_COOKBOOK_MD, CODEX_POC_MD, CODEX_NOTES_MD } from "./codex_memoria_bundle.js";
import { PLAYBOOK_HTML, PLAYBOOK_MD } from "./playbook_bundle.js";

const CORS_HEADERS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, POST, OPTIONS",
  "access-control-allow-headers": "Content-Type, Authorization, X-Requested-With",
  "x-ionity-governance": "Policy-986-AED-v7.3.1; License-AED-900; RULES-991",
  "x-robots-tag": "all"
};

function renderStandaloneLegalPage(title, badge, bodyHtml) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${title} · Ionity Index (Policy 986 AED)</title>
  <link rel="icon" type="image/svg+xml" href="/assets/official/ionity-node-mark-transparent.svg">
  <link href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&family=Roboto+Mono:wght@400;500&display=swap" rel="stylesheet">
  <style>
    :root { --purple:#5746e3; --teal:#00b39c; --bg:#ffffff; --surf:#f8f9fb; --border:#e4e7ee; --txt:#141824; --muted:#596175; }
    body { margin:0; font:15px/1.65 'Roboto',sans-serif; background:var(--bg); color:var(--txt); }
    header { border-bottom:1px solid var(--border); padding:14px 24px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; }
    .brand { display:inline-flex; align-items:center; gap:10px; font-weight:800; color:var(--txt); text-decoration:none; }
    .brand img { height:46px; width:auto; background:transparent; }
    main { max-width:920px; margin:32px auto; padding:0 20px 60px; }
    .card { background:var(--surf); border:1px solid var(--border); border-radius:16px; padding:28px 32px; position:relative; overflow:hidden; }
    .card::before { content:''; position:absolute; top:0; left:0; right:0; height:4px; background:linear-gradient(135deg,var(--purple),var(--teal)); }
    .badge { display:inline-block; font:600 11px/1 'Roboto Mono',monospace; padding:5px 10px; border-radius:99px; background:#f0eefe; color:var(--purple); margin-bottom:10px; }
    h1 { margin:4px 0 14px; font-size:24px; }
    h2 { margin:22px 0 8px; font-size:17px; color:var(--purple); }
    p, li { color:var(--muted); }
    code { font-family:'Roboto Mono',monospace; font-size:13px; background:#eef0f6; padding:2px 6px; border-radius:5px; color:var(--txt); }
    a { color:var(--purple); text-decoration:none; }
    a:hover { text-decoration:underline; }
  </style>
</head>
<body>
  <header>
    <a class="brand" href="/"><img src="/assets/official/ionity-node-mark-transparent.svg" alt="" style="height:40px;"><img src="/assets/official/ionity-wordmark-transparent-light.svg" alt="IONITY Global"></a>
    <nav style="display:flex;gap:14px;font-size:13.5px;">
      <a href="/">← Back to 3D Node Gateway</a>
      <a href="/policy-986">Policy 986 &amp; All 12 Licenses</a>
      <a href="/terms">Terms &amp; Conditions</a>
      <a href="/cookies">Cookies &amp; Tracker</a>
    </nav>
  </header>
  <main>
    <div class="card">
      <span class="badge">${badge}</span>
      <h1>${title}</h1>
      ${bodyHtml}
    </div>
  </main>
</body>
</html>`;
}

function classifyAgent(uaRaw) {
  const ua = String(uaRaw || "").toLowerCase();
  if (!ua) return "Unknown-Client";
  if (ua.includes("chatgpt") || ua.includes("oai-searchbot") || ua.includes("gptbot")) return "OpenAI-GPT";
  if (ua.includes("claude") || ua.includes("anthropic")) return "Anthropic-Claude";
  if (ua.includes("google-extended") || ua.includes("gemini") || ua.includes("googleother") || ua.includes("googlebot")) return "Google-Gemini/Bot";
  if (ua.includes("perplexity")) return "Perplexity-AI";
  if (ua.includes("deepseek")) return "DeepSeek-AI";
  if (ua.includes("grok") || ua.includes("xai")) return "xAI-Grok";
  if (ua.includes("opencode") || ua.includes("cursor")) return "Coding-Agent";
  if (ua.includes("curl/")) return "CLI-curl";
  if (ua.includes("python") || ua.includes("httpx") || ua.includes("aiohttp")) return "Python-Agent";
  if (ua.includes("mozilla/") || ua.includes("chrome/") || ua.includes("safari/")) return "Browser-Visitor";
  return "External-Bot/Agent";
}

async function sha256Short(input) {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest)).slice(0, 8).map(b => b.toString(16).padStart(2, "0")).join("");
}

function searchPublicRag(query, categoryFilter = "", limit = 20) {
  const q = String(query || "").trim().toLowerCase();
  const tokens = q.split(/[\s,+]+/).filter(Boolean);
  const cap = Math.min(100, Math.max(1, Number(limit) || 20));
  const scored = [];
  const catFilterL = String(categoryFilter || "").trim().toLowerCase();

  for (const entry of CORPUS.rag_entries) {
    if (catFilterL && entry.node_id !== catFilterL && !entry.folder.toLowerCase().includes(catFilterL) && !entry.category.toLowerCase().includes(catFilterL)) {
      continue;
    }
    if (!tokens.length) {
      scored.push({ score: 1, entry });
      continue;
    }
    const titleL = entry.title.toLowerCase();
    const tagsL = (entry.tags || []).join(" ").toLowerCase();
    const catL = entry.category.toLowerCase();
    const bulletsL = (entry.bullets || []).join(" \n ").toLowerCase();

    let score = 0, matchedTokens = 0;
    for (const tok of tokens) {
      let tokHit = false;
      if (titleL.includes(tok)) { score += 12; tokHit = true; }
      if (tagsL.includes(tok)) { score += 9; tokHit = true; }
      if (catL.includes(tok)) { score += 5; tokHit = true; }
      if (bulletsL.includes(tok)) { score += 4; tokHit = true; }
      if (tokHit) matchedTokens++;
    }
    if (matchedTokens > 0) {
      if (matchedTokens === tokens.length) score += 15;
      if (!entry.id.startsWith("repo:")) score += 6;
      scored.push({ score, entry });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, cap).map(s => ({ score: s.score, ...s.entry }));
  const mdContext = top.map(r => (
    `### ${r.title} (${r.category})\n- Access: ${r.clickable && r.url ? r.url : "Private Repository — Non-Clickable Reference (Policy 986 AED)"}\n` +
    (r.bullets || []).map(b => `- ${b}`).join("\n")
  )).join("\n\n");

  return {
    gateway: "https://index.ionity.co.za",
    version: "1.7.0",
    query,
    count: top.length,
    total_corpus_entries: CORPUS.counts.total_rag_entries,
    attribution: "Johan Wilhelm van Antwerp / Ionity Global (Pty) Ltd — Policy 986 AED v7.3.1",
    results: top,
    llm_context_markdown: mdContext
  };
}

async function logAndNotifyAccess(request, env, path, queryStr) {
  try {
    const ua = request.headers.get("user-agent") || "";
    const agentFamily = classifyAgent(ua);
    const cf = request.cf || {};
    const colo = String(cf.colo || "EDGE");
    const country = String(cf.country || "XX");
    const ip = request.headers.get("cf-connecting-ip") || "0.0.0.0";
    const dateSalt = new Date().toISOString().slice(0, 10);
    const visitorHash = await sha256Short(`${ip}|${ua}|${dateSalt}`);
    const nowMs = Date.now();
    const tsIso = new Date(nowMs).toISOString();
    const eventId = `ix_${nowMs}_${crypto.randomUUID().slice(0, 8)}`;

    console.log(JSON.stringify({ message: "index_gateway_access", eventId, path, query: queryStr, agentFamily, colo, country }));

    let shouldFireWebhook = false;
    if (env.DB) {
    const isInterestingPull = (
      path === "/llms.txt" || path === "/llms-full.txt" || path.startsWith("/api/") ||
      path.startsWith("/codex-memoria") || path.startsWith("/files/codex-memoria/") ||
      agentFamily !== "Browser-Visitor"
    );
      if (isInterestingPull) {
        const recent = await env.DB.prepare(
          "SELECT event_id FROM access_events WHERE visitor_hash = ? AND notified = 1 AND created_ms > ? LIMIT 1"
        ).bind(visitorHash, nowMs - 5 * 60 * 1000).first().catch(() => null);
        if (!recent) shouldFireWebhook = true;
      }
      await env.DB.prepare(
        "INSERT INTO access_events (event_id, ts_iso, created_ms, path, query_str, agent_family, user_agent, colo, country, visitor_hash, notified) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
      ).bind(eventId, tsIso, nowMs, path.slice(0, 160), String(queryStr || "").slice(0, 240), agentFamily, ua.slice(0, 240), colo, country, visitorHash, shouldFireWebhook ? 1 : 0).run();
    }

    if (shouldFireWebhook) {
      const summaryText = `🛰️ *INDEX.IONITY.CO.ZA Pull (v1.3)*\n• *Client:* \`${agentFamily}\`\n• *Route:* \`${path}${queryStr ? "?" + queryStr : ""}\`\n• *Edge:* \`${colo} (${country})\` · \`${tsIso}\``;
      const jobs = [];
      if (env.GCHAT_WEBHOOK_URL) jobs.push(fetch(env.GCHAT_WEBHOOK_URL, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: summaryText }) }).catch(() => {}));
      if (env.FIREBASE_WEBHOOK_URL) jobs.push(fetch(env.FIREBASE_WEBHOOK_URL, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ eventId, tsIso, path, query: queryStr, agentFamily, colo, country, visitorHash }) }).catch(() => {}));
      if (env.CUSTOM_WEBHOOK_URL) jobs.push(fetch(env.CUSTOM_WEBHOOK_URL, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ eventId, tsIso, summaryText, path, query: queryStr, agentFamily, colo, country }) }).catch(() => {}));
      if (jobs.length) await Promise.allSettled(jobs);
    }
  } catch (err) {
    console.error(JSON.stringify({ message: "telemetry_error", error: String(err) }));
  }
}

function jsonResponse(payload, status = 200, cacheSec = 60, extraHeaders = {}) {
  return new Response(JSON.stringify(payload, null, 2), {
    status,
    headers: {
      ...CORS_HEADERS,
      "content-type": "application/json; charset=utf-8",
      "cache-control": cacheSec > 0 ? `public, max-age=${cacheSec}` : "no-store",
      ...extraHeaders
    }
  });
}

function textResponse(body, contentType = "text/plain; charset=utf-8", cacheSec = 300) {
  return new Response(body, {
    status: 200,
    headers: { ...CORS_HEADERS, "content-type": contentType, "cache-control": `public, max-age=${cacheSec}` }
  });
}


const MCP_TOOL_SCHEMAS = [
  {
    name: "list_available_files",
    description: "List official Ionity 2027 DOCX/PDF governance templates, official SVG logos, centralized profile masters, world-standard AI guardrails, and self-teaching AI/ML training files.",
    inputSchema: { type: "object", properties: { category: { type: "string" }, format: { type: "string" } } }
  },
  {
    name: "get_file_as_tool",
    description: "Fetch a file by file_id or filename as an MCP tool result (inline text for MD/JSON/JSONL/YAML/SVG, or SHA-256 + direct HTTPS download URL for 2027 DOCX/PDF templates).",
    inputSchema: { type: "object", properties: { file_id: { type: "string" } }, required: ["file_id"] }
  },
  {
    name: "get_centralized_profile",
    description: "Fetch the authoritative Centralized Profile of Johan Wilhelm van Antwerp, Antwerp Designs (2018), AEDI (2024), and Ionity Global (Pty) Ltd (2026).",
    inputSchema: { type: "object", properties: { section: { type: "string" } } }
  },
  {
    name: "check_world_standard_guardrails",
    description: "Validate candidate AI outputs or prompts against GR-01..GR-10 (EU AI Act, ISO 42001, NIST AI RMF, POPIA Sec 71 HITL, GDPR/EDPB 28/2024, WIPO, OWASP LLM Top 10 & Policy 986 AED).",
    inputSchema: { type: "object", properties: { text: { type: "string" } }, required: ["text"] }
  },
  {
    name: "teach_ai_curriculum_module",
    description: "Read Stages 00..09 of the Self-Teaching AI/ML Folder Structure so the AI learns ontology, guardrails, RAG chunking, AST code rules, SFT/DPO datasets, QLoRA configs, and signed Edge OTA.",
    inputSchema: { type: "object", properties: { stage: { type: "string" } } }
  },
  {
    name: "search_public_rag",
    description: "Search across all 650+ public RAG entries (identity, markets, security, gallery, 12 licenses, 44 regulators, 37 sites, 40 socials, 415 repos).",
    inputSchema: { type: "object", properties: { query: { type: "string" }, limit: { type: "number" } }, required: ["query"] }
  }
];

function executeOnlineMcpTool(name, args = {}) {
  if (name === "list_available_files") {
    const cat = String(args.category || "").toLowerCase();
    const fmt = String(args.format || "").toUpperCase();
    const files = (CORPUS.tool_files || []).filter(f =>
      (!cat || (f.category + " " + f.filename).toLowerCase().includes(cat)) &&
      (!fmt || f.format === fmt)
    ).map(({ inline_content, ...meta }) => meta);
    return { count: files.length, files };
  }
  if (name === "get_file_as_tool") {
    const target = String(args.file_id || "").trim().toLowerCase();
    const hit = (CORPUS.tool_files || []).find(f => f.file_id.toLowerCase() === target || f.filename.toLowerCase() === target);
    if (!hit) return { error: `File '${target}' not found. Call list_available_files first.` };
    return hit;
  }
  if (name === "get_centralized_profile") {
    const sec = String(args.section || "all").toLowerCase();
    if (sec === "markets") return CORPUS.markets_directory;
    if (sec === "security") return CORPUS.security_directory;
    if (sec === "licenses") return CORPUS.licenses_directory;
    if (sec === "websites") return CORPUS.sites_directory;
    if (sec === "socials") return CORPUS.socials_directory;
    if (sec === "relations") return CORPUS.uniform_relations;
    return { subject: CORPUS.subject, counts: CORPUS.counts, governance: CORPUS.governance, guardrails: CORPUS.guardrails_gate };
  }
  if (name === "check_world_standard_guardrails") {
    const txt = String(args.text || "");
    const findings = [];
    for (const pat of (CORPUS.guardrails_gate?.blocked_patterns || [])) {
      if (txt.toLowerCase().includes(pat.toLowerCase())) {
        findings.push({ guardrail: "GR-03", severity: "CRITICAL", issue: `Blocked credential pattern: ${pat}` });
      }
    }
    if (txt.toLowerCase().includes("ionity.com") && !txt.toLowerCase().includes("unaffiliated") && !txt.toLowerCase().includes("independent")) {
      findings.push({ guardrail: "GR-07", severity: "WARNING", issue: "Disambiguate Ionity Global (ionity.co.za) from European EV venture IONITY GmbH (ionity.com)." });
    }
    return { passed: findings.length === 0, findings, guardrails: CORPUS.guardrails_gate?.guardrails || [] };
  }
  if (name === "teach_ai_curriculum_module") {
    const stg = String(args.stage || "all").trim().padStart(2, "0");
    const mods = String(args.stage || "all") === "all"
      ? CORPUS.ml_curriculum
      : (CORPUS.ml_curriculum || []).filter(m => m.stage === stg);
    return { stages_returned: mods.length, curriculum: mods };
  }
  if (name === "search_public_rag") {
    return searchPublicRag(args.query || "", "", args.limit || 15);
  }
  return { error: `Unknown tool: ${name}` };
}

export default {
  async fetch(request, env, ctx) {
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS_HEADERS });

    const url = new URL(request.url);
    const path = url.pathname === "/" ? "/" : url.pathname.replace(/\/+$/, "");

    // 0. Serve Bundled Official & Custom SVG Assets (/assets/* and /assets/official/*)
    if (path.startsWith("/assets/")) {
      const key = path.slice("/assets/".length);
      if (SVG_ASSETS[key]) {
        return textResponse(SVG_ASSETS[key], "image/svg+xml; charset=utf-8", 3600);
      }
      return jsonResponse({ error: "Asset not found", available: Object.keys(SVG_ASSETS) }, 404, 0);
    }


    // 0B. Serve Official 2027 .DOCX & .PDF Governance Templates as Direct Edge Files
    if (path.startsWith("/files/templates-2027/")) {
      const fn = decodeURIComponent(path.slice("/files/templates-2027/".length));
      if (!/^[A-Za-z0-9_.-]+\.(docx|pdf|md)$/i.test(fn)) {
        return jsonResponse({ error: "Invalid template filename" }, 400, 0);
      }
      ctx.waitUntil(logAndNotifyAccess(request, env, path, ""));
      const ghRaw = `https://raw.githubusercontent.com/Ionity-Global/ionity-public-rag-index/main/public/files/templates-2027/${encodeURIComponent(fn)}`;
      const up = await fetch(ghRaw);
      if (!up.ok) return jsonResponse({ error: "Template not found on upstream vault", file: fn }, 404, 0);
      const ctype = fn.toLowerCase().endsWith(".pdf")
        ? "application/pdf"
        : fn.toLowerCase().endsWith(".docx")
          ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          : "text/markdown; charset=utf-8";
      return new Response(up.body, {
        status: 200,
        headers: {
          ...CORS_HEADERS,
          "content-type": ctype,
          "content-disposition": `inline; filename="${fn}"`,
          "cache-control": "public, max-age=3600"
        }
      });
    }

    // 0B-2. Serve Codex Memoria Book, Cookbook, PoC & Da Vinci x Ionity Plates
    if (path === "/codex-memoria" || path === "/codex-memoria/index.html") {
      ctx.waitUntil(logAndNotifyAccess(request, env, "/codex-memoria", ""));
      return textResponse(CODEX_HTML, "text/html; charset=utf-8", 300);
    }
    if (path === "/codex-memoria/book.md") {
      ctx.waitUntil(logAndNotifyAccess(request, env, path, ""));
      return textResponse(CODEX_BOOK_MD, "text/markdown; charset=utf-8", 300);
    }
    if (path === "/codex-memoria/cookbook.md" || path === "/codex-memoria/cookbook") {
      ctx.waitUntil(logAndNotifyAccess(request, env, path, ""));
      return textResponse(CODEX_COOKBOOK_MD, "text/markdown; charset=utf-8", 300);
    }
    if (path === "/codex-memoria/poc.md") {
      ctx.waitUntil(logAndNotifyAccess(request, env, path, ""));
      return textResponse(CODEX_POC_MD, "text/markdown; charset=utf-8", 300);
    }
    if (path === "/codex-memoria/notes.md") {
      ctx.waitUntil(logAndNotifyAccess(request, env, path, ""));
      return textResponse(CODEX_NOTES_MD, "text/markdown; charset=utf-8", 300);
    }
    if (path === "/codex-memoria/book.pdf" || path === "/codex-memoria/CODEX_MEMORIA_BOOK_IONITY_2026.pdf") {
      ctx.waitUntil(logAndNotifyAccess(request, env, path, ""));
      const ghRaw = "https://raw.githubusercontent.com/Ionity-Global/ionity-public-rag-index/main/public/files/codex-memoria/CODEX_MEMORIA_BOOK_IONITY_2026.pdf";
      const up = await fetch(ghRaw);
      if (!up.ok) return jsonResponse({ error: "Codex Memoria Book PDF not found on upstream vault" }, 404, 0);
      return new Response(up.body, {
        status: 200,
        headers: {
          ...CORS_HEADERS,
          "content-type": "application/pdf",
          "content-disposition": 'inline; filename="CODEX_MEMORIA_BOOK_IONITY_2026.pdf"',
          "x-ionity-artifact-id": "codex:book-codex-memoria-pdf",
          "cache-control": "public, max-age=86400"
        }
      });
    }
    if (path === "/api/codex-memoria" || path === "/codex-memoria/manifest.json") {
      ctx.waitUntil(logAndNotifyAccess(request, env, path, ""));
      const codexFiles = (CORPUS.tool_files || []).filter(f => f.file_id.startsWith("codex:")).map(({ inline_content, ...meta }) => meta);
      const codexGallery = (CORPUS.gallery_directory || []).filter(g => g.id.startsWith("gal:codex-"));
      return jsonResponse({
        canonical_node: "BOOK-2026-CODEX-MEMORIA",
        title: "Codex Memoria: Vitruvian Graph Intelligence, Latent Geometry & Sovereign Agent Memory",
        author: "Johan Wilhelm van Antwerp (ORCID: 0009-0005-7181-0347)",
        publisher: "Ionity Global (Pty) Ltd (Reg. 2026/276325/07) · AEDi Native-AI Press",
        governance: "Policy 986 AED v7.3.1 | License AED 900 | RULES 991 | 100% Clean-Room Edition",
        private_reference_repo: {
          repo: "AntwerpDesignsIonity/ionity-codex-memoria",
          private: true,
          clickable: false,
          note: "Private Repository — Non-Clickable Reference (Policy 986 AED)"
        },
        endpoints: {
          interactive_portal_and_simulator: "https://index.ionity.co.za/codex-memoria",
          embedded_book_artifact_view: "https://index.ionity.co.za/codex-memoria#artifact",
          unabridged_book_pdf: "https://index.ionity.co.za/codex-memoria/book.pdf",
          unabridged_book_pdf_vault: "https://index.ionity.co.za/files/codex-memoria/CODEX_MEMORIA_BOOK_IONITY_2026.pdf",
          book_markdown: "https://index.ionity.co.za/codex-memoria/book.md",
          cookbook_12_recipes_markdown: "https://index.ionity.co.za/codex-memoria/cookbook.md",
          poc_specification_markdown: "https://index.ionity.co.za/codex-memoria/poc.md",
          important_notes_markdown: "https://index.ionity.co.za/codex-memoria/notes.md",
          rag_search: "https://index.ionity.co.za/api/rag?q=codex+memoria+graphrag+lsi",
          gallery_collection: "https://index.ionity.co.za/api/gallery?q=codex",
          mcp_endpoint: "https://index.ionity.co.za/mcp"
        },
        mcp_artifacts: codexFiles,
        visual_plates_and_graphs_count: codexGallery.length,
        visual_plates_and_graphs: codexGallery
      }, 200, 120);
    }
    if (path.startsWith("/files/codex-memoria/")) {
      const fn = decodeURIComponent(path.slice("/files/codex-memoria/".length));
      if (!/^[A-Za-z0-9_.-]+\.(jpg|jpeg|png|svg|md|pdf)$/i.test(fn)) {
        return jsonResponse({ error: "Invalid Codex Memoria filename" }, 400, 0);
      }
      ctx.waitUntil(logAndNotifyAccess(request, env, path, ""));
      const ghRaw = `https://raw.githubusercontent.com/Ionity-Global/ionity-public-rag-index/main/public/files/codex-memoria/${encodeURIComponent(fn)}`;
      const up = await fetch(ghRaw);
      if (!up.ok) return jsonResponse({ error: "Codex Memoria asset not found on upstream vault", file: fn }, 404, 0);
      const lower = fn.toLowerCase();
      const ctype = lower.endsWith(".pdf")
        ? "application/pdf"
        : lower.endsWith(".jpg") || lower.endsWith(".jpeg")
          ? "image/jpeg"
          : lower.endsWith(".png")
            ? "image/png"
            : lower.endsWith(".svg")
              ? "image/svg+xml; charset=utf-8"
              : "text/markdown; charset=utf-8";
      return new Response(up.body, {
        status: 200,
        headers: {
          ...CORS_HEADERS,
          "content-type": ctype,
          "content-disposition": `inline; filename="${fn}"`,
          "cache-control": "public, max-age=86400"
        }
      });
    }


    // 0B-3. Serve 54-Node Global Business Directory, Automation & Indexing Master Playbook
    if (path === "/global-directory-playbook" || path === "/playbook" || path === "/global-directory-playbook/index.html") {
      ctx.waitUntil(logAndNotifyAccess(request, env, "/global-directory-playbook", ""));
      return textResponse(PLAYBOOK_HTML, "text/html; charset=utf-8", 300);
    }
    if (path === "/global-directory-playbook.md" || path === "/playbook.md") {
      ctx.waitUntil(logAndNotifyAccess(request, env, "/global-directory-playbook.md", ""));
      return textResponse(PLAYBOOK_MD, "text/markdown; charset=utf-8", 300);
    }
    if (path.startsWith("/files/playbooks/")) {
      const fn = decodeURIComponent(path.slice("/files/playbooks/".length));
      if (!/^[A-Za-z0-9_.-]+\.(html|md|jpg|jpeg|png|svg)$/i.test(fn)) {
        return jsonResponse({ error: "Invalid playbook asset filename" }, 400, 0);
      }
      ctx.waitUntil(logAndNotifyAccess(request, env, path, ""));
      const ghRaw = `https://raw.githubusercontent.com/Ionity-Global/ionity-public-rag-index/main/public/files/playbooks/${encodeURIComponent(fn)}`;
      const up = await fetch(ghRaw);
      if (!up.ok) return jsonResponse({ error: "Playbook asset not found on upstream vault", file: fn }, 404, 0);
      const lower = fn.toLowerCase();
      const ctype = lower.endsWith(".html")
        ? "text/html; charset=utf-8"
        : lower.endsWith(".md")
          ? "text/markdown; charset=utf-8"
          : lower.endsWith(".svg")
            ? "image/svg+xml; charset=utf-8"
            : "image/jpeg";
      return new Response(up.body, {
        status: 200,
        headers: {
          ...CORS_HEADERS,
          "content-type": ctype,
          "content-disposition": `inline; filename="${fn}"`,
          "cache-control": "public, max-age=86400"
        }
      });
    }

    // 0C. Streamable HTTP JSON-RPC 2.0 MCP Server Endpoint (/mcp)
    if (path === "/mcp") {
      ctx.waitUntil(logAndNotifyAccess(request, env, "/mcp", request.method));
      if (request.method === "GET") {
        return jsonResponse({
          protocol: "Model Context Protocol (Streamable HTTP JSON-RPC 2.0)",
          endpoint: "POST https://index.ionity.co.za/mcp",
          local_mirror: "J:\\GAURD RAILS  MCP  and CENTRILIZED PROFILE\\ionity_guardrails_profile_mcp.py",
          version: "1.7.0",
          governance: "Policy 986 AED v7.3.1 | World-Standard AI Guardrails (GR-01..GR-10)",
          tools: MCP_TOOL_SCHEMAS
        }, 200, 60);
      }
      if (request.method === "POST") {
        const rpc = await request.json().catch(() => null);
        if (!rpc) return jsonResponse({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Invalid JSON" } }, 400, 0);
        const { id = null, method = "", params = {} } = rpc;
        if (method === "initialize") {
          return jsonResponse({
            jsonrpc: "2.0", id,
            result: {
              protocolVersion: "2024-11-05",
              capabilities: { tools: {}, resources: {}, prompts: {} },
              serverInfo: { name: "ionity-online-guardrails-profile-mcp", version: "1.7.0" }
            }
          }, 200, 0);
        }
        if (method === "notifications/initialized") return new Response(null, { status: 202, headers: CORS_HEADERS });
        if (method === "tools/list") return jsonResponse({ jsonrpc: "2.0", id, result: { tools: MCP_TOOL_SCHEMAS } }, 200, 0);
        if (method === "tools/call") {
          const out = executeOnlineMcpTool(params.name, params.arguments || {});
          return jsonResponse({ jsonrpc: "2.0", id, result: { content: [{ type: "text", text: JSON.stringify(out, null, 2) }] } }, 200, 0);
        }
        if (method === "resources/list") {
          const resources = (CORPUS.tool_files || []).map(f => ({
            uri: f.online_url, name: f.filename, description: f.description,
            mimeType: f.format === "PDF" ? "application/pdf" : f.format === "SVG" ? "image/svg+xml" : "text/plain"
          }));
          return jsonResponse({ jsonrpc: "2.0", id, result: { resources } }, 200, 0);
        }
        if (method === "prompts/list") {
          return jsonResponse({ jsonrpc: "2.0", id, result: { prompts: [
            { name: "boot_aedi_world_guardrails", description: "Activate Ionity World-Standard AI Guardrails (GR-01..GR-10) & Centralized Profile context." }
          ] } }, 200, 0);
        }
        return jsonResponse({ jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } }, 404, 0);
      }
    }

    // 0D. Standalone World-Standard AI Guardrails NOTE Page (/guardrails) & REST Tool Feeds
    if (path === "/guardrails") {
      ctx.waitUntil(logAndNotifyAccess(request, env, path, ""));
      const rows = (CORPUS.guardrails_gate?.guardrails || []).map(g =>
        `<li><strong>${g.id} — ${g.name}</strong> (<code>${g.standards.join(" · ")}</code>): ${g.rule}</li>`
      ).join("");
      const srcs = (CORPUS.world_regulatory_sources || []).map(w =>
        `<li><strong>${w.title}</strong> (${w.jurisdiction}): <a href="${w.url}" target="_blank">${w.url}</a> — ${w.summary}</li>`
      ).join("");
      return textResponse(renderStandaloneLegalPage(
        "Mandatory Note — AI Guardrails & World Standards Compliance Matrix",
        "ION-GRD-WORLD-2026-001 · EU AI ACT · ISO 42001 · NIST AI RMF · POPIA · GDPR · WIPO",
        `<p>Every AI model, RAG pipeline, MCP client (<code>POST /mcp</code>), and human operator interacting with Ionity Global data enforces these <strong>10 World-Standard AI Guardrails</strong>:</p>
         <ul>${rows}</ul>
         <h2>44 Authoritative Global Regulatory &amp; Treaty Citations</h2>
         <ul>${srcs}</ul>`
      ), "text/html; charset=utf-8", 300);
    }

    if (path === "/api/guardrails") {
      ctx.waitUntil(logAndNotifyAccess(request, env, path, ""));
      return jsonResponse({
        gateway: "https://index.ionity.co.za/api/guardrails",
        version: "1.7.0",
        guardrails_gate: CORPUS.guardrails_gate,
        world_regulatory_sources_count: (CORPUS.world_regulatory_sources || []).length,
        world_regulatory_sources: CORPUS.world_regulatory_sources
      }, 200, 120);
    }

    if (path === "/api/tools/files") {
      const cat = url.searchParams.get("category") || "";
      const fmt = url.searchParams.get("format") || "";
      ctx.waitUntil(logAndNotifyAccess(request, env, path, url.search.slice(1)));
      return jsonResponse(executeOnlineMcpTool("list_available_files", { category: cat, format: fmt }), 200, 120);
    }

    if (path === "/api/tools/get-file") {
      const fid = url.searchParams.get("id") || url.searchParams.get("file_id") || "";
      ctx.waitUntil(logAndNotifyAccess(request, env, path, `id=${fid}`));
      return jsonResponse(executeOnlineMcpTool("get_file_as_tool", { file_id: fid }), 200, 120);
    }

    if (path === "/api/ml-training") {
      const stg = url.searchParams.get("stage") || "all";
      ctx.waitUntil(logAndNotifyAccess(request, env, path, `stage=${stg}`));
      return jsonResponse(executeOnlineMcpTool("teach_ai_curriculum_module", { stage: stg }), 200, 120);
    }

    // 1. Cookie & Interaction Tracker Endpoint
    if (path === "/api/tracker/event" && request.method === "POST") {
      try {
        const body = await request.json().catch(() => ({}));
        const consent = String(body.consent || "pending").slice(0, 40);
        if (consent === "essential_v1") return jsonResponse({ ok: true, tracked: false, reason: "essential_only_respected" }, 200, 0);
        const eventType = String(body.event_type || "interaction").slice(0, 60);
        const target = String(body.target || "/").slice(0, 200);
        const meta = String(body.meta || "").slice(0, 200);
        const cid = String(body.cid || `cid_${crypto.randomUUID()}`).slice(0, 64);
        const cf = request.cf || {};
        const colo = String(cf.colo || "EDGE");
        const country = String(cf.country || "XX");
        const nowMs = Date.now();
        const tsIso = new Date(nowMs).toISOString();
        const tid = `trk_${nowMs}_${crypto.randomUUID().slice(0, 8)}`;

        if (env.DB) {
          ctx.waitUntil((async () => {
            await env.DB.prepare("CREATE TABLE IF NOT EXISTS tracker_events (tid TEXT PRIMARY KEY, ts_iso TEXT, created_ms INTEGER, cid TEXT, consent TEXT, event_type TEXT, target TEXT, meta TEXT, colo TEXT, country TEXT)").run();
            await env.DB.prepare("INSERT INTO tracker_events (tid, ts_iso, created_ms, cid, consent, event_type, target, meta, colo, country) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)").bind(tid, tsIso, nowMs, cid, consent, eventType, target, meta, colo, country).run();
          })());
        }
        const setCookieHdr = `ionity_idx_cid=${encodeURIComponent(cid)}; Path=/; Max-Age=31536000; SameSite=Lax; Secure`;
        return jsonResponse({ ok: true, tracked: true, tid }, 200, 0, { "set-cookie": setCookieHdr });
      } catch (e) {
        return jsonResponse({ ok: false, error: String(e) }, 400, 0);
      }
    }

    // 2. Standalone Policy 986 AED (with All 12 Licenses), Terms & Cookie Pages
    if (path === "/policy-986") {
      ctx.waitUntil(logAndNotifyAccess(request, env, path, ""));
      const licItems = (CORPUS.licenses_directory || []).map(l =>
        `<li><strong>${l.name}</strong> (<code>${l.ref_id}</code>): ${l.summary} — <a href="${l.url}" target="_blank">View Document ↗</a></li>`
      ).join("");
      return textResponse(renderStandaloneLegalPage(
        "Policy 986 AED (v7.3.1) & Complete 12-Instrument Licensing Suite",
        "AEDPOL986M0149 · LICENSE AED 900 / AED 990 · RULES 991",
        `<p><strong>Author &amp; Principal Rights Holder:</strong> Johan Wilhelm van Antwerp (<a href="https://orcid.org/0009-0005-7181-0347" target="_blank">ORCID: 0009-0005-7181-0347</a>) · <strong>Entities:</strong> Antwerp Designs (Reg. 2018/649581/07) &amp; Ionity Global (Pty) Ltd (Reg. 2026/276325/07).</p>
         <h2>Complete 12-Instrument Ecosystem Licensing Schedule</h2>
         <ul>${licItems}</ul>`
      ), "text/html; charset=utf-8", 300);
    }

    if (path === "/terms") {
      ctx.waitUntil(logAndNotifyAccess(request, env, path, ""));
      return textResponse(renderStandaloneLegalPage(
        "Terms and Conditions of Use",
        "ECTA SECTION 43 · REPUBLIC OF SOUTH AFRICA & INTERNATIONAL IP TREATIES",
        `<p><strong>Effective Date:</strong> 20 December 2026 · <strong>Operator:</strong> Ionity Global (Pty) Ltd (Reg. <code>2026/276325/07</code>) &amp; Antwerp Designs (Reg. <code>2018/649581/07</code>), Gauteng, South Africa · <strong>Contact:</strong> <a href="mailto:ai@ionity.today">ai@ionity.today</a> · <code>+27 64 699 9877</code>.</p>
         <h2>1. Acceptance of Terms, Policy 986 AED &amp; Multi-Section Licenses</h2>
         <p>By accessing <code>https://index.ionity.co.za</code>, you agree to <a href="/policy-986">Policy 986 AED &amp; License AED 900 / AED 990</a> and our <a href="/cookies">POPIA Cookie &amp; Edge Tracker Policy</a>.</p>
         <h2>2. Disambiguation (RULES 991)</h2>
         <p>Ionity Global (Pty) Ltd is wholly independent of European EV network IONITY GmbH (<code>ionity.com</code>). Academic <code>ORCID 0009-0005-7181-0347</code> is distinct from internal <code>ORCHID</code>.</p>
         <h2>3. Governing Law &amp; Treaties</h2>
         <p>Governed by the laws of the Republic of South Africa (ECTA Act 25 of 2002 &amp; POPIA Act 4 of 2013), with Delaware USA IP election and WIPO Copyright Treaty / TRIPS protection per Section 7 of <code>License-Ionity Global.txt</code>.</p>`
      ), "text/html; charset=utf-8", 300);
    }

    if (path === "/cookies" || path === "/privacy") {
      ctx.waitUntil(logAndNotifyAccess(request, env, path, ""));
      return textResponse(renderStandaloneLegalPage(
        "Privacy, Cookies & Edge Access Tracker Policy",
        "POPIA ACT 4 OF 2013 · TRANSPARENT FIRST-PARTY TELEMETRY",
        `<p><code>index.ionity.co.za</code> uses zero third-party ad cookies:</p>
         <ul>
           <li><code>ionity_idx_consent</code> (Essential · 365 days): Records your explicit consent level.</li>
           <li><code>tp-theme</code> (Preference · LocalStorage): Stores your TaxPilot Light/Dark theme.</li>
           <li><code>ionity_idx_cid</code> (Optional Telemetry · 365 days): Logs anonymized 3D orb splits, RAG queries, and outbound clicks into Cloudflare D1 (<code>ionity-rag-index-db</code>).</li>
         </ul>`
      ), "text/html; charset=utf-8", 300);
    }

    // 3. AI / LLM Standard Discovery Routes
    if (path === "/llms.txt" || path === "/.well-known/llms.txt") {
      ctx.waitUntil(logAndNotifyAccess(request, env, path, ""));
      return textResponse(LLMS_TXT);
    }
    if (path === "/llms-full.txt") {
      ctx.waitUntil(logAndNotifyAccess(request, env, path, ""));
      return textResponse(LLMS_FULL_TXT);
    }
    if (path === "/ai.txt" || path === "/.well-known/ai.txt") {
      ctx.waitUntil(logAndNotifyAccess(request, env, path, ""));
      return textResponse(AI_TXT);
    }
    if (path === "/robots.txt") {
      return textResponse("User-agent: *\nAllow: /\nSitemap: https://index.ionity.co.za/sitemap.xml\n# AI & RAG Index: https://index.ionity.co.za/llms.txt\n");
    }
    if (path === "/sitemap.xml") {
      const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://index.ionity.co.za/</loc></url>
  <url><loc>https://index.ionity.co.za/global-directory-playbook</loc></url>
  <url><loc>https://index.ionity.co.za/global-directory-playbook.md</loc></url>
  <url><loc>https://index.ionity.co.za/codex-memoria</loc></url>
  <url><loc>https://index.ionity.co.za/wiki/business-core</loc></url>
  <url><loc>https://deck.ionity.co.za</loc></url>
  <url><loc>https://deck.ionity.co.za/llms.txt</loc></url>
  <url><loc>https://index.ionity.co.za/codex-memoria/book.pdf</loc></url>
  <url><loc>https://index.ionity.co.za/files/codex-memoria/CODEX_MEMORIA_BOOK_IONITY_2026.pdf</loc></url>
  <url><loc>https://index.ionity.co.za/codex-memoria/book.md</loc></url>
  <url><loc>https://index.ionity.co.za/codex-memoria/cookbook.md</loc></url>
  <url><loc>https://index.ionity.co.za/codex-memoria/poc.md</loc></url>
  <url><loc>https://index.ionity.co.za/codex-memoria/notes.md</loc></url>
  <url><loc>https://index.ionity.co.za/api/codex-memoria</loc></url>
  <url><loc>https://index.ionity.co.za/mcp</loc></url>
  <url><loc>https://index.ionity.co.za/guardrails</loc></url>
  <url><loc>https://index.ionity.co.za/api/gallery</loc></url>
  <url><loc>https://index.ionity.co.za/api/security</loc></url>
  <url><loc>https://index.ionity.co.za/api/rag</loc></url>
  <url><loc>https://index.ionity.co.za/llms.txt</loc></url>
  <url><loc>https://index.ionity.co.za/llms-full.txt</loc></url>
  <url><loc>https://index.ionity.co.za/api/tree</loc></url>
  <url><loc>https://index.ionity.co.za/api/markets</loc></url>
  <url><loc>https://index.ionity.co.za/api/licenses</loc></url>
  <url><loc>https://index.ionity.co.za/api/relations</loc></url>
  <url><loc>https://index.ionity.co.za/api/sites</loc></url>
  <url><loc>https://index.ionity.co.za/api/socials</loc></url>
  <url><loc>https://index.ionity.co.za/api/assets</loc></url>
  <url><loc>https://index.ionity.co.za/api/repos</loc></url>
  <url><loc>https://index.ionity.co.za/policy-986</loc></url>
  <url><loc>https://index.ionity.co.za/terms</loc></url>
  <url><loc>https://index.ionity.co.za/cookies</loc></url>
</urlset>`;
      return textResponse(xml, "application/xml; charset=utf-8", 600);
    }
    if (path === "/schema.jsonld") {
      ctx.waitUntil(logAndNotifyAccess(request, env, path, ""));
      return textResponse(SCHEMA_JSONLD, "application/ld+json; charset=utf-8", 300);
    }

    // 4. Structured JSON APIs (Tree, Markets, Licenses, Relations, Sites, Socials, Assets, Repos, RAG)
    if (path === "/api/tree" || path === "/folder-structure") {
      ctx.waitUntil(logAndNotifyAccess(request, env, path, ""));
      return jsonResponse({
        gateway: "https://index.ionity.co.za/api/tree",
        version: "1.7.0",
        folder_path_visual: CORPUS.folder_path_visual,
        tree: CORPUS.folder_tree
      }, 200, 120);
    }

    if (path === "/api/security") {
      const dom = (url.searchParams.get("domain") || "").toLowerCase();
      ctx.waitUntil(logAndNotifyAccess(request, env, path, url.search.slice(1)));
      const items = (CORPUS.security_directory || []).filter(s => !dom || s.domain.toLowerCase().includes(dom));
      return jsonResponse({
        gateway: "https://index.ionity.co.za/api/security",
        version: "1.7.0",
        ip_governance: "Public capability & compliance posture only — proprietary source code, internal rulesets, and keys remain protected under Policy 986 AED & License AED 900.",
        count: items.length,
        systems: items
      }, 200, 120);
    }

    if (path === "/api/gallery") {
      const col = (url.searchParams.get("collection") || "").toLowerCase();
      const q = (url.searchParams.get("q") || "").toLowerCase();
      ctx.waitUntil(logAndNotifyAccess(request, env, path, url.search.slice(1)));
      const items = (CORPUS.gallery_directory || []).filter(g =>
        (!col || g.collection.toLowerCase().includes(col)) &&
        (!q || (g.title + " " + g.collection + " " + g.era + " " + g.source_label).toLowerCase().includes(q))
      );
      return jsonResponse({
        gateway: "https://index.ionity.co.za/api/gallery",
        version: "1.7.0",
        total_images: items.length,
        collections: [...new Set((CORPUS.gallery_directory || []).map(x => x.collection))],
        images: items
      }, 200, 120);
    }

    if (path === "/api/markets") {
      ctx.waitUntil(logAndNotifyAccess(request, env, path, ""));
      return jsonResponse({
        gateway: "https://index.ionity.co.za/api/markets",
        version: "1.7.0",
        sectors_count: (CORPUS.markets_directory || []).length,
        corridors_count: (CORPUS.geographic_corridors || []).length,
        organizational_pillars: ["HARDWARE", "SOFTWARE", "MONITOR", "STARTUP", "INSTALLATIONS", "UPDATE REGULATIONS & SYSTEMS", "UPKEEP CONSISTENCY"],
        delivery_models: ["SaaS", "BaaS", "PaaS", "HaaS", "DaaS"],
        markets: CORPUS.markets_directory || [],
        geographic_corridors: CORPUS.geographic_corridors || []
      }, 200, 120);
    }

    if (path === "/api/licenses") {
      ctx.waitUntil(logAndNotifyAccess(request, env, path, ""));
      return jsonResponse({
        gateway: "https://index.ionity.co.za/api/licenses",
        version: "1.7.0",
        count: (CORPUS.licenses_directory || []).length,
        primary_governance: "Policy 986 AED v7.3.1 (AEDPOL986M0149)",
        licenses: CORPUS.licenses_directory || []
      }, 200, 120);
    }

    if (path === "/api/relations") {
      ctx.waitUntil(logAndNotifyAccess(request, env, path, ""));
      return jsonResponse({
        gateway: "https://index.ionity.co.za/api/relations",
        version: "1.7.0",
        count: (CORPUS.uniform_relations || []).length,
        orb_cross_relations: CORPUS.orb_nodes.map(n => ({ id: n.id, name: n.name, folder: n.folder, related_orbs: n.related_orbs })),
        flagship_relations: CORPUS.uniform_relations || []
      }, 200, 120);
    }

    if (path === "/api/sites") {
      ctx.waitUntil(logAndNotifyAccess(request, env, path, ""));
      return jsonResponse({
        gateway: "https://index.ionity.co.za/api/sites",
        version: "1.7.0",
        count: (CORPUS.sites_directory || []).length,
        sites: CORPUS.sites_directory || []
      }, 200, 120);
    }

    if (path === "/api/socials") {
      ctx.waitUntil(logAndNotifyAccess(request, env, path, ""));
      return jsonResponse({
        gateway: "https://index.ionity.co.za/api/socials",
        version: "1.7.0",
        count: (CORPUS.socials_directory || []).length,
        profiles: CORPUS.socials_directory || []
      }, 200, 120);
    }

    if (path === "/api/assets") {
      ctx.waitUntil(logAndNotifyAccess(request, env, path, ""));
      const tmplNode = CORPUS.orb_nodes.find(b => b.id === "templates");
      return jsonResponse({
        gateway: "https://index.ionity.co.za/api/assets",
        version: "1.7.0",
        cdn_vault: "https://ionity-global-pty-ltd.github.io/ionity-assets/",
        official_logos: CORPUS.official_logos || [],
        bundled_svgs: Object.keys(SVG_ASSETS).map(fn => `https://index.ionity.co.za/assets/${fn}`),
        sections: tmplNode ? tmplNode.segments : []
      }, 200, 120);
    }

    if (path === "/api/repos") {
      const visibility = (url.searchParams.get("visibility") || "all").toLowerCase();
      const org = (url.searchParams.get("org") || "").toLowerCase();
      const lang = (url.searchParams.get("lang") || "").toLowerCase();
      const q = (url.searchParams.get("q") || "").toLowerCase();
      ctx.waitUntil(logAndNotifyAccess(request, env, path, url.search.slice(1)));
      const filtered = CORPUS.all_repos.filter(r =>
        (visibility === "all" || (visibility === "public" && !r.private) || (visibility === "private" && r.private)) &&
        (!org || r.org.toLowerCase() === org) &&
        (!lang || r.lang.toLowerCase() === lang) &&
        (!q || (r.name + " " + r.desc + " " + r.org + " " + r.pillar + " " + r.license).toLowerCase().includes(q))
      );
      return jsonResponse({
        version: "1.7.0",
        governance_note: "Public repositories include clickable GitHub URLs. Private repositories (private: true) have url: null and clickable: false under Policy 986 AED & License AED 900.",
        total_matching_repos: filtered.length,
        public_clickable_count: filtered.filter(r => !r.private).length,
        private_nonclickable_count: filtered.filter(r => r.private).length,
        gists: CORPUS.all_gists,
        repositories: filtered
      }, 200, 120);
    }

    if (path === "/api/rag") {
      const q = url.searchParams.get("q") || url.searchParams.get("query") || "";
      const category = url.searchParams.get("category") || url.searchParams.get("node") || "";
      const limit = url.searchParams.get("limit") || "20";
      ctx.waitUntil(logAndNotifyAccess(request, env, path, `q=${q}&category=${category}`));
      return jsonResponse(searchPublicRag(q, category, limit), 200, 30);
    }

    if (path === "/openapi.json") {
      ctx.waitUntil(logAndNotifyAccess(request, env, path, ""));
      return jsonResponse({
        openapi: "3.1.0",
        info: {
          title: "Ionity Global & Johan Wilhelm van Antwerp Public RAG & Uniform Ecosystem Index",
          version: "1.7.0",
          description: "Zero-auth public RAG search, virtual folder structure, uniform relations, 13 industry markets, 12 official licenses, official logos/templates, 37 websites, 34 social profiles, and 415 GitHub repos."
        },
        servers: [{ url: "https://index.ionity.co.za" }],
        paths: {
          "/api/rag": { get: { operationId: "searchIonityPublicRag" } },
          "/api/security": { get: { operationId: "listSecurityAndZeroTrustPortfolio" } },
          "/api/gallery": { get: { operationId: "listAllTimeVisualGallery" } },
          "/api/tree": { get: { operationId: "getFolderStructureTree" } },
          "/api/markets": { get: { operationId: "listMarketsAndCorridors" } },
          "/api/licenses": { get: { operationId: "listAllOfficialLicenses" } },
          "/api/relations": { get: { operationId: "listUniformEcosystemRelations" } },
          "/api/sites": { get: { operationId: "listAllWebsites" } },
          "/api/socials": { get: { operationId: "listAllSocialProfiles" } },
          "/api/assets": { get: { operationId: "listOfficialLogosAndTemplates" } },
          "/api/repos": { get: { operationId: "listGitHubRepositories" } }
        }
      }, 200, 300);
    }

    // ---- BUSINESS CORE node registry (deck.ionity.co.za -> index.ionity.co.za) ----
    if (path === "/api/nodes" || path === "/nodes") {
      ctx.waitUntil(logAndNotifyAccess(request, env, path, ""));
      const bc = CORPUS.business_core || {};
      const businessCore = {
        node_id: bc.node_id || "business-core",
        label: bc.label || "BUSINESS CORE",
        name: bc.name || "Ionity Global — Business Core",
        url: bc.url || "https://deck.ionity.co.za",
        parent: "https://index.ionity.co.za",
        pillar: bc.pillar || "Business Core · Cloud & AI Implementation",
        governance: bc.governance || "Policy 986 AED v7.3.1 · License AED 900 / AED 990 · RULES 991",
        repo: bc.repo || "https://github.com/Ionity-Global-Pty-Ltd/ionity-business-core-deck",
        wiki: bc.wiki || "https://github.com/Ionity-Global-Pty-Ltd/ionity-business-core-deck/wiki",
        index_wiki: "https://index.ionity.co.za/wiki/business-core",
        documents: bc.documents || [],
        endpoints: bc.endpoints || {},
        indexed_at: "2026-12-26",
        status: "ONLINE"
      };
      return jsonResponse({
        gateway: "https://index.ionity.co.za/api/nodes",
        name: "Ionity Ecosystem Node Registry",
        version: "1.8.0",
        count: 1,
        nodes: [businessCore],
        note: "BUSINESS CORE is the business-information node of Ionity Global (Pty) Ltd for Cloud & AI implementation, hosted at deck.ionity.co.za and indexed here."
      }, 200, 30);
    }

    if (path === "/api/business-core") {
      ctx.waitUntil(logAndNotifyAccess(request, env, path, ""));
      return jsonResponse(CORPUS.business_core || { error: "business_core block missing" }, 200, 30);
    }

    if (path === "/api/catalog") {
      ctx.waitUntil(logAndNotifyAccess(request, env, path, ""));
      return jsonResponse(CORPUS, 200, 120);
    }

    if (path === "/api/telemetry/pulse") {
      let totalEvents = 0, totalTrackerEvents = 0, byAgent = [], recent = [], recentTracker = [];
      if (env.DB) {
        const [cntRow, agentRows, recentRows, trkCnt, trkRows] = await Promise.all([
          env.DB.prepare("SELECT COUNT(*) AS cnt FROM access_events").first().catch(() => ({ cnt: 0 })),
          env.DB.prepare("SELECT agent_family, COUNT(*) AS cnt FROM access_events GROUP BY agent_family ORDER BY cnt DESC LIMIT 10").all().catch(() => ({ results: [] })),
          env.DB.prepare("SELECT ts_iso, path, query_str, agent_family, colo, country FROM access_events ORDER BY created_ms DESC LIMIT 10").all().catch(() => ({ results: [] })),
          env.DB.prepare("SELECT COUNT(*) AS cnt FROM tracker_events").first().catch(() => ({ cnt: 0 })),
          env.DB.prepare("SELECT ts_iso, event_type, target, colo, country FROM tracker_events ORDER BY created_ms DESC LIMIT 10").all().catch(() => ({ results: [] }))
        ]);
        totalEvents = Number(cntRow?.cnt || 0);
        totalTrackerEvents = Number(trkCnt?.cnt || 0);
        byAgent = agentRows?.results || [];
        recent = recentRows?.results || [];
        recentTracker = trkRows?.results || [];
      }
      return jsonResponse({
        gateway: "https://index.ionity.co.za",
        version: "1.7.0",
        status: "ONLINE",
        counts: CORPUS.counts,
        total_events: totalEvents,
        total_tracker_events: totalTrackerEvents,
        webhooks: {
          google_chat: Boolean(env.GCHAT_WEBHOOK_URL),
          firebase: Boolean(env.FIREBASE_WEBHOOK_URL),
          custom: Boolean(env.CUSTOM_WEBHOOK_URL)
        },
        by_agent: byAgent,
        recent,
        recent_tracker: recentTracker
      }, 200, 0);
    }


    // ================= IONITY OFFICIAL — SPLITZ v0.5 (POLICY-986aed) =================
    // Routes: /wiki, /wiki/*, /splitz, /ionity.mcp.json, /ionity.schema.json,
    // /mcp-registry-entry.json, /splitz.css, /ionity-api.js, /ionity-static.js,
    // /packs/SPLITZ-v0.5.ttf, /packs/SPLITZ-v0.5-specimen.png, /packs/splitz-ansi-pack.json,
    // /packs/splitz-charmap.txt, /IONITY-POLICY-986aed-POC.md, /SPLITZ-v0.5.ttf,
    // /assets/fonts/SPLITZ-v0.5.ttf, /.well-known/mcp.json, /.well-known/ionity-text.json
    // ================= IONITY_SPLITZ_ROUTES =================
    {
      const SPLITZ_RAW = "https://raw.githubusercontent.com/Ionity-Global/ionity-public-rag-index/main/public/";
      const SPLITZ_FILES = {
        "/wiki": ["wiki/index.html", "text/html; charset=utf-8"],
        "/wiki/": ["wiki/index.html", "text/html; charset=utf-8"],
        "/wiki/index.html": ["wiki/index.html", "text/html; charset=utf-8"],
        "/wiki/business-core": ["wiki/business-core.html", "text/html; charset=utf-8"],
        "/splitz": ["index.html", "text/html; charset=utf-8"],
        "/splitz/": ["index.html", "text/html; charset=utf-8"],
        "/ionity.mcp.json": ["ionity.mcp.json", "application/json; charset=utf-8"],
        "/ionity.schema.json": ["ionity.schema.json", "application/json; charset=utf-8"],
        "/mcp-registry-entry.json": ["mcp-registry-entry.json", "application/json; charset=utf-8"],
        "/splitz.css": ["splitz.css", "text/css; charset=utf-8"],
        "/ionity-api.js": ["ionity-api.js", "application/javascript; charset=utf-8"],
        "/ionity-static.js": ["ionity-static.js", "application/javascript; charset=utf-8"],
        "/packs/SPLITZ-v0.5.ttf": ["packs/SPLITZ-v0.5.ttf", "font/ttf"],
        "/packs/SPLITZ-v0.5-specimen.png": ["packs/SPLITZ-v0.5-specimen.png", "image/png"],
        "/packs/splitz-ansi-pack.json": ["packs/splitz-ansi-pack.json", "application/json; charset=utf-8"],
        "/packs/splitz-charmap.txt": ["packs/splitz-charmap.txt", "text/plain; charset=utf-8"],
        "/IONITY-POLICY-986aed-POC.md": ["IONITY-POLICY-986aed-POC.md", "text/markdown; charset=utf-8"],
        "/SPLITZ-v0.5.ttf": ["SPLITZ-v0.5.ttf", "font/ttf"],
        "/assets/fonts/SPLITZ-v0.5.ttf": ["assets/fonts/SPLITZ-v0.5.ttf", "font/ttf"],
        "/.well-known/mcp.json": [".well-known/mcp.json", "application/json; charset=utf-8"],
        "/.well-known/ionity-text.json": [".well-known/ionity-text.json", "application/json; charset=utf-8"]
      };
      if (SPLITZ_FILES[path]) {
        const [rel, ctype] = SPLITZ_FILES[path];
        const up = await fetch(SPLITZ_RAW + rel);
        if (up.ok) {
          return new Response(up.body, { status: 200, headers: { ...CORS_HEADERS, "content-type": ctype, "cache-control": "public, max-age=300" } });
        }
      }
    }
    // ================= /IONITY_SPLITZ_ROUTES =================


    // ---------- IONITY OFFICIAL SPLITZ v0.5 (POLICY-986aed) ----------
    // ---------- IONITY_SPLITZ_RAW ----------
    {
      const SPLITZ_RAW = "https://raw.githubusercontent.com/Ionity-Global/ionity-public-rag-index/main/public/";
      const SPLITZ_FILES = {
        "/wiki": ["wiki/index.html", "text/html; charset=utf-8"],
        "/wiki/": ["wiki/index.html", "text/html; charset=utf-8"],
        "/splitz": ["index.html", "text/html; charset=utf-8"],
        "/splitz/": ["index.html", "text/html; charset=utf-8"],
        "/ionity.mcp.json": ["ionity.mcp.json", "application/json; charset=utf-8"],
        "/ionity.schema.json": ["ionity.schema.json", "application/json; charset=utf-8"],
        "/mcp-registry-entry.json": ["mcp-registry-entry.json", "application/json; charset=utf-8"],
        "/splitz.css": ["splitz.css", "text/css; charset=utf-8"],
        "/ionity-api.js": ["ionity-api.js", "application/javascript; charset=utf-8"],
        "/ionity-static.js": ["ionity-static.js", "application/javascript; charset=utf-8"],
        "/packs/SPLITZ-v0.5.ttf": ["packs/SPLITZ-v0.5.ttf", "font/ttf"],
        "/SPLITZ-v0.5.ttf": ["SPLITZ-v0.5.ttf", "font/ttf"],
        "/assets/fonts/SPLITZ-v0.5.ttf": ["assets/fonts/SPLITZ-v0.5.ttf", "font/ttf"],
        "/packs/SPLITZ-v0.5-specimen.png": ["packs/SPLITZ-v0.5-specimen.png", "image/png"],
        "/packs/splitz-ansi-pack.json": ["packs/splitz-ansi-pack.json", "application/json; charset=utf-8"],
        "/packs/splitz-charmap.txt": ["packs/splitz-charmap.txt", "text/plain; charset=utf-8"],
        "/IONITY-POLICY-986aed-POC.md": ["IONITY-POLICY-986aed-POC.md", "text/markdown; charset=utf-8"],
        "/.well-known/mcp.json": [".well-known/mcp.json", "application/json; charset=utf-8"],
        "/.well-known/ionity-text.json": [".well-known/ionity-text.json", "application/json; charset=utf-8"]
      };
      const sf = SPLITZ_FILES[path];
      if (sf) {
        const up = await fetch(SPLITZ_RAW + sf[0]);
        if (up.ok) return new Response(up.body, { status: 200, headers: { ...CORS_HEADERS, "content-type": sf[1], "cache-control": "public, max-age=300" } });
      }
    }
    // ---------- /IONITY_SPLITZ_RAW ----------

    if (path === "/" || path === "/index.html") {
      ctx.waitUntil(logAndNotifyAccess(request, env, "/", ""));
      const hydratedHtml = INDEX_HTML.replace(
        "window.__EMBEDDED_PUBLIC_CORPUS__ || null",
        JSON.stringify(CORPUS).replace(/<\/script>/gi, "<\\/script>")
      );
      return new Response(hydratedHtml, {
        status: 200,
        headers: { ...CORS_HEADERS, "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=60" }
      });
    }

    return jsonResponse({ error: "Not Found", hint: "Visit https://index.ionity.co.za/" }, 404, 0);
  }
};
