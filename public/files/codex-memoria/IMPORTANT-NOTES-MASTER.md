# Master Field Notes · Key Engineering Aspects Across GraphRAG, LSI & Sovereign Memory

> **Ionity Global · Executive Quick-Reference Sheet**  
> Distilled engineering invariants, failure modes, mathematical formulas, and security boundaries across all four pillars.

---

## 1. Core Mathematical Cheat Sheet

| Pillar | Governing Equation | Engineering Purpose |
| :--- | :--- | :--- |
| **Graph Centrality** | $PR(u) = \frac{1-d}{|V|} + d \sum_{v \in \mathcal{N}_{\text{in}}(u)} \frac{PR(v)}{\deg^+(v)}$ | Prioritizes structurally authoritative nodes during multi-hop GraphRAG context pruning |
| **LSI Truncated SVD** | $M_{d \times t} \approx U_k \Sigma_k V_k^T, \quad \mathbf{q}_k = \mathbf{q} V_k$ | Projects sparse lexical counts into orthogonal rank-$k$ latent concepts offline on CPU |
| **Parametric Fast-Weights** | $W_{f,t} = (1-\alpha_t) W_{f,t-1} - \eta_t \nabla_{W_f} \mathcal{L}_t$ | Compresses token streams into auxiliary neural tensors at test time (opaque, lossy) |
| **`.ionity.ai` Chain** | $h_n = \text{SHA256}(h_{n-1} \parallel \text{CanonicalJSON}(e_n))$ | Guarantees tamper-evident append-only episodic provenance per workspace folder |
| **Ionity Hybrid Score** | $S = 0.62\,\text{sim}_{\text{vec}} + 0.38\,\text{cov}_{\text{kw}} + \beta_{\text{path/tag}} + \beta_{\text{mem}}$ | Blends semantic concept similarity, exact lexical hits, and learned feedback boosts |

---

## 2. Ten Non-Negotiable Architecture Rules

1. **Zero Blind Graph Queries:** Always feed `SHOW SCHEMA INFO` to any Text-to-Cypher agent and enforce read-only execution guards.
2. **Route GraphRAG by Intent:** Use *Text-to-Cypher* for counts/aggregations, *Vector Seed + 1..2-Hop Expansion* for local entity questions, and *Community Summaries* for dataset-wide themes.
3. **Use LSI Where Sovereignty & Interpretability Matter:** Dense neural embeddings win on open-vocabulary benchmarks, whereas SVD/LSI wins on zero-dependency CPU determinism, mathematical explainability ($V_k^T$ term loadings), and offline Edge fallback.
4. **Never Confuse "LSI Keywords" Marketing Myths with Real SVD:** LSI is matrix linear algebra over a bounded corpus, not an internet-wide search engine ranking trick.
5. **Keep the LLM Stateless:** Store durable truth outside model weights so you can switch models (local Ollama $\leftrightarrow$ frontier cloud) without cognitive amnesia.
6. **Never Put Secrets in `.ionity.ai`:** `.ionity.ai` is plaintext HTML5+JSON designed for human browser inspection and portable folder history; secrets belong exclusively inside the isolated `AES-256-GCM` compartment of `fusion.vault`.
7. **Verify Hash Chains Before Every Append:** Always recompute `prev_hash -> hash` from `genesis` (`seq = 0`) to `head` before writing; halt and surface a security alert on mismatch.
8. **Skip `.ionity.ai` in the File Vectorizer:** Inject recent `.ionity.ai` state directly as citation `[N]` rather than polluting chunk embeddings with repetitive operational logs.
9. **Redact Before Learning:** Strip API keys, bearer tokens, and email addresses *before* writing feedback examples to `ml/dataset.jsonl`.
10. **Export `.ionityvault` Without Credentials:** Portable encrypted bundles carry cognition (memories, vectors, chats, skills, ML weights, Ionity Index snapshot) while leaving machine-bound secrets behind.
