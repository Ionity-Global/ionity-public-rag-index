# Module 01 · In-Memory Property Graphs & Atomic GraphRAG

> **Ionity Global · AEDi Engineering Series**  
> **Classification:** Clean-Room Architectural Specification · IP-Sanitized · Open Standards (`openCypher` · `Bolt :7687`)  
> **Ecosystem Alignment:** [www.ionity.co.za](https://www.ionity.co.za) · [index.ionity.co.za](https://index.ionity.co.za)

![Plate I — Da Vinci x Ionity Property Graph & GraphRAG Blueprint](../assets/images/plate-01-graphrag.jpg)

---

## 1. Architectural Premise: Why Vector Similarity Alone Fails Complex Reasoning

Conventional vector-only Retrieval-Augmented Generation (RAG) embeds text chunks into $\mathbb{R}^d$ and retrieves top-$k$ passages by cosine proximity. While effective for single-passage factual lookup, flat vector retrieval breaks down across three structural classes of enterprise queries:

1. **Multi-Hop Relational Chains:** *"Which edge gateways stream telemetry to orchestrators backed by AES-256-GCM vaults?"* — The answer spans multiple records connected by explicit relationships rather than lexical overlap.
2. **Exact Structural Aggregations:** *"How many active sensors of each class are wired into Gauteng corridor nodes?"* — Top-$k$ chunk truncation systematically undercounts corpus-wide totals.
3. **Global Thematic Synthesis:** *"What are the dominant failure topologies across the entire industrial fleet?"* — No single text chunk summarizes emergent community structure.

**GraphRAG** resolves these blind spots by pairing vector/lexical entity entry points with **in-memory labeled property graph traversal**. Instead of treating knowledge as isolated paragraphs, the system models entities as **Nodes** and causal, structural, or temporal dependencies as **Directed Typed Edges**.

![Plate I-A — In-Memory Property Graph & PageRank Centrality](../assets/graphs/fig-01-ionity-property-graph-pagerank.svg)

---

## 2. Formal Property Graph Model

An Ionity knowledge graph is formally defined as a directed, labeled, attributed multigraph:

$$G = (V, E, \mathcal{L}, \mathcal{T}, \mathcal{P})$$

where:
- $V$ is the finite set of **vertices (nodes)** representing domain entities (e.g., `Orchestrator`, `ComputeNode`, `CryptoStore`, `Telemetry`).
- $E \subseteq V \times V \times \mathcal{T}$ is the set of **directed relationships (edges)**.
- $\mathcal{L}: V \to 2^{\Sigma^*}$ assigns one or more semantic **labels** to each vertex.
- $\mathcal{T}: E \to \Sigma^*$ assigns a relationship **type** (e.g., `:FEEDS_MEMORY`, `:STREAMS_STATE`, `:APPENDS_SHA256`).
- $\mathcal{P}: (V \cup E) \to (\Sigma^* \rightharpoonup \text{Value})$ attaches key-value **properties** (including dense float embeddings $\mathbf{v} \in \mathbb{R}^d$, timestamps, and SHA-256 provenance digests) to both nodes and edges.

### Index-Free Adjacency Complexity
Unlike relational `JOIN` execution—which scans B-trees of cardinality $O(|R_1| \log |R_2|)$ per hop—an in-memory property graph stores direct RAM pointers on each vertex. Traversing $k$ hops from a seed entity with average degree $\bar{d}$ executes in:

$$T_{\text{traverse}}(k) = O(\bar{d}^k) \quad \text{(independent of total graph size } |V|\text{)}$$

---

## 3. Clean-Room Getting Started: Containerized Graph Engine & MCP Wiring

### Step 1 · Launch an OpenCypher-Compatible In-Memory Graph Engine
Any Bolt-compatible (`:7687`) in-memory graph runtime with graph-algorithm procedures and schema introspection enabled can be started in one container command:

```powershell
# Start an isolated Bolt (:7687) + Monitoring (:7444) in-memory graph engine
docker run -d `
  --name ionity-graph-core `
  -p 7687:7687 -p 7444:7444 `
  --restart unless-stopped `
  ionity-graph-runtime:latest --schema-info-enabled=true
```

> **Port Isolation Rule:** Before binding `7687`, `7444`, or `3000` (visual studio) / `8000` (MCP bridge), verify port availability so existing local services are never disrupted. Assign unique container names and free host ports when running parallel environments.

### Step 2 · Verify Readiness & Seed First Topological Pattern
Wait until the Bolt console responds to a heartbeat `RETURN 1;`, then create and query a first sovereign node-edge pattern:

```cypher
CREATE (a:Agent {id: 'AEDi-Core', role: 'Native-AI Orchestrator', corridor: 'ZA-GP'})
      -[:STORES_STATE_IN {cipher: 'AES-256-GCM', kdf: 'Argon2id'}]->
       (v:Vault {id: 'fusion.vault', hybrid_blend: '62v/38k'});

MATCH (a:Agent)-[r:STORES_STATE_IN]->(v:Vault)
RETURN a.id AS orchestrator, r.cipher AS encryption, v.id AS durable_store;
```

**Expected Tabular Output:**
```text
+---------------+---------------+----------------+
| orchestrator  | encryption    | durable_store  |
+---------------+---------------+----------------+
| "AEDi-Core"   | "AES-256-GCM" | "fusion.vault" |
+---------------+---------------+----------------+
```

### Step 3 · Execute Graph Centrality (PageRank)
Graph algorithms elevate GraphRAG from naive neighbor dumping to **importance-ranked context selection**. PageRank iteratively solves:

$$PR(u) = \frac{1 - d}{|V|} + d \sum_{v \in \mathcal{N}_{\text{in}}(u)} \frac{PR(v)}{\deg^{+}(v)}$$

with damping factor $d = 0.85$:

```cypher
CALL pagerank.get()
YIELD node, rank
RETURN node.id AS entity, labels(node) AS kind, round(rank, 5) AS centrality
ORDER BY centrality DESC
LIMIT 5;
```

### Step 4 · Wire into Coding Agents via Model Context Protocol (MCP)
Expose the Bolt endpoint (`bolt://host.docker.internal:7687`) through a read-guarded MCP server on HTTP `/mcp/`. Ensure `--schema-info-enabled=true` is active so agents can call `SHOW SCHEMA INFO;` prior to generating `openCypher` queries—eliminating hallucinated edge types.

---

## 4. Atomic Tri-Modal GraphRAG Pipelines

**Atomic GraphRAG** executes vector seeding, multi-hop neighborhood expansion, centrality re-ranking, and context projection inside a **single declarative graph query**. Rather than forcing one retrieval pattern onto every prompt, the **AEDi Router** dispatches questions into three specialized pipelines:

![Plate I-B — Atomic Tri-Modal GraphRAG Execution Architecture](../assets/graphs/fig-02-ionity-atomic-graphrag-router.svg)

| Query Class | Where the Ground Truth Lives | Execution Pipeline | Canonical Cypher / Algorithmic Pattern |
| :--- | :--- | :--- | :--- |
| **1. Analytical** | Quantitative values, counts, paths, or aggregations across the graph | **Schema-Guided Text-to-Cypher** | Introspect `SHOW SCHEMA INFO;` $\to$ synthesize read-only `MATCH ... RETURN count(*)` |
| **2. Local** | Direct $1..2$-hop neighborhood around specific named or embedded entities | **Vector Pivot + $k$-Hop Expansion** | Vector/text seed $\to$ `MATCH p=(seed)-[r*1..2]-(nbr)` ranked by edge weight & PageRank |
| **3. Global** | Macro-level themes, risks, or architecture across the entire dataset | **Community Summarization** | Leiden / Louvain clustering + pre-computed community digests ranked by relevance |

### Reference Atomic Local GraphRAG Query
```cypher
// 1. Seed top entities via HNSW vector index
CALL vector_search.search('entity_vec_idx', 3, $query_embedding)
YIELD node AS seed, similarity
// 2. Expand 1..2 hops across typed relationships
MATCH (seed)-[rel*1..2]-(neighbor)
// 3. Score by vector similarity + structural degree prominence
WITH seed, similarity, neighbor, rel,
     (similarity * 0.70 + size((neighbor)--()) * 0.03) AS context_score
ORDER BY context_score DESC
LIMIT 15
// 4. Assemble grounded triples inside the engine
RETURN seed.id AS anchor,
       [r IN rel | type(r)] AS path_relations,
       neighbor.id AS related_entity,
       neighbor.summary AS evidence,
       round(context_score, 4) AS score;
```

---

## 5. Important Notes & Key Engineering Aspects

> [!IMPORTANT]
> ### Critical Field Notes for Production GraphRAG
>
> 1. **Schema Introspection Before Generation:** Never allow an LLM to write `openCypher` blind. Always inject `SHOW SCHEMA INFO` (node labels, edge types, property types, directional constraints) into the system prompt; this single step cuts query syntax and edge-direction errors by >80%.
> 2. **Bound Supernode Fan-Out ($k \le 2$ with Degree Filtering):** In real enterprise graphs, hub nodes (e.g., `"South Africa"` or `"AEDi-Core"`) may have $10^4+$ incident edges. Unbounded `MATCH (n)-[*1..3]-(m)` causes combinatorial context explosion. Cap hops to `1..2`, filter by informative relationship types, and re-rank by PageRank or Personalized PageRank (PPR) before truncation.
> 3. **Atomic Single-Query Retrieval Over Chatty Micro-Queries:** Issuing 15 sequential Python round-trips to walk neighbors adds network serialization latency. Compose vector lookup + traversal + top-$k$ projection inside one Cypher statement.
> 4. **Read-Only Enforcement for Text-to-Cypher:** Any LLM-generated Cypher query MUST run under a read-only database role or AST sanitizer blocking `CREATE`, `MERGE`, `DELETE`, `DETACH`, `DROP`, and `SET` clauses.
> 5. **Hybrid Entry Points (Vector + Lexical):** Pure vector seeding can miss exact part numbers, statutory codes (`Policy 986 AED`), or SKU identifiers. Pair HNSW vector search with BM25/keyword property lookup to anchor the graph pivot accurately.
> 6. **Temporal & Provenance Properties on Edges:** Store `valid_from`, `valid_until`, and `sha256_ref` directly on edges so GraphRAG never conflates historical states with active operational truth.
