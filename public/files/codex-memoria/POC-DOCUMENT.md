# Proof-of-Concept Specification · Ionity AEDi Sovereign Cortex v1.0

> **Document ID:** `ION-POC-2026-CORTEX-001`  
> **Organization:** Ionity Global (Pty) Ltd (`www.ionity.co.za` · `index.ionity.co.za`)  
> **Reference Implementation:** [`poc/ionity_cortex_poc.py`](ionity_cortex_poc.py)  
> **Verification Artifact:** [`poc/runtime_artifacts/integrity_report.json`](runtime_artifacts/integrity_report.json)  
> **Governance:** Clean-Room Architecture · Policy 986 AED & RULES 991 Aligned

---

## 1. Executive Summary & Scope

This Proof-of-Concept (PoC) demonstrates and empirically validates a unified, sovereign cognitive-memory engine (**AEDi Sovereign Cortex**) integrating four foundational retrieval and memory architectures into one zero-external-API Python 3.12 runtime:

1. **In-Memory Property Graph & Tri-Modal Atomic GraphRAG:** Schema-introspected property graph ($G = (V, E, \mathcal{L}, \mathcal{T}, \mathcal{P})$), iterative PageRank ($d=0.85$), and intent routing across Analytical, Local $k$-hop, and Global Community pipelines.
2. **Latent Semantic Indexing (LSI) via Truncated SVD:** Deterministic CPU-native semantic vectorization ($M_k = U_k \Sigma_k V_k^T$) indexing workspace Markdown documentation while strictly skipping `.ionity.ai` episodic ledgers.
3. **Parametric vs. Non-Parametric Memory Benchmark:** Quantitative proof of fixed-rank interference in pure fast-weight neural memory ($\Delta W_f$) versus lossless external sovereign memory.
4. **Ionity Native Hybrid Memory Architecture:**
   - **`.ionity.ai`** — Per-folder HTML5 + canonical JSON episodic ledger protected by an append-only SHA-256 hash chain and foreign-file `.bak-<timestamp>` safe adoption.
   - **`fusion.vault`** — Argon2id (`memory_cost=64 MiB, lanes=4, iterations=2`) + `AES-256-GCM` authenticated vault executing the **62% vector / 38% keyword** hybrid retrieval blend.
   - **7-Step Turn Assembly & Real-Time Online Preference Learning** — Citation-grounded synthesis (`[Vault]`, `[N]`, `[I]`), automatic credential/email redaction, searchable `"AEDi learning profile"` vault memory, `ml/` artifacts, and secret-free `.ionityvault` export.

---

## 2. System Architecture Blueprint

```mermaid
flowchart LR
    subgraph WS["Workspace Folder (Plaintext + Tamper-Evident)"]
        DOCS["Regular Docs (*.md)"]
        IONAI[".ionity.ai (HTML5 + JSON + SHA-256 Chain)"]
    end

    subgraph VAULT["fusion.vault (Argon2id + AES-256-GCM)"]
        CHUNKS["Chunks + LSI/SVD Vectors"]
        MEMS["Durable Memories + Links"]
        PROF["AEDi Learning Profile"]
        SECRETS["Isolated Provider Secrets"]
    end

    subgraph GRAPH["In-Memory Property Graph"]
        PG["Nodes + Typed Edges + PageRank"]
    end

    DOCS -->|"Chunk + SVD Embed (Skips .ionity.ai)"| CHUNKS
    MEMS <-->|"Entity & Path Links"| PG
    CHUNKS -->|"62% Vector + 38% Keyword"| WORK["7-Step Working Memory Assembler"]
    MEMS -->|"Memory Priority Boost"| WORK
    PG -->|"Atomic Tri-Modal GraphRAG"| WORK
    IONAI -->|"Inject Latest [N]"| WORK
    IDX["Ionity Index Snapshot"] -->|"Official Facts [I]"| WORK
    WORK -->|"Cited Prompt"| LLM["Stateless LLM Core"]
    LLM -->|"Store Session"| VAULT
    LLM -->|"Append Entry"| IONAI
    FB["Helpful / Not Helpful"] -->|"Redact Keys & Emails"| ML["ml/{dataset.jsonl, model.json, preferences.json}"]
    ML -->|"Tune Weights & Boosts"| VAULT
```

---

## 3. Verification Protocol & Empirical Results

Executing `python poc/ionity_cortex_poc.py` runs seven automated verification suites and writes verifiable artifacts to `poc/runtime_artifacts/`.

### 3.1 Suite A — Property Graph & Tri-Modal GraphRAG
- **Topology Verified:** 6 typed nodes (`Orchestrator`, `CryptoVault`, `EpisodicLedger`, `ExternalRAG`, `VectorEngine`, `HardwareNode`) and 6 directed relationships.
- **PageRank Centrality ($d=0.85$):**
  - `AEDi-Core`: **`0.46148`** (primary convergence hub)
  - `.ionity.ai`: **`0.41727`** (closed-loop episodic sink/source)
  - `fusion.vault`: **`0.04625`**
