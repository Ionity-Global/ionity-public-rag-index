// =====================================================================================
// IONITY PUBLIC RAG & 3D ECOSYSTEM INDEX GATEWAY — CLOUDFLARE WORKER (index.ionity.co.za)
// Author      : Johan Wilhelm van Antwerp | Ionity Global (Pty) Ltd (Reg. 2026/276325/07)
// Governance  : Policy 986 AED v7.3.1 | License AED 900 | Public Non-NDA Corpus Only
// =====================================================================================

import CORPUS from "./public_corpus.json";
import { INDEX_HTML, LLMS_TXT, LLMS_FULL_TXT, AI_TXT, SCHEMA_JSONLD } from "./ui_bundle.js";

const CORS_HEADERS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, POST, OPTIONS",
  "access-control-allow-headers": "Content-Type, Authorization, X-Requested-With",
  "x-ionity-governance": "Policy-986-AED-v7.3.1; License-AED-900",
  "x-robots-tag": "all"
};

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
  if (ua.includes("node") || ua.includes("undici") || ua.includes("axios")) return "Node-Agent";
  if (ua.includes("mozilla/") || ua.includes("chrome/") || ua.includes("safari/")) return "Browser-3D-Explorer";
  return "External-Bot/Agent";
}

async function sha256Short(input) {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const arr = Array.from(new Uint8Array(digest)).slice(0, 8);
  return arr.map(b => b.toString(16).padStart(2, "0")).join("");
}

function searchPublicRag(query, biomeFilter = "", limit = 20) {
  const q = String(query || "").trim().toLowerCase();
  const tokens = q.split(/[\s,+]+/).filter(Boolean);
  const cap = Math.min(100, Math.max(1, Number(limit) || 20));

  const scored = [];
  for (const entry of CORPUS.rag_entries) {
    if (biomeFilter && entry.biome !== biomeFilter && !entry.folder.includes(biomeFilter)) continue;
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
      if (!entry.id.startsWith("repo:")) score += 6; // Prioritize curated canonical asset/biome nodes
      scored.push({ score, entry });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, cap).map(s => ({ score: s.score, ...s.entry }));

  const mdContext = top.map(r => (
    `### ${r.title} (${r.category})\n- URL: ${r.url}\n` +
    (r.bullets || []).map(b => `- ${b}`).join("\n")
  )).join("\n\n");

  return {
    gateway: "https://index.ionity.co.za",
    query,
    biome_filter: biomeFilter || null,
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

    console.log(JSON.stringify({
      message: "index_gateway_access",
      eventId,
      path,
      query: queryStr,
      agentFamily,
      colo,
      country,
      visitorHash
    }));

    let shouldFireWebhook = false;
    if (env.DB) {
      // Throttle webhook notifications to max 1 per visitorHash per 5 minutes for API/LLM pulls
      const isInterestingPull = (
        path === "/llms.txt" ||
        path === "/llms-full.txt" ||
        path === "/api/rag" ||
        path === "/api/assets" ||
        agentFamily !== "Browser-3D-Explorer"
      );
      if (isInterestingPull) {
        const recent = await env.DB.prepare(
          "SELECT event_id FROM access_events WHERE visitor_hash = ? AND notified = 1 AND created_ms > ? LIMIT 1"
        ).bind(visitorHash, nowMs - 5 * 60 * 1000).first().catch(() => null);
        if (!recent) shouldFireWebhook = true;
      }

      await env.DB.prepare(
        "INSERT INTO access_events (event_id, ts_iso, created_ms, path, query_str, agent_family, user_agent, colo, country, visitor_hash, notified) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
      ).bind(
        eventId,
        tsIso,
        nowMs,
        path.slice(0, 160),
        String(queryStr || "").slice(0, 240),
        agentFamily,
        ua.slice(0, 240),
        colo,
        country,
        visitorHash,
        shouldFireWebhook ? 1 : 0
      ).run();
    }

    if (shouldFireWebhook) {
      const summaryText = `🛰️ *INDEX.IONITY.CO.ZA RAG Pull*\n• *Agent:* \`${agentFamily}\`\n• *Endpoint:* \`${path}${queryStr ? "?" + queryStr : ""}\`\n• *Edge:* \`${colo} (${country})\` · *Time:* \`${tsIso}\``;
      const jobs = [];

      if (env.GCHAT_WEBHOOK_URL) {
        jobs.push(fetch(env.GCHAT_WEBHOOK_URL, {
          method: "POST",
          headers: { "content-type": "application/json; charset=utf-8" },
          body: JSON.stringify({ text: summaryText })
        }).catch(err => console.error(JSON.stringify({ message: "gchat_webhook_error", error: String(err) }))));
      }

      if (env.FIREBASE_WEBHOOK_URL) {
        jobs.push(fetch(env.FIREBASE_WEBHOOK_URL, {
          method: "POST",
          headers: { "content-type": "application/json; charset=utf-8" },
          body: JSON.stringify({
            eventId,
            tsIso,
            gateway: "index.ionity.co.za",
            path,
            query: queryStr,
            agentFamily,
            colo,
            country,
            visitorHash
          })
        }).catch(err => console.error(JSON.stringify({ message: "firebase_webhook_error", error: String(err) }))));
      }

      if (env.CUSTOM_WEBHOOK_URL) {
        jobs.push(fetch(env.CUSTOM_WEBHOOK_URL, {
          method: "POST",
          headers: { "content-type": "application/json; charset=utf-8" },
          body: JSON.stringify({ eventId, tsIso, summaryText, path, query: queryStr, agentFamily, colo, country })
        }).catch(err => console.error(JSON.stringify({ message: "custom_webhook_error", error: String(err) }))));
      }

      if (jobs.length) await Promise.allSettled(jobs);
    }
  } catch (err) {
    console.error(JSON.stringify({ message: "telemetry_pipeline_error", error: err instanceof Error ? err.message : String(err) }));
  }
}

