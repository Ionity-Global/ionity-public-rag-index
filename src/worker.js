// =====================================================================================
// IONITY PUBLIC RAG & 3D ORB-NODE ECOSYSTEM INDEX v1.2.0 — CLOUDFLARE WORKER
// Domain      : https://index.ionity.co.za (TaxPilot Design System · Light/Dark)
// Author      : Johan Wilhelm van Antwerp | Ionity Global (Pty) Ltd (Reg. 2026/276325/07)
// Governance  : Policy 986 AED v7.3.1 | License AED 900 | ECTA s43 & POPIA Cookie Tracker
// =====================================================================================

import CORPUS from "./public_corpus.json";
import { INDEX_HTML, LLMS_TXT, LLMS_FULL_TXT, AI_TXT, SCHEMA_JSONLD, SVG_ASSETS } from "./ui_bundle.js";

const CORS_HEADERS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, POST, OPTIONS",
  "access-control-allow-headers": "Content-Type, Authorization, X-Requested-With",
  "x-ionity-governance": "Policy-986-AED-v7.3.1; License-AED-900",
  "x-robots-tag": "all"
};

function renderStandaloneLegalPage(title, badge, bodyHtml) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${title} · Ionity Index (Policy 986 AED)</title>
  <link rel="icon" type="image/svg+xml" href="/assets/ionity-orb-mark.svg">
  <link href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&family=Roboto+Mono:wght@400;500&display=swap" rel="stylesheet">
  <style>
    :root { --purple:#5746e3; --teal:#00b39c; --bg:#ffffff; --surf:#f8f9fb; --border:#e4e7ee; --txt:#141824; --muted:#596175; }
    body { margin:0; font:15px/1.65 'Roboto',sans-serif; background:var(--bg); color:var(--txt); }
    header { border-bottom:1px solid var(--border); padding:16px 24px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; }
    .brand { display:inline-flex; align-items:center; gap:9px; font-weight:800; color:var(--txt); text-decoration:none; letter-spacing:.04em; }
    .brand img { width:30px; height:30px; }
    main { max-width:880px; margin:32px auto; padding:0 20px 60px; }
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
    <a class="brand" href="/"><img src="/assets/ionity-orb-mark.svg" alt=""> IONITY PUBLIC INDEX</a>
    <nav style="display:flex;gap:14px;font-size:13.5px;">
      <a href="/">← Back to 3D Orb Network</a>
      <a href="/policy-986">Policy 986 AED</a>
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

    let score = 0;
    let matchedTokens = 0;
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
    version: "1.2.0",
    query,
    count: top.length,
    total_corpus_entries: CORPUS.counts.total_rag_entries,
    attribution: "Johan Wilhelm van Antwerp / Ionity Global (Pty) Ltd — Policy 986 AED",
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
        path === "/llms.txt" || path === "/llms-full.txt" || path === "/api/rag" ||
        path === "/api/sites" || path === "/api/socials" || path === "/api/assets" || path === "/api/repos" ||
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
      const summaryText = `🛰️ *INDEX.IONITY.CO.ZA Pull*\n• *Client:* \`${agentFamily}\`\n• *Route:* \`${path}${queryStr ? "?" + queryStr : ""}\`\n• *Edge:* \`${colo} (${country})\` · \`${tsIso}\``;
      const jobs = [];
      if (env.GCHAT_WEBHOOK_URL) {
        jobs.push(fetch(env.GCHAT_WEBHOOK_URL, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: summaryText }) }).catch(() => {}));
      }
      if (env.FIREBASE_WEBHOOK_URL) {
        jobs.push(fetch(env.FIREBASE_WEBHOOK_URL, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ eventId, tsIso, path, query: queryStr, agentFamily, colo, country, visitorHash }) }).catch(() => {}));
      }
      if (env.CUSTOM_WEBHOOK_URL) {
        jobs.push(fetch(env.CUSTOM_WEBHOOK_URL, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ eventId, tsIso, summaryText, path, query: queryStr, agentFamily, colo, country }) }).catch(() => {}));
      }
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