- **Tri-Modal Dispatch:** Confirmed clean routing across `local_khop_expansion`, `analytical_text2graph` (`schema_checked = True`), and `global_community_summary`.

### 3.2 Suite B — Latent Semantic Indexing (SVD)
- **Corpus Indexed:** 19 documentation chunks across 525 normalized vocabulary terms (`.ionity.ai` automatically excluded).
- **Extracted Singular Values:** $\sigma_1 = 1.6397$, $\sigma_2 = 1.2254$, $\sigma_3 = 1.1438$, $\sigma_4 = 1.1056$—separating ecosystem identity, linear-algebraic SVD math, HTML5 episodic folder memory, and hybrid keyword/tag learning into orthogonal axes.

### 3.3 Suite C — Parametric Fast-Weight Capacity vs. Interference Benchmark
Using a $16 \times 16$ Test-Time Training associative fast-weight matrix $W_{f,t} = (1-\alpha)W_{f,t-1} - \eta(W_{f,t-1}\mathbf{k}_t - \mathbf{v}_t)\mathbf{k}_t^T$:

| Load Regime | Stored Associations ($N$) | Matrix Rank ($d$) | Mean Recall Cosine Similarity | Engineering Finding |
| :--- | :---: | :---: | :---: | :--- |
| **Under Capacity** | $4$ | $16$ | **`0.9047`** | High associative fidelity when $N \ll d$ |
| **Over Capacity** | $32$ | $16$ | **`0.1838`** | Severe superposition cross-talk degrades older facts |

This quantitatively confirms why exact cryptographic provenance and durable enterprise facts cannot rely on fixed-size fast-weight tensors alone.

### 3.4 Suite D — Hybrid Retrieval & Online Preference Learning
Query tested: *"How do .ionity.ai SHA-256 chains and fusion.vault hybrid retrieval work together in Ionity?"*

| Stage | Vector / Keyword Blend | Top-Ranked Chunk (`chk-04-...-0`) Score | Searchable Learning Profile | PII & Key Redaction |
| :--- | :---: | :---: | :---: | :--- |
| **Pre-Feedback Baseline** | `0.62 / 0.38` | `0.6868` | Not yet created | — |
| **Post-`Helpful` Feedback** | `0.63 / 0.37` | **`0.7443`** (`+0.0575` lift) | `mem-aedi-learning-profile` (`0.7451`) | `ai@ionity.today` $\to$ `[REDACTED_EMAIL]`<br>`sk-LiveSecret...` $\to$ `[REDACTED_API_KEY]` |

### 3.5 Suite E — Cryptographic & Tamper-Evidence Audit

| Security Control | Mechanism | Empirical Status |
| :--- | :--- | :--- |
| **`.ionity.ai` Chain Integrity** | Sequential `SHA-256(prev_hash \|\| canonical_json)` across 4 entries (`genesis`, `workspace`, `aedi`, `learning`) | **PASS (`verified = true`)** |
| **Tamper Rejection Test** | Mutated `seq=0` summary in memory and re-ran `verify_entries()` | **BLOCKED (`SHA-256 mismatch at seq 0`)** |
| **Vault Confidentiality & Auth** | `Argon2id` (64 MiB, 4 lanes) + `AES-256-GCM` with authenticated header `AAD` | **PASS (Decrypt round-trip verified)** |
| **Portable `.ionityvault` Hygiene** | Exported `portable.ionityvault` and verified exclusion of `provider_secrets` | **PASS (`secrets_excluded = true`)** |

---

## 4. Reproducing the Proof-of-Concept Locally

```powershell
# From e:\.Tools\Memgraph
python .\poc\generate_diagrams.py
python .\poc\ionity_cortex_poc.py
```

Generated inspectable outputs:
- [`.ionity.ai`](../.ionity.ai) — Open in any web browser to view the live dark-themed HTML5 episodic ledger + embedded `<script id="ionity-state" type="application/json">`.
- [`poc/runtime_artifacts/fusion.vault`](runtime_artifacts/fusion.vault) — Encrypted `IONVAULT1` binary container.
- [`poc/runtime_artifacts/portable.ionityvault`](runtime_artifacts/portable.ionityvault) — Secret-free portable `IONPORT1` encrypted bundle.
- [`poc/runtime_artifacts/ml/dataset.jsonl`](runtime_artifacts/ml/dataset.jsonl), [`model.json`](runtime_artifacts/ml/model.json), [`preferences.json`](runtime_artifacts/ml/preferences.json) — Online retrieval learning state.
- [`poc/runtime_artifacts/integrity_report.json`](runtime_artifacts/integrity_report.json) — Full SHA-256 digest & benchmark manifest.
