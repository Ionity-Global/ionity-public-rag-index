# Module 04 · Ionity Native Sovereign Memory Architecture (`.ionity.ai` + `fusion.vault` + AEDi Online Learning)

> **Ionity Global · AEDi Canonical Specification ("Our Own Type")**  
> **Classification:** Ionity Sovereign Reference Architecture · Policy 986 AED Aligned  
> **Ecosystem Alignment:** [www.ionity.co.za](https://www.ionity.co.za) · [index.ionity.co.za](https://index.ionity.co.za)

![Plate IV — Ionity Hybrid Sovereign Memory Triptych](../assets/images/plate-04-ionity-fusion.jpg)

---

## 1. Architectural Overview: Two Complementary Memory Organs + Online Adaptation

Ionity Fusion engineers **sovereign agent memory** around a clean separation of duties—answering two distinct epistemic questions while keeping the LLM itself 100% stateless:

- **`.ionity.ai` (Per-Folder Episodic & Audit Memory):** Answers *"What happened in this workspace folder, when, and by which actor/device?"* — Portable, human-readable HTML5 + embedded canonical JSON state chained by SHA-256 hashes.
- **`fusion.vault` (Encrypted Semantic & Durable Memory):** Answers *"What does AEDi durably know, index, and prefer?"* — Argon2id + AES-256-GCM encrypted vault holding curated memories, chunk embeddings, chat history, activity logs, ML preference weights, and isolated secrets.
- **Online Retrieval Learning (`ml/` + `AEDi learning profile`):** Turns explicit `Helpful` / `Not helpful` ratings into immediate retrieval weight updates—achieving real on-device adaptation without LLM weight fine-tuning.

![Plate IV-A — Ionity 7-Step Turn Context & Online Learning Loop](../assets/graphs/fig-06-ionity-fusion-turn-lifecycle.svg)

---

## 2. Pillar A: `.ionity.ai` — Episodic Folder Memory

Every opened workspace root receives a `.ionity.ai` file; when per-folder notes are enabled during indexing, each indexed subfolder receives its own local `.ionity.ai`.

### File Dual-Nature (HTML5 + Embedded JSON State)
`.ionity.ai` is valid, standalone **HTML5** saved with the `.ionity.ai` extension. It opens directly in any web browser or inside Fusion as a styled ledger page, while carrying a deterministic `<script id="ionity-state" type="application/json">` payload for zero-loss machine parsing.

### Canonical Entry Schema
Every entry $e_n$ ($n \ge 0$) records:
- **Core Ledger Fields:** `seq` (sequence integer), `timestamp` (ISO-8601 UTC/offset), `kind`, `title`, `summary`, `details`, `files` (relative paths), `tags`.
- **Actor Metadata:** `client_id`, `device_id`, `hostname`, `os_user`, `locale`, `timezone`.
- **Optional Coarse Location:** Included **strictly and only** when explicit geolocation consent is enabled by the user.
- **Cryptographic Chain:** `prev_hash` and `hash`, computed over canonical sorted-key UTF-8 JSON:

$$h_0 = \text{SHA256}(\texttt{"GENESIS"} \parallel \text{CanonicalJSON}(e_0)), \qquad h_n = \text{SHA256}(h_{n-1} \parallel \text{CanonicalJSON}(e_n))$$

### Supported Entry Kinds (16 Canonical Types)
`genesis` · `workspace` · `index` · `files` · `note` · `memory` · `skill` · `chat` · `aedi` · `agent` · `mcp` · `security` · `learning` · `export` · `import` · `metadata`

### Operational Invariants
1. **Append-Only:** Entries are never deleted or mutated in place; historical audit trails remain intact.
2. **Tamper-Evident Pre-Flight Verification:** Before appending entry $e_{n+1}$, Fusion recomputes $h_0 \dots h_n$ across the entire chain and **refuses to append** if any link is broken.
3. **Foreign-File Safe Adoption:** If a pre-existing `.ionity.ai` lacks valid Fusion state structure, it is non-destructively backed up to `.ionity.ai.bak-<timestamp>`, and its SHA-256 digest/summary is recorded inside an adopted genesis sequence before starting a clean chain.
4. **RAG Participation & Index Exclusion:**
   - On every chat/agent turn, the active root `.ionity.ai` is read directly; recent entries and the *"what is alive in this folder"* synthesis are injected into Working Memory as citation **`[N]`**.
   - The chunk/vector indexer **intentionally skips `.ionity.ai` files** rather than vectorizing raw append logs; regular workspace files feed the vector index.
   - Because `.ionity.ai` sits unencrypted in the workspace for portability and git/browser inspection, **secrets, credentials, and restricted client PII are never written to `.ionity.ai`**.

---

## 3. Pillar B: `fusion.vault` — Encrypted Semantic & Durable Memory

Stored inside the local application data directory, `fusion.vault` protects sensitive long-term cognition at rest using authenticated encryption:

- **Key Derivation:** `Argon2id` over user passphrase + cryptographic random salt (`key_len = 32` bytes).
- **Authenticated Cipher:** `AES-256-GCM` with per-write CSPRNG 96-bit nonce and 128-bit authentication tag.

### Internal Vault Compartments
1. **Durable Memory Entries:** Salient facts, user preferences, architectural decisions, tags, cross-memory graph links (`related_ids`), linked file paths, and dense/latent embeddings.
2. **Indexed Chunks + Vectors:** Chunked workspace documents paired with local-vector (LSI/SVD or ONNX) and/or Ollama neural embeddings.
3. **Chat Sessions:** Full multi-turn transcripts with inline evidence citations (`[Vault]`, `[N]`, `[I]`).
4. **Activity Log:** Fine-grained operational telemetry with actor metadata.
5. **ML State:** Feedback statistics and learned retrieval parameter weights.
6. **Isolated Secrets Compartment:** Skills, connector credentials, and provider API keys—strictly segregated from `.ionity.ai` and portable `.ionityvault` exports.

### Hybrid Retrieval Equation (62% / 38% Default Blend)
Candidate chunks and vault memories are scored jointly via:

$$\text{score}(q, item) = w_{\text{vec}} \cdot \text{sim}_{\text{vec}}(q, item) + w_{\text{kw}} \cdot \text{cov}_{\text{kw}}(q, item) + \beta_{\text{path/tag}}(item) + \beta_{\text{memory}}(item)$$

- **Default Baseline:** $w_{\text{vec}} = 0.62$, $w_{\text{kw}} = 0.38$, plus path/tag preference boosts $\beta_{\text{path/tag}}$ and a priority boost $\beta_{\text{memory}} > 0$ elevating curated durable memories when semantically relevant.

---

## 4. Pillar C: 7-Step Turn Context Assembly & Online Preference Learning

### How Every Turn Builds Working Memory
1. **Workspace & Vault RAG:** Retrieves top-scoring indexed file chunks and durable vault memories via the hybrid formula.
2. **Episodic Folder Injection `[N]`:** Reads root `.ionity.ai` and injects latest activity + *"what is alive here"* summary as `[N]`.
3. **Official Ecosystem Grounding `[I]`:** Injects verified Ionity Index facts (with mandatory attribution) as `[I]`.
4. **Stateless Cited Inference:** The LLM receives `[Vault]`, `[N]`, and `[I]` as grounded evidence and responds with explicit citations.
5. **Encrypted Session Persistence:** Stores the turn reply and citation map inside `fusion.vault`.
6. **Episodic Ledger Append:** Appends a `chat`, `aedi`, or `agent` entry to `.ionity.ai` with updated SHA-256 chain link.
7. **Optional Online Learning Update:** Processes `Helpful` / `Not helpful` ratings in real time.

### Real-Time On-Device Learning Mechanics
When a response is rated **Helpful** or **Not helpful**:
- **Sanitization Gate:** Strips and redacts API keys (`sk-...`, `gho_...`, Bearer tokens) and email addresses from the prompt/answer pair.
- **Live Retrieval Weight Shift:**
  - `Helpful` $\to$ increments preference boosts $\beta_{\text{path/tag}}$ on cited files, folders, and tags.
  - `Not helpful` $\to$ decrements/demotes cited sources and optionally records user correction notes.
  - Adjusts the $w_{\text{vec}}$ vs. $w_{\text{kw}}$ balance and $\beta_{\text{memory}}$ within bounded stability rails (e.g., $w_{\text{vec}} \in [0.40, 0.80]$, $w_{\text{vec}} + w_{\text{kw}} = 1$).
- **Searchable Learning Profile:** Creates or updates a dedicated vault memory titled **`"AEDi learning profile"`**, re-embeds it, and makes learned preferences retrievable during normal semantic search.
- **Persistent ML Artifacts (`<app_data>/ml/`):**
  - `dataset.jsonl` — Redacted feedback tuples `(prompt, answer, rating, note, cited_paths, tags, model, mode)`.
  - `model.json` — Current retrieval weights, positive/negative counts, and pipeline state.
  - `preferences.json` — Human-auditable map of boosted and demoted files, folders, and tags.
- **Audit Trail:** Appends a `learning` entry to `.ionity.ai`.

---

## 5. Complete Ionity 8-Layer Memory Taxonomy & Portability Matrix

| Memory Type | Storage Substrate | Primary Cognitive Role |
| :--- | :--- | :--- |
| **1. Working Memory** | Active turn prompt window | Assembles chunks + vault memories + `.ionity.ai` `[N]` + Ionity Index `[I]` for stateless inference |
| **2. Episodic / Audit Memory** | `.ionity.ai` per folder | Append-only SHA-256 hash-chained HTML5+JSON history of who did what, when, and where |
| **3. Semantic File Memory** | `fusion.vault` chunks + vectors | Hybrid-searchable workspace document knowledge |
| **4. Durable Memory** | `fusion.vault` memory entries | Curated facts, user preferences, architectural decisions, and cross-memory links |
| **5. Learning Memory** | Vault ML state + `"AEDi learning profile"` + `ml/` files | Real-time online retrieval tuning from user feedback |
| **6. Procedural Memory** | `SKILL.md` definitions + sub-agent prompts | Operational playbooks governing *how* AEDi executes domain workflows |
| **7. External Knowledge** | Ionity Index snapshot + live `/api/rag` | Authoritative Ionity Global ecosystem, asset, brand, and Policy 986 AED facts `[I]` |
| **8. Provenance Layer** | SHA-256 chains, vault/index digests, integrity reports | Cryptographic verification that memory and indexes have not been altered |

### Portability, Cloud Backup & Honest Security Boundaries
- **`.ionityvault` Portable Bundle:** Encrypted export carrying durable memories, chunks/vectors, chats, custom skills, Ionity Index snapshot, and ML state—**strictly excluding** provider API keys, connectors, secrets, and active cloud session tokens.
- **Zero-Knowledge Cloud Backup:** Optional Firebase backup uploads *only* the locally encrypted bundle; plaintext `.ionity.ai` files remain strictly inside local workspace folders.
- **Integrity Report:** Recomputes SHA-256 digests across `fusion.vault`, the vector index, the Ionity Index snapshot, and every `.ionity.ai` chain.
- **Explicit Architectural Limits:**
  1. `.ionity.ai` is **tamper-evident, not tamper-proof** (an attacker with disk write access could delete or rewrite the file, though any partial edit breaks the SHA-256 chain and triggers immediate refusal).
  2. `.ionity.ai` is plaintext HTML5/JSON by design—never place secrets in folder logs.
  3. Full `.ionity.ai` histories are not vectorized; context injection supplies recent entries and active folder state.
  4. End-to-end privacy ultimately depends on the workspace folders and inference providers (local sovereign vs. external cloud) selected by the operator.

---

## 6. Ultimate Synthesis: Unifying GraphRAG + LSI + Ionity Sovereign Memory

In the **Ionity AEDi Cortex** (implemented in `poc/ionity_cortex_poc.py`), all four modules lock together as a single Native-AI engine:
1. **LSI (Truncated SVD)** provides instant, zero-GPU, air-gapped latent concept vectors for `fusion.vault` chunks when operating fully offline on rugged Edge nodes.
2. **Property Graph + Atomic GraphRAG** links `fusion.vault` durable memories (`related_ids`), workspace files, and `.ionity.ai` actors into an in-memory graph—enabling $k$-hop relational expansion and PageRank importance scoring alongside the 62%/38% hybrid blend.
3. **`.ionity.ai` + `fusion.vault` + Online Learning** provide cryptographic auditability (`[N]`), AES-256-GCM confidentiality, ecosystem grounding (`[I]`), and self-tuning retrieval preferences.