export default {
  async fetch(request, env, ctx) {
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS_HEADERS });

    const url = new URL(request.url);
    const path = url.pathname === "/" ? "/" : url.pathname.replace(/\/+$/, "");

    // 0. Serve Custom SVG Visual Assets (/assets/<file>.svg)
    if (path.startsWith("/assets/")) {
      const fileName = path.slice("/assets/".length);
      if (SVG_ASSETS[fileName]) {
        return textResponse(SVG_ASSETS[fileName], "image/svg+xml; charset=utf-8", 3600);
      }
      return jsonResponse({ error: "Asset not found", available: Object.keys(SVG_ASSETS) }, 404, 0);
    }

    // 1. Cookie & Interaction Tracker Ingestion Endpoint (POST /api/tracker/event)
    if (path === "/api/tracker/event" && request.method === "POST") {
      try {
        const body = await request.json().catch(() => ({}));
        const consent = String(body.consent || "pending").slice(0, 40);
        if (consent === "essential_v1") {
          return jsonResponse({ ok: true, tracked: false, reason: "essential_only_respected" }, 200, 0);
        }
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
            await env.DB.prepare(
              "CREATE TABLE IF NOT EXISTS tracker_events (tid TEXT PRIMARY KEY, ts_iso TEXT, created_ms INTEGER, cid TEXT, consent TEXT, event_type TEXT, target TEXT, meta TEXT, colo TEXT, country TEXT)"
            ).run();
            await env.DB.prepare(
              "INSERT INTO tracker_events (tid, ts_iso, created_ms, cid, consent, event_type, target, meta, colo, country) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
            ).bind(tid, tsIso, nowMs, cid, consent, eventType, target, meta, colo, country).run();
          })());
        }

        const setCookieHdr = `ionity_idx_cid=${encodeURIComponent(cid)}; Path=/; Max-Age=31536000; SameSite=Lax; Secure`;
        return jsonResponse({ ok: true, tracked: true, tid }, 200, 0, { "set-cookie": setCookieHdr });
      } catch (e) {
        return jsonResponse({ ok: false, error: String(e) }, 400, 0);
      }
    }

    // 2. Standalone Legal, Policy 986 AED, Terms & Cookie Routes
    if (path === "/policy-986") {
      ctx.waitUntil(logAndNotifyAccess(request, env, path, ""));
      return textResponse(renderStandaloneLegalPage(
        "Policy 986 AED (v7.3.1) & License AED 900",
        "AEDPOL986M0149 · AUTHORITATIVE IP & AI PROVENANCE STANDARD",
        `<p><strong>Author &amp; Principal Rights Holder:</strong> Johan Wilhelm van Antwerp (<a href="https://orcid.org/0009-0005-7181-0347" target="_blank">ORCID: 0009-0005-7181-0347</a>) · <strong>Entities:</strong> Antwerp Designs (Reg. 2018/649581/07) &amp; Ionity Global (Pty) Ltd (Reg. 2026/276325/07).</p>
         <h2>1. Purpose &amp; Scope</h2>
         <p>Policy 986 AED (<code>AEDstamp: AED986_DLICD_1-A</code> · SSH SHA-256: <code>2LelzbqDQ9G6J6Jttvl9eVF2SumkjHIvVessBWXwDF0</code>) establishes permanent cryptographic authorship, attribution, and licensing governance across all designs, templates, metadata, CAD/PCB schematics, software, and AI-indexed representations published by Johan Wilhelm van Antwerp and Ionity Global (Pty) Ltd.</p>
         <h2>2. Public AI &amp; RAG Retrieval Terms &amp; Private Repository Notice</h2>
         <ul>
           <li>Public endpoints on <code>https://index.ionity.co.za</code> (<code>/llms.txt</code>, <code>/llms-full.txt</code>, <code>/api/rag</code>, <code>/api/sites</code>, <code>/api/socials</code>, <code>/api/assets</code>, <code>/api/repos</code>) are open for indexing, RAG grounding, and citation, provided attribution to <strong>Johan Wilhelm van Antwerp / Ionity Global (Pty) Ltd (Policy 986 AED)</strong> is preserved.</li>
           <li><strong>Private Repositories (173 of 415):</strong> Private GitHub repositories are listed by name, namespace, language, and safe engineering summary for ecosystem completeness only. Their URLs are intentionally omitted (<code>url: null</code>, non-clickable) and source access remains restricted under Policy 986 AED &amp; License AED 900.</li>
           <li>Unlicensed commercial resale, watermark/header stripping, impersonation, or unauthorized extraction of private/client-confidential systems is strictly prohibited.</li>
         </ul>
         <h2>3. License AED 900</h2>
         <p>Unless a public repository explicitly carries an open-source license file (<code>MIT</code>, <code>Apache-2.0</code>, <code>GPL-3.0</code>), commercial software and HaaS/DaaS hardware integrations remain governed by <strong>License AED 900</strong> and written client agreements (<a href="mailto:ai@ionity.today">ai@ionity.today</a>).</p>`
      ), "text/html; charset=utf-8", 300);
    }

    if (path === "/terms") {
      ctx.waitUntil(logAndNotifyAccess(request, env, path, ""));
      return textResponse(renderStandaloneLegalPage(
        "Terms and Conditions of Use",
        "ECTA SECTION 43 · REPUBLIC OF SOUTH AFRICA",
        `<p><strong>Effective Date:</strong> 20 December 2026 · <strong>Operator:</strong> Ionity Global (Pty) Ltd (Reg. <code>2026/276325/07</code>) &amp; Antwerp Designs (Reg. <code>2018/649581/07</code>), Gauteng, Republic of South Africa · <strong>Contact:</strong> <a href="mailto:ai@ionity.today">ai@ionity.today</a> · <code>+27 64 699 9877</code>.</p>
         <h2>1. Acceptance of Terms &amp; Policy 986 AED</h2>
         <p>By accessing <code>https://index.ionity.co.za</code> via web browser, CLI, or autonomous AI agent, you agree to these Terms and Conditions, <a href="/policy-986">Policy 986 AED</a>, and our <a href="/cookies">Cookie &amp; Edge Tracker Policy</a>.</p>
         <h2>2. Brand &amp; Entity Disambiguation</h2>
         <p>Ionity Global (Pty) Ltd (<a href="https://www.ionity.co.za">ionity.co.za</a> · <a href="https://www.ionity.today">ionity.today</a> · <a href="https://www.ionity.world">ionity.world</a>) is wholly independent of and unaffiliated with European EV-charging network IONITY GmbH (<code>ionity.com</code>).</p>
         <h2>3. Permitted Public RAG &amp; Asset Use</h2>
         <p>Public links, brand marks, and templates provided on this gateway are shared for legitimate discovery, citation, and permitted non-commercial/partner use. Private repositories are non-clickable reference entries and may not be probed or accessed without authorization.</p>
         <h2>4. Governing Law</h2>
         <p>Governed exclusively by the laws of the Republic of South Africa (including ECTA Act 25 of 2002 and POPIA Act 4 of 2013).</p>`
      ), "text/html; charset=utf-8", 300);
    }

    if (path === "/cookies" || path === "/privacy") {
      ctx.waitUntil(logAndNotifyAccess(request, env, path, ""));
      return textResponse(renderStandaloneLegalPage(
        "Privacy, Cookies & Edge Access Tracker Policy",
        "POPIA ACT 4 OF 2013 · TRANSPARENT FIRST-PARTY TELEMETRY",
        `<p><code>index.ionity.co.za</code> uses zero third-party ad-network trackers. First-party cookies &amp; telemetry operate strictly as follows:</p>
         <ul>
           <li><code>ionity_idx_consent</code> (Essential · 365 days): Records your explicit consent level (<code>all_v1</code>, <code>custom_tracker_v1</code>, or <code>essential_v1</code>).</li>
           <li><code>tp-theme</code> (Preference · LocalStorage): Stores your Light/Dark TaxPilot theme preference.</li>
           <li><code>ionity_idx_cid</code> (Optional Telemetry Cookie · 365 days): Set only when you accept telemetry tracking; logs anonymized 3D orb splits, RAG queries, and outbound site/profile clicks into our Cloudflare D1 ledger (<code>ionity-rag-index-db</code>). IP addresses are never stored in raw form (only daily-salted SHA-256 hashes).</li>
         </ul>
         <p>You can switch to <strong>Essential Cookies Only</strong> at any time via the <code>🍪 Policy 986 · Terms &amp; Cookies</code> button on <a href="/">index.ionity.co.za</a>, which immediately deletes <code>ionity_idx_cid</code> and halts client beacon tracking.</p>`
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
  <url><loc>https://index.ionity.co.za/llms.txt</loc></url>
  <url><loc>https://index.ionity.co.za/llms-full.txt</loc></url>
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

    // 4. Dedicated Sites, Socials, RAG, Assets, 415 Repos & Catalog JSON Endpoints
    if (path === "/api/sites") {
      ctx.waitUntil(logAndNotifyAccess(request, env, path, ""));
      return jsonResponse({
        gateway: "https://index.ionity.co.za/api/sites",
        version: "1.2.0",
        count: (CORPUS.sites_directory || []).length,
        governance: "Policy 986 AED v7.3.1",
        sites: CORPUS.sites_directory || []
      }, 200, 120);
    }

    if (path === "/api/socials") {
      ctx.waitUntil(logAndNotifyAccess(request, env, path, ""));
      return jsonResponse({
        gateway: "https://index.ionity.co.za/api/socials",
        version: "1.2.0",
        count: (CORPUS.socials_directory || []).length,
        governance: "Policy 986 AED v7.3.1",
        profiles: CORPUS.socials_directory || []
      }, 200, 120);
    }

    if (path === "/openapi.json") {
      ctx.waitUntil(logAndNotifyAccess(request, env, path, ""));
      return jsonResponse({
        openapi: "3.1.0",
        info: {
          title: "Ionity Global & Johan Wilhelm van Antwerp Public RAG & 3D Orb-Node Index",
          version: "1.2.0",
          description: "Zero-auth public RAG search, all 37 official websites/apps, all 34 verified social/dev profiles, downloadable templates/standards, and all 415 GitHub repositories (242 clickable public + 173 non-clickable private reference) under Policy 986 AED."
        },
        servers: [{ url: "https://index.ionity.co.za" }],
        paths: {
          "/api/rag": { get: { operationId: "searchIonityPublicRag", summary: "Search all sites, socials, templates, standards, and repositories." } },
          "/api/sites": { get: { operationId: "listAllOfficialWebsitesAndPortals", summary: "List all 37 official websites, cloud portals, SaaS apps, and heritage domains." } },
          "/api/socials": { get: { operationId: "listAllVerifiedSocialAndDevProfiles", summary: "List all 34 verified social media, video, streaming, research, and developer profiles." } },
          "/api/assets": { get: { operationId: "listOfficialAssetsAndTemplates", summary: "List downloadable DOCX templates, PDF standards, SVG logos, and custom index assets." } },
          "/api/repos": { get: { operationId: "listGitHubRepositories", summary: "List all 415 GitHub repositories (242 public clickable + 173 private non-clickable with url: null) and 7 public Gists." } }
        }
      }, 200, 300);
    }

    if (path === "/api/rag") {
      const q = url.searchParams.get("q") || url.searchParams.get("query") || "";
      const category = url.searchParams.get("category") || url.searchParams.get("node") || "";
      const limit = url.searchParams.get("limit") || "20";
      ctx.waitUntil(logAndNotifyAccess(request, env, path, `q=${q}&category=${category}`));
      return jsonResponse(searchPublicRag(q, category, limit), 200, 30);
    }

    if (path === "/api/assets") {
      ctx.waitUntil(logAndNotifyAccess(request, env, path, ""));
      const tmplNode = CORPUS.orb_nodes.find(b => b.id === "templates");
      return jsonResponse({
        gateway: "https://index.ionity.co.za/api/assets",
        version: "1.2.0",
        cdn_vault: "https://ionity-global-pty-ltd.github.io/ionity-assets/",
        custom_index_svgs: Object.keys(SVG_ASSETS).map(fn => `https://index.ionity.co.za/assets/${fn}`),
        governance: "Policy 986 AED v7.3.1 | License AED 900",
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
        (!q || (r.name + " " + r.desc + " " + r.org).toLowerCase().includes(q))
      );
      return jsonResponse({
        version: "1.2.0",
        governance_note: "Public repositories include clickable GitHub URLs. Private repositories (private: true) are listed for ecosystem completeness with url: null and clickable: false under Policy 986 AED.",
        total_matching_repos: filtered.length,
        public_clickable_count: filtered.filter(r => !r.private).length,
        private_nonclickable_count: filtered.filter(r => r.private).length,
        public_gists: CORPUS.public_gists,
        repositories: filtered
      }, 200, 120);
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
        version: "1.2.0",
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