function jsonResponse(payload, status = 200, cacheSec = 60) {
  return new Response(JSON.stringify(payload, null, 2), {
    status,
    headers: {
      ...CORS_HEADERS,
      "content-type": "application/json; charset=utf-8",
      "cache-control": cacheSec > 0 ? `public, max-age=${cacheSec}` : "no-store"
    }
  });
}

function textResponse(body, contentType = "text/plain; charset=utf-8", cacheSec = 300) {
  return new Response(body, {
    status: 200,
    headers: {
      ...CORS_HEADERS,
      "content-type": contentType,
      "cache-control": `public, max-age=${cacheSec}`
    }
  });
}

export default {
  async fetch(request, env, ctx) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);
    const path = url.pathname === "/" ? "/" : url.pathname.replace(/\/+$/, "");

    // 1. Machine-Readable AI / LLM Standard Discovery Routes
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
      return textResponse(
        "User-agent: *\nAllow: /\nSitemap: https://index.ionity.co.za/sitemap.xml\n# AI & RAG Index: https://index.ionity.co.za/llms.txt\n"
      );
    }
    if (path === "/sitemap.xml") {
      const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://index.ionity.co.za/</loc></url>
  <url><loc>https://index.ionity.co.za/llms.txt</loc></url>
  <url><loc>https://index.ionity.co.za/llms-full.txt</loc></url>
  <url><loc>https://index.ionity.co.za/ai.txt</loc></url>
  <url><loc>https://index.ionity.co.za/api/catalog</loc></url>
  <url><loc>https://index.ionity.co.za/api/assets</loc></url>
  <url><loc>https://index.ionity.co.za/api/repos</loc></url>
</urlset>`;
      return textResponse(xml, "application/xml; charset=utf-8", 600);
    }
    if (path === "/schema.jsonld") {
      ctx.waitUntil(logAndNotifyAccess(request, env, path, ""));
      return textResponse(SCHEMA_JSONLD, "application/ld+json; charset=utf-8", 300);
    }

    // 2. OpenAPI 3.1 Specification for Autonomous AI Agents & Actions
    if (path === "/openapi.json") {
      ctx.waitUntil(logAndNotifyAccess(request, env, path, ""));
      return jsonResponse({
        openapi: "3.1.0",
        info: {
          title: "Ionity Global & Johan Wilhelm van Antwerp Public RAG Gateway",
          version: "1.0.0",
          description: "Zero-auth public RAG search, official templates/assets manifest, and 242+ public GitHub repository index under Policy 986 AED."
        },
        servers: [{ url: "https://index.ionity.co.za" }],
        paths: {
          "/api/rag": {
            get: {
              operationId: "searchIonityPublicRag",
              summary: "Search all public Ionity & Johan Wilhelm van Antwerp assets, templates, standards, links, and public GitHub repos.",
              parameters: [
                { name: "q", in: "query", required: false, schema: { type: "string" } },
                { name: "biome", in: "query", required: false, schema: { type: "string" } },
                { name: "limit", in: "query", required: false, schema: { type: "integer", default: 20 } }
              ]
            }
          },
          "/api/assets": { get: { operationId: "listOfficialAssetsAndTemplates", summary: "List downloadable DOCX templates, PDF standards, SVG logos, and CSS tokens." } },
          "/api/repos": { get: { operationId: "listPublicGitHubRepos", summary: "Filter all 242+ public GitHub repositories and 7 public Gists." } },
          "/llms-full.txt": { get: { operationId: "getFullMarkdownRagCorpus", summary: "Retrieve the complete public RAG corpus as Markdown." } }
        }
      }, 200, 300);
    }

    // 3. Public RAG Query API (/api/rag)
    if (path === "/api/rag") {
      const q = url.searchParams.get("q") || url.searchParams.get("query") || "";
      const biome = url.searchParams.get("biome") || url.searchParams.get("category") || "";
      const limit = url.searchParams.get("limit") || "20";
      ctx.waitUntil(logAndNotifyAccess(request, env, path, `q=${q}&biome=${biome}`));
      return jsonResponse(searchPublicRag(q, biome, limit), 200, 30);
    }

    // 4. Official Assets, Templates & Standards Endpoint (/api/assets)
    if (path === "/api/assets") {
      ctx.waitUntil(logAndNotifyAccess(request, env, path, ""));
      const assetsBiome = CORPUS.biomes.find(b => b.id === "assets");
      return jsonResponse({
        gateway: "https://index.ionity.co.za/api/assets",
        cdn_vault: "https://ionity-global-pty-ltd.github.io/ionity-assets/",
        governance: "Policy 986 AED v7.3.1 | License AED 900",
        sections: assetsBiome ? assetsBiome.items : []
      }, 200, 120);
    }

    // 5. Public GitHub Repositories & Gists Endpoint (/api/repos)
    if (path === "/api/repos") {
      const org = (url.searchParams.get("org") || "").toLowerCase();
      const lang = (url.searchParams.get("lang") || "").toLowerCase();
      const q = (url.searchParams.get("q") || "").toLowerCase();
      ctx.waitUntil(logAndNotifyAccess(request, env, path, url.search.slice(1)));
      const filtered = CORPUS.public_repos.filter(r =>
        (!org || r.org.toLowerCase() === org) &&
        (!lang || r.lang.toLowerCase() === lang) &&
        (!q || (r.name + " " + r.desc + " " + r.org).toLowerCase().includes(q))
      );
      return jsonResponse({
        total_matching_public_repos: filtered.length,
        public_gists: CORPUS.public_gists,
        repositories: filtered
      }, 200, 120);
    }

    // 6. Full Structured Catalog (/api/catalog)
    if (path === "/api/catalog") {
      ctx.waitUntil(logAndNotifyAccess(request, env, path, ""));
      return jsonResponse(CORPUS, 200, 120);
    }

    // 7. Interactive 3D Node Ping & Live Edge Telemetry Pulse
    if (path === "/api/telemetry/ping") {
      const node = url.searchParams.get("node") || "3d-view";
      ctx.waitUntil(logAndNotifyAccess(request, env, path, `node=${node}`));
      return jsonResponse({ ok: true }, 200, 0);
    }

    if (path === "/api/telemetry/pulse") {
      let totalEvents = 0;
      let byAgent = [];
      let recent = [];
      if (env.DB) {
        const [cntRow, agentRows, recentRows] = await Promise.all([
          env.DB.prepare("SELECT COUNT(*) AS cnt FROM access_events").first().catch(() => ({ cnt: 0 })),
          env.DB.prepare("SELECT agent_family, COUNT(*) AS cnt FROM access_events GROUP BY agent_family ORDER BY cnt DESC LIMIT 10").all().catch(() => ({ results: [] })),
          env.DB.prepare("SELECT ts_iso, path, query_str, agent_family, colo, country FROM access_events ORDER BY created_ms DESC LIMIT 15").all().catch(() => ({ results: [] }))
        ]);
        totalEvents = Number(cntRow?.cnt || 0);
        byAgent = agentRows?.results || [];
        recent = recentRows?.results || [];
      }
      return jsonResponse({
        gateway: "https://index.ionity.co.za",
        status: "ONLINE",
        total_events: totalEvents,
        webhooks: {
          google_chat: Boolean(env.GCHAT_WEBHOOK_URL),
          firebase: Boolean(env.FIREBASE_WEBHOOK_URL),
          custom: Boolean(env.CUSTOM_WEBHOOK_URL)
        },
        by_agent: byAgent,
        recent
      }, 200, 0);
    }

    // 8. Default Route: Interactive Three.js 3D Cyber-Topographic Landscape Explorer
    if (path === "/" || path === "/index.html") {
      ctx.waitUntil(logAndNotifyAccess(request, env, "/", ""));
      const hydratedHtml = INDEX_HTML.replace(
        "window.__EMBEDDED_PUBLIC_CORPUS__ || null",
        JSON.stringify(CORPUS).replace(/<\/script>/gi, "<\\/script>")
      );
      return new Response(hydratedHtml, {
        status: 200,
        headers: {
          ...CORS_HEADERS,
          "content-type": "text/html; charset=utf-8",
          "cache-control": "public, max-age=60"
        }
      });
    }

    return jsonResponse({
      error: "Not Found",
      hint: "Visit https://index.ionity.co.za/ for 3D Landscape, /llms.txt for AI RAG index, or /api/rag?q=templates"
    }, 404, 0);
  }
};
