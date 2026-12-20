# The Ionity Cognitive & Sovereign Memory Cookbook

> **Ionity Global (Pty) Ltd · AEDi Native-AI Engineering Series**  
> **Subtitle:** *12 Production Recipes for Atomic GraphRAG, Latent Semantic Indexing (SVD), Context vs. Parametric Memory, and Ionity Sovereign Hybrid Memory (`.ionity.ai` + `fusion.vault`)*  
> **Ecosystem:** [www.ionity.co.za](https://www.ionity.co.za) · [index.ionity.co.za](https://index.ionity.co.za)  
> **Governance:** 100% Clean-Room Original Code & Architecture · Policy 986 AED Aligned

![Ionity Codex Cover](assets/images/cover-codex-ionity.jpg)

---

## Table of Recipes

- **Part I · In-Memory Property Graphs & Atomic GraphRAG**
  - [Recipe 01 · Spin Up an Isolated OpenCypher In-Memory Graph Runtime & Verify Bolt](#recipe-01--spin-up-an-isolated-opencypher-in-memory-graph-runtime--verify-bolt)
  - [Recipe 02 · Model Domain Topology & Compute PageRank Centrality](#recipe-02--model-domain-topology--compute-pagerank-centrality)
  - [Recipe 03 · Build an Atomic Tri-Modal GraphRAG Router (Analytical · Local · Global)](#recipe-03--build-an-atomic-tri-modal-graphrag-router-analytical--local--global)
- **Part II · Latent Semantic Indexing (LSI) & SVD Geometry**
  - [Recipe 04 · Construct a TF-IDF Normalized Document–Term Matrix](#recipe-04--construct-a-tf-idf-normalized-documentterm-matrix)
  - [Recipe 05 · Factorize Latent Concepts via Truncated SVD ($M_k = U_k \Sigma_k V_k^T$)](#recipe-05--factorize-latent-concepts-via-truncated-svd-m_k--u_k-sigma_k-v_kt)
  - [Recipe 06 · Fold Queries into Concept Space & Rank via Cosine Similarity](#recipe-06--fold-queries-into-concept-space--rank-via-cosine-similarity)
- **Part III · Agent Memory Paradigms (External Context vs. Parametric Fast-Weights)**
  - [Recipe 07 · Implement Non-Parametric Context Engineering Orchestration](#recipe-07--implement-non-parametric-context-engineering-orchestration)
  - [Recipe 08 · Simulate Test-Time Parametric Fast-Weight Memory ($\Delta W_f$) & Measure Interference](#recipe-08--simulate-test-time-parametric-fast-weight-memory-delta-w_f--measure-interference)
- **Part IV · Ionity Sovereign Hybrid Memory ("Our Own Type")**
  - [Recipe 09 · Author & Verify Append-Only `.ionity.ai` HTML5 + SHA-256 Folder Memory](#recipe-09--author--verify-append-only-ionityai-html5--sha-256-folder-memory)
  - [Recipe 10 · Seal `fusion.vault` with Argon2id + AES-256-GCM & Run 62/38 Hybrid Retrieval](#recipe-10--seal-fusionvault-with-argon2id--aes-256-gcm--run-6238-hybrid-retrieval)
  - [Recipe 11 · Assemble the 7-Step Cited Turn Context (`[Vault]`, `[N]`, `[I]`)](#recipe-11--assemble-the-7-step-cited-turn-context-vault-n-i)
  - [Recipe 12 · Online Preference Learning, PII Redaction, `ml/` Artifacts & `.ionityvault` Integrity Audit](#recipe-12--online-preference-learning-pii-redaction-ml-artifacts--ionityvault-integrity-audit)

---

# Part I · In-Memory Property Graphs & Atomic GraphRAG

![Plate I-A — Ionity Property Graph & PageRank](assets/graphs/fig-01-ionity-property-graph-pagerank.svg)

## Recipe 01 · Spin Up an Isolated OpenCypher In-Memory Graph Runtime & Verify Bolt

### Problem
You need a sub-millisecond, Bolt-compatible (`:7687`) in-memory property graph engine with schema introspection enabled for AI agents, without colliding with ports already bound on a developer workstation or edge host.

### Solution
Check port availability dynamically in PowerShell or Bash, launch the container with `--schema-info-enabled=true`, and block until the Bolt wire endpoint answers `RETURN 1;`.

```powershell
# PowerShell 5.1+ — Collision-safe Bolt graph container bootstrap
$BoltPort = 7687
$LogPort  = 7444
while (Get-NetTCPConnection -LocalPort $BoltPort -ErrorAction SilentlyContinue) { $BoltPort++ }
while (Get-NetTCPConnection -LocalPort $LogPort  -ErrorAction SilentlyContinue) { $LogPort++ }

docker run -d `
  --name "ionity-graph-$BoltPort" `
  -p "${BoltPort}:7687" -p "${LogPort}:7444" `
  ionity-graph-engine:latest --schema-info-enabled=true

# Poll readiness before issuing schema or GraphRAG queries
do {
  Start-Sleep -Seconds 1
  $ok = "RETURN 1;" | docker exec -i "ionity-graph-$BoltPort" mgconsole 2>$null
} until ($LASTEXITCODE -eq 0)

Write-Host "Graph runtime online on Bolt port $BoltPort"
```

### Key Chef's Note
Always pass `--schema-info-enabled=true` so downstream MCP tools can execute `SHOW SCHEMA INFO;` dynamically before synthesizing queries.

---

## Recipe 02 · Model Domain Topology & Compute PageRank Centrality

### Problem
Flat chunk retrieval treats peripheral log mentions and core architectural hubs identically. You want structural importance scores over domain entities.

### Solution
Model entities with explicit labels and typed directed relationships, then compute iterative PageRank ($d = 0.85$) either in-engine via `CALL pagerank.get()` or in pure NumPy for air-gapped micro-nodes:

```python
import numpy as np

def compute_pagerank(num_nodes: int, edges: list[tuple[int, int]], damping: float = 0.85, steps: int = 60) -> np.ndarray:
    """Pure-NumPy column-stochastic PageRank with sink redistribution."""
    M = np.zeros((num_nodes, num_nodes), dtype=np.float64)
    out_deg = np.zeros(num_nodes, dtype=np.float64)
    for src, dst in edges:
        out_deg[src] += 1.0
    for src, dst in edges:
        M[dst, src] += 1.0 / out_deg[src]

    rank = np.full(num_nodes, 1.0 / num_nodes, dtype=np.float64)
    teleport = (1.0 - damping) / num_nodes
    for _ in range(steps):
        sink_mass = rank[out_deg == 0].sum() / num_nodes
        rank = teleport + damping * (M @ rank + sink_mass)
    return rank
```

---

## Recipe 03 · Build an Atomic Tri-Modal GraphRAG Router (Analytical · Local · Global)

![Plate I-B — Atomic Tri-Modal GraphRAG Router](assets/graphs/fig-02-ionity-atomic-graphrag-router.svg)

### Problem
A single GraphRAG pipeline fails when users mix quantitative questions (*"How many vaults?"*), entity neighborhood questions (*"What connects to Edge-X870M?"*), and global overview questions (*"Summarize the system architecture"*).

### Solution
Dispatch queries into three specialized execution lanes:

```python
import re

def classify_graphrag_intent(question: str) -> str:
    q = question.lower().strip()
    if re.search(r"\b(how many|count|total|average|sum|ratio)\b", q):
        return "analytical"   # -> Schema-guided Text-to-Cypher aggregation
    if re.search(r"\b(overall|main themes|summarize all|architecture overview|global)\b", q):
        return "global"       # -> Community detection + PageRank cluster summaries
    return "local"            # -> Vector/lexical seed + 1..2-hop subgraph expansion
```

---

# Part II · Latent Semantic Indexing (LSI) & SVD Geometry

![Plate II-A — Ionity LSI SVD Decomposition](assets/graphs/fig-03-ionity-lsi-svd-decomposition.svg)

## Recipe 04 · Construct a TF-IDF Normalized Document–Term Matrix

### Problem
Raw word frequency matrices overweight common domain boilerplate and verbose files, distorting singular values.

### Solution
Apply alphanumeric tokenization, stopword pruning, sublinear term frequency ($1 + \ln f_{d,t}$), smooth inverse document frequency, and row $L_2$ normalization:

```python
import re
import numpy as np

STOPWORDS = {"a", "an", "and", "are", "as", "at", "by", "for", "from", "in", "is", "of", "on", "or", "the", "to", "with"}

def tokenize(text: str) -> list[str]:
    return [w for w in re.findall(r"[a-z0-9]+", text.lower()) if w not in STOPWORDS and len(w) > 2]

def build_tfidf_matrix(docs: list[str]) -> tuple[np.ndarray, list[str], np.ndarray]:
    tok_docs = [tokenize(d) for d in docs]
    vocab = sorted({t for d in tok_docs for t in d})
    v_map = {t: j for j, t in enumerate(vocab)}

    raw = np.zeros((len(docs), len(vocab)), dtype=np.float64)
    for i, toks in enumerate(tok_docs):
        for t in toks:
            raw[i, v_map[t]] += 1.0

    tf = np.where(raw > 0, 1.0 + np.log(np.maximum(raw, 1.0)), 0.0)
    df = np.count_nonzero(raw > 0, axis=0)
    idf = np.log((1.0 + len(docs)) / (1.0 + df)) + 1.0
    tfidf = tf * idf
    norms = np.linalg.norm(tfidf, axis=1, keepdims=True)
    tfidf_norm = np.divide(tfidf, norms, out=np.zeros_like(tfidf), where=norms > 0)
    return tfidf_norm, vocab, idf
```

---

## Recipe 05 · Factorize Latent Concepts via Truncated SVD ($M_k = U_k \Sigma_k V_k^T$)

### Problem
You want dense semantic concept embeddings and human-interpretable topic axes with **zero neural model dependencies**.

### Solution
Decompose $M$ via `np.linalg.svd`, truncate to rank $k$, enforce deterministic sign orientation, and inspect top term weights per concept:

```python
def fit_lsi(M: np.ndarray, vocab: list[str], k: int = 2) -> dict:
    U, S, Vt = np.linalg.svd(M, full_matrices=False)
    k = min(k, len(S))
    Uk, Sk, Vtk = U[:, :k].copy(), S[:k].copy(), Vt[:k, :].copy()

    # Deterministic sign convention: largest magnitude weight positive
    for c in range(k):
        if Vtk[c, np.argmax(np.abs(Vtk[c]))] < 0:
            Uk[:, c] *= -1.0
            Vtk[c, :] *= -1.0

    concepts = []
    for c in range(k):
        top_idx = np.argsort(Vtk[c])[::-1][:5]
        concepts.append([(vocab[j], float(Vtk[c, j])) for j in top_idx])

    return {
        "doc_vectors": Uk * Sk,   # (d, k)
        "singular_values": Sk,    # (k,)
        "Vt_k": Vtk,              # (k, t)
        "concepts": concepts,
    }
```

---

## Recipe 06 · Fold Queries into Concept Space & Rank via Cosine Similarity

![Plate II-B — 2D Latent Concept Plane & Cosine Projection](assets/graphs/fig-04-ionity-lsi-concept-projection.svg)

### Problem
Given an incoming search query containing synonyms or partial vocabulary overlap, retrieve the most conceptually aligned documents.

### Solution
Project $\mathbf{q}$ via $\mathbf{q}_k = \mathbf{q}_{\text{tfidf}} V_k^T$ and rank by cosine similarity:

```python
def search_lsi(query: str, vocab: list[str], idf: np.ndarray, Vt_k: np.ndarray, doc_vectors: np.ndarray) -> np.ndarray:
    v_map = {t: j for j, t in enumerate(vocab)}
    q_raw = np.zeros(len(vocab), dtype=np.float64)
    for t in tokenize(query):
        if t in v_map:
            q_raw[v_map[t]] += 1.0
    q_tf = np.where(q_raw > 0, 1.0 + np.log(np.maximum(q_raw, 1.0)), 0.0) * idf
    q_concept = q_tf @ Vt_k.T  # Shape (k,)

    denom = np.linalg.norm(doc_vectors, axis=1) * np.linalg.norm(q_concept)
    return np.divide(doc_vectors @ q_concept, denom, out=np.zeros(len(doc_vectors)), where=denom > 0)
```

---

# Part III · Agent Memory Paradigms (External Context vs. Parametric Fast-Weights)

![Plate III-A — Agent Memory Paradigms Matrix](assets/graphs/fig-05-ionity-memory-paradigms-matrix.svg)

## Recipe 07 · Implement Non-Parametric Context Engineering Orchestration

### Problem
You need a model-agnostic memory loop that extracts salient facts from turns, persists them outside the model, and injects strictly budgeted context before inference.

### Solution
Bound the Working Memory token budget explicitly and tag every injected block with its provenance class:

```python
def assemble_context_window(
    system_prompt: str,
    vault_hits: list[dict],
    folder_notes: list[dict],
    ionity_facts: list[dict],
    user_query: str,
    max_chars: int = 6000,
) -> str:
    sections = [f"<SYSTEM>\n{system_prompt}\n</SYSTEM>"]
    sections.append("<EVIDENCE_VAULT>\n" + "\n".join(
        f"- [V{i+1}] ({h['path']}): {h['text']}" for i, h in enumerate(vault_hits)
    ) + "\n</EVIDENCE_VAULT>")
    sections.append("<FOLDER_MEMORY_N>\n" + "\n".join(
        f"- [N:{e['seq']}] ({e['kind']}) {e['title']}: {e['summary']}" for e in folder_notes
    ) + "\n</FOLDER_MEMORY_N>")
    sections.append("<IONITY_INDEX_I>\n" + "\n".join(
        f"- [I:{f['id']}] {f['statement']} (Source: {f['source']})" for f in ionity_facts
    ) + "\n</IONITY_INDEX_I>")
    assembled = "\n\n".join(sections)
    return assembled[:max_chars] + f"\n\n<USER_QUERY>\n{user_query}\n</USER_QUERY>"
```

---

## Recipe 08 · Simulate Test-Time Parametric Fast-Weight Memory ($\Delta W_f$) & Measure Interference

### Problem
You want to understand experimentally how Parametric / Fast-Weight Neural Memory stores key-value associations in auxiliary weights $W_f$ during inference—and why fixed rank causes lossy interference compared to external vaults.

### Solution
Implement a surprise-gated delta-rule fast-weight layer $W_{f,t} = (1 - \alpha) W_{f,t-1} - \eta (W_{f,t-1}\mathbf{k}_t - \mathbf{v}_t)\mathbf{k}_t^T$:

```python
import numpy as np

class FastWeightMemory:
    """Experimental Test-Time Training (TTT) associative fast-weight matrix."""
    def __init__(self, dim: int = 32, lr: float = 0.65, decay: float = 0.02):
        self.W_f = np.zeros((dim, dim), dtype=np.float64)
        self.lr = lr
        self.decay = decay

    def write(self, key: np.ndarray, value: np.ndarray) -> float:
        k = key / (np.linalg.norm(key) + 1e-12)
        pred = self.W_f @ k
        error = pred - value
        surprise = float(0.5 * np.dot(error, error))
        # Gradient of 0.5 * ||W_f k - v||^2 wrt W_f is (W_f k - v) k^T
        self.W_f = (1.0 - self.decay) * self.W_f - self.lr * np.outer(error, k)
        return surprise

    def read(self, key: np.ndarray) -> np.ndarray:
        k = key / (np.linalg.norm(key) + 1e-12)
        return self.W_f @ k
```

> **Observation:** When `num_writes << dim`, recall cosine similarity exceeds `0.99`. Once `num_writes > dim`, older associations suffer superposition cross-talk—proving why cryptographic facts and audit logs belong in `.ionity.ai` and `fusion.vault`, not solely in fast weights!

---

# Part IV · Ionity Sovereign Hybrid Memory ("Our Own Type")

![Plate IV-A — Ionity Sovereign Memory Lifecycle](assets/graphs/fig-06-ionity-fusion-turn-lifecycle.svg)

## Recipe 09 · Author & Verify Append-Only `.ionity.ai` HTML5 + SHA-256 Folder Memory

### Problem
You need a per-folder, human-readable HTML5 episodic audit trail containing an embedded canonical JSON state block, tamper-evident SHA-256 hash chaining, and safe adoption of foreign files.

### Solution
Hash canonical sorted-key JSON (`prev_hash + payload`), verify the entire chain prior to every append, back up foreign `.ionity.ai` files as `.ionity.ai.bak-<timestamp>`, and render standalone HTML5 + `<script id="ionity-state" type="application/json">`:

```python
import hashlib
import json

VALID_KINDS = {
    "genesis", "workspace", "index", "files", "note", "memory", "skill", "chat",
    "aedi", "agent", "mcp", "security", "learning", "export", "import", "metadata"
}

def compute_entry_hash(prev_hash: str, entry_without_hash: dict) -> str:
    canonical = json.dumps(entry_without_hash, sort_keys=True, separators=(",", ":"), ensure_ascii=False)
    material = f"{prev_hash}:{canonical}".encode("utf-8")
    return hashlib.sha256(material).hexdigest()

def verify_chain(entries: list[dict]) -> tuple[bool, str]:
    expected_prev = "0" * 64
    for idx, entry in enumerate(entries):
        if entry.get("seq") != idx:
            return False, f"Sequence gap at index {idx}"
        if entry.get("kind") not in VALID_KINDS:
            return False, f"Invalid entry kind: {entry.get('kind')}"
        if entry.get("prev_hash") != expected_prev:
            return False, f"Broken prev_hash link at seq={idx}"
        body = {k: v for k, v in entry.items() if k != "hash"}
        recomputed = compute_entry_hash(expected_prev, body)
        if entry.get("hash") != recomputed:
            return False, f"SHA-256 digest mismatch at seq={idx}"
        expected_prev = recomputed
    return True, expected_prev
```

---

## Recipe 10 · Seal `fusion.vault` with Argon2id + AES-256-GCM & Run 62/38 Hybrid Retrieval

### Problem
Durable memories, chunk embeddings, chat history, and ML weights must be encrypted at rest with a user passphrase and searched via the 62% vector / 38% keyword hybrid scoring blend.

### Solution
Derive a 256-bit key using `Argon2id`, seal state with `AES-256-GCM`, and evaluate the hybrid score:

```python
import os
import json
from cryptography.hazmat.primitives.kdf.argon2 import Argon2id
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

def seal_vault(state: dict, passphrase: str) -> bytes:
    salt = os.urandom(16)
    nonce = os.urandom(12)
    kdf = Argon2id(salt=salt, length=32, iterations=2, lanes=4, memory_cost=65536)
    key = kdf.derive(passphrase.encode("utf-8"))
    aad = b"ionity.fusion.vault.v1"
    ciphertext = AESGCM(key).encrypt(nonce, json.dumps(state).encode("utf-8"), aad)
    return b"IONV1" + salt + nonce + ciphertext

def open_vault(blob: bytes, passphrase: str) -> dict:
    assert blob[:5] == b"IONV1", "Invalid fusion.vault header"
    salt, nonce, ciphertext = blob[5:21], blob[21:33], blob[33:]
    kdf = Argon2id(salt=salt, length=32, iterations=2, lanes=4, memory_cost=65536)
    key = kdf.derive(passphrase.encode("utf-8"))
    plaintext = AESGCM(key).decrypt(nonce, ciphertext, b"ionity.fusion.vault.v1")
    return json.loads(plaintext.decode("utf-8"))

def hybrid_score(
    vec_sim: float,
    kw_cov: float,
    path_tag_boost: float = 0.0,
    is_memory: bool = False,
    w_vec: float = 0.62,
    w_kw: float = 0.38,
    mem_boost: float = 0.06,
) -> float:
    return (w_vec * vec_sim) + (w_kw * kw_cov) + path_tag_boost + (mem_boost if is_memory else 0.0)
```

---

## Recipe 11 · Assemble the 7-Step Cited Turn Context (`[Vault]`, `[N]`, `[I]`)

### Problem
You want every chat or agent turn to synthesize durable vault knowledge, active folder state, and official Ionity ecosystem truth while leaving a verifiable trail.

### Solution
Execute the 7-step deterministic turn pipeline:
1. Query `fusion.vault` chunks & memories (skipping `.ionity.ai` files in vectorization).
2. Read the workspace root `.ionity.ai` chain, verify integrity, and inject recent entries as `[N]`.
3. Attach matching official Ionity Index entries with attribution as `[I]`.
4. Pass assembled Working Memory to the stateless LLM and enforce `[Vault]`, `[N]`, `[I]` citations.
5. Persist chat turn & citations into `fusion.vault`.
6. Append a `chat` / `aedi` / `agent` entry to `.ionity.ai`.
7. Trigger Recipe 12 whenever explicit user feedback arrives.

---

## Recipe 12 · Online Preference Learning, PII Redaction, `ml/` Artifacts & `.ionityvault` Integrity Audit

### Problem
When an operator marks an answer `Helpful` or `Not helpful`, retrieval should improve immediately on-device without leaking secrets or fine-tuning LLM weights.

### Solution
Redact credentials/emails, shift path/tag boosts and `w_vec`/`w_kw` weights within safe bounds, update the embedded `"AEDi learning profile"` memory, write `ml/{dataset.jsonl, model.json, preferences.json}`, and append a `learning` entry to `.ionity.ai`:

```python
import re

SECRET_PATTERNS = [
    (re.compile(r"\b(sk|ghp|gho|glpat|xoxb)-[A-Za-z0-9_\-]{10,}\b"), "[REDACTED_KEY]"),
    (re.compile(r"Bearer\s+[A-Za-z0-9\-._~+/]+=*", re.I), "Bearer [REDACTED_TOKEN]"),
    (re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b"), "[REDACTED_EMAIL]"),
]

def redact_sensitive(text: str) -> str:
    cleaned = text
    for pat, repl in SECRET_PATTERNS:
        cleaned = pat.sub(repl, cleaned)
    return cleaned
```

See the complete end-to-end executable implementation in [`poc/ionity_cortex_poc.py`](poc/ionity_cortex_poc.py) and full engineering test report in [`poc/POC-DOCUMENT.md`](poc/POC-DOCUMENT.md).
