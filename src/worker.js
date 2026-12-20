// =====================================================================================
// IONITY PUBLIC RAG, UNIFORM RELATIONS & 3D ECOSYSTEM INDEX v1.4.0 — CLOUDFLARE WORKER
// Domain      : https://index.ionity.co.za (Official Logos · TaxPilot Theme · Light/Dark)
// Author      : Johan Wilhelm van Antwerp | Ionity Global (Pty) Ltd (Reg. 2026/276325/07)
// Governance  : Policy 986 AED v7.3.1 | License AED 900 / AED 990 | RULES 991 | POPIA
// =====================================================================================

import CORPUS from "./public_corpus.json";
import { INDEX_HTML, LLMS_TXT, LLMS_FULL_TXT, AI_TXT, SCHEMA_JSONLD, SVG_ASSETS } from "./ui_bundle.js";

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
  <link rel="icon" type="image/svg+xml" href="/assets/official/ionity-favicon.svg">
  <link href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&family=Roboto+Mono:wght@400;500&display=swap" rel="stylesheet">
  <style>
    :root { --purple:#5746e3; --teal:#00b39c; --bg:#ffffff; --surf:#f8f9fb; --border:#e4e7ee; --txt:#141824; --muted:#596175; }
    body { margin:0; font:15px/1.65 'Roboto',sans-serif; background:var(--bg); color:var(--txt); }
    header { border-bottom:1px solid var(--border); padding:14px 24px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; }
    .brand { display:inline-flex; align-items:center; gap:10px; font-weight:800; color:var(--txt); text-decoration:none; }
    .brand img { height:30px; width:auto; border-radius:6px; }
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
    <a class="brand" href="/">
      <img src="/assets/official/ionity-favicon.svg" alt="Ionity">
      <img src="https://ionity-global-pty-ltd.github.io/ionity-assets/business-pack/01-logos/ionity-logo-dark.png" onerror="this.style.display='none'" alt="Ionity Global">
    </a>
    <nav style="display:flex;gap:14px;font-size:13.5px;">
      <a href="/">← Back to 3D Orb Gateway</a>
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
    version: "1.4.0",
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
        path === "/llms.txt" || path === "/llms-full.txt" || path.startsWith("/api/") || agentFamily !== "Browser-Visitor"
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
        version: "1.4.0",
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
        version: "1.4.0",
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
        version: "1.4.0",
        total_images: items.length,
        collections: [...new Set((CORPUS.gallery_directory || []).map(x => x.collection))],
        images: items
      }, 200, 120);
    }

    if (path === "/api/markets") {
      ctx.waitUntil(logAndNotifyAccess(request, env, path, ""));
      return jsonResponse({
        gateway: "https://index.ionity.co.za/api/markets",
        version: "1.4.0",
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
        version: "1.4.0",
        count: (CORPUS.licenses_directory || []).length,
        primary_governance: "Policy 986 AED v7.3.1 (AEDPOL986M0149)",
        licenses: CORPUS.licenses_directory || []
      }, 200, 120);
    }

    if (path === "/api/relations") {
      ctx.waitUntil(logAndNotifyAccess(request, env, path, ""));
      return jsonResponse({
        gateway: "https://index.ionity.co.za/api/relations",
        version: "1.4.0",
        count: (CORPUS.uniform_relations || []).length,
        orb_cross_relations: CORPUS.orb_nodes.map(n => ({ id: n.id, name: n.name, folder: n.folder, related_orbs: n.related_orbs })),
        flagship_relations: CORPUS.uniform_relations || []
      }, 200, 120);
    }

    if (path === "/api/sites") {
      ctx.waitUntil(logAndNotifyAccess(request, env, path, ""));
      return jsonResponse({
        gateway: "https://index.ionity.co.za/api/sites",
        version: "1.4.0",
        count: (CORPUS.sites_directory || []).length,
        sites: CORPUS.sites_directory || []
      }, 200, 120);
    }

    if (path === "/api/socials") {
      ctx.waitUntil(logAndNotifyAccess(request, env, path, ""));
      return jsonResponse({
        gateway: "https://index.ionity.co.za/api/socials",
        version: "1.4.0",
        count: (CORPUS.socials_directory || []).length,
        profiles: CORPUS.socials_directory || []
      }, 200, 120);
    }

    if (path === "/api/assets") {
      ctx.waitUntil(logAndNotifyAccess(request, env, path, ""));
      const tmplNode = CORPUS.orb_nodes.find(b => b.id === "templates");
      return jsonResponse({
        gateway: "https://index.ionity.co.za/api/assets",
        version: "1.4.0",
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
        version: "1.4.0",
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
          version: "1.4.0",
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
        version: "1.4.0",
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
