# Module 02 · Latent Semantic Indexing (LSI) & Singular Value Decomposition

> **Ionity Global · AEDi Engineering Series**  
> **Classification:** Clean-Room Mathematical & Python Specification · IP-Sanitized  
> **Ecosystem Alignment:** [www.ionity.co.za](https://www.ionity.co.za) · [index.ionity.co.za](https://index.ionity.co.za)

![Plate II — Da Vinci Geometric Optics & SVD Matrix Decomposition](../assets/images/plate-02-lsi-svd.jpg)

---

## 1. Essence of Latent Semantic Indexing (LSI)

Exact lexical matching (boolean lookup, TF-IDF, BM25) suffers from two classical linguistic dualities:

- **Synonymy:** Different engineers describe the identical concept using distinct words (*" telemetry"* vs. *"sensor stream"*, *"passphrase vault"* vs. *"encrypted keystore"*), causing **false negatives** (missed recall).
- **Polysemy:** A single token (*"node"*, *"edge"*, *"frame"*, *"key"*) carries different meanings depending on surrounding context, causing **false positives** (noisy precision).

**Latent Semantic Indexing (LSI)** resolves synonymy and dampens polysemy algebraically—without neural network training or external GPU APIs—by applying **Truncated Singular Value Decomposition (SVD)** to a corpus's document-term co-occurrence matrix. Words that consistently co-occur across overlapping contexts collapse onto shared orthogonal **latent concept axes**.

![Plate II-A — Truncated SVD Matrix Decomposition on Ionity Corpus](../assets/graphs/fig-03-ionity-lsi-svd-decomposition.svg)

---

## 2. Mathematical Foundations: SVD & the Eckart–Young–Mirsky Theorem

Given a collection of $d$ documents and a normalized vocabulary of $t$ unique terms, we construct the sparse document-term matrix $M \in \mathbb{R}^{d \times t}$ (weighted by raw counts or sublinear TF-IDF).

Full Singular Value Decomposition factors $M$ exactly as:

$$M = U \Sigma V^T$$

To isolate latent semantic structure from idiosyncratic word-choice noise, LSI retains only the $k$ largest singular values ($k \ll \min(d, t)$), yielding the rank-$k$ approximation:

$$M_k = U_k \Sigma_k V_k^T$$

where:
- **$U_k \in \mathbb{R}^{d \times k}$ (Document–Concept Matrix):** Orthonormal columns ($U_k^T U_k = I_k$) mapping each document to $k$ latent semantic concepts. Scaled document coordinates in concept space are $D_k = U_k \Sigma_k$.
- **$\Sigma_k = \text{diag}(\sigma_1, \sigma_2, \dots, \sigma_k) \in \mathbb{R}^{k \times k}$ (Concept Strength Matrix):** Strictly ordered singular values $\sigma_1 \ge \sigma_2 \ge \dots \ge \sigma_k > 0$ quantifying variance captured along each concept axis.
- **$V_k^T \in \mathbb{R}^{k \times t}$ (Concept–Term Matrix):** Orthonormal rows ($V_k^T V_k = I_k$) measuring how strongly each vocabulary term participates in each latent concept.

### Optimality Guarantee (Eckart–Young–Mirsky)
Among all matrices $B \in \mathbb{R}^{d \times t}$ with $\text{rank}(B) \le k$, $M_k$ minimizes reconstruction error under both the Frobenius norm and spectral $L_2$ norm:

$$\|M - M_k\|_F = \sqrt{\sum_{i=k+1}^{\text{rank}(M)} \sigma_i^2} = \min_{\text{rank}(B) \le k} \|M - B\|_F$$

Because $k$ forces dimensionality compression, the matrix *cannot* afford separate axes for near-synonyms; co-occurring vocabulary merges into shared low-rank subspaces.

---

## 3. Query Folding & Cosine Retrieval in Latent Space

When an agent or user submits a query $q$, it is normalized with the identical vocabulary pipeline into a sparse vector $\mathbf{q} \in \mathbb{R}^{1 \times t}$ and projected ("folded-in") onto the $k$-dimensional concept basis:

$$\mathbf{q}_k = \mathbf{q} V_k \quad \text{(matching scaled document rows } \mathbf{d}_i = (U_k \Sigma_k)_{i,:}\text{)}$$

> *Note on coordinate scaling:* If comparing against unit-unscaled rows of $U_k$ directly, the dual folding equation $\tilde{\mathbf{q}}_k = \mathbf{q} V_k \Sigma_k^{-1}$ is used. Comparing $\mathbf{q}_k = \mathbf{q} V_k$ against $\mathbf{d}_i = (U_k \Sigma_k)_{i,:}$ matches standard `TruncatedSVD` projection geometry because $M_k V_k = U_k \Sigma_k V_k^T V_k = U_k \Sigma_k$.

Relevance between query $\mathbf{q}_k$ and document $\mathbf{d}_i$ is ranked by cosine similarity:

$$\cos(\theta_i) = \frac{\mathbf{q}_k \cdot \mathbf{d}_i}{\|\mathbf{q}_k\|_2 \, \|\mathbf{d}_i\|_2}$$

![Plate II-B — 2D Latent Concept Plane & Query Projection](../assets/graphs/fig-04-ionity-lsi-concept-projection.svg)

---

## 4. Clean-Room Zero-Dependency Python Implementation (NumPy SVD)

Unlike heavyweight pipelines requiring external tokenizers, a deterministic, sovereign LSI engine runs in under 50 lines of pure Python + `NumPy`:

```python
import re
import numpy as np

STOPWORDS = {
    "a", "an", "and", "are", "as", "at", "by", "for", "from",
    "in", "into", "is", "of", "on", "or", "the", "to", "with"
}

def normalize(text: str) -> list[str]:
    tokens = re.findall(r"[a-z0-9]+", text.lower())
    return [tok for tok in tokens if tok not in STOPWORDS and len(tok) > 2]

# 1. Sovereign Ionity technical corpus
corpus = [
    "Edge sensors capture industrial telemetry at the edge.",
    "Rugged industrial telemetry gateways bridge edge nodes and agent memory.",
    "Encrypted vault keys protect durable agent memory.",
    "Cryptographic chains and encrypted vaults guard memory provenance.",
]

# 2. Build deterministic vocabulary & TF-IDF / count matrix M (d x t)
tokenized = [normalize(doc) for doc in corpus]
vocab = sorted({tok for doc in tokenized for tok in doc})
term_idx = {term: j for j, term in enumerate(vocab)}

M = np.zeros((len(corpus), len(vocab)), dtype=np.float64)
for i, doc_tokens in enumerate(tokenized):
    for tok in doc_tokens:
        M[i, term_idx[tok]] += 1.0

# Optional smooth IDF weighting for sharper concept separation
df = np.count_nonzero(M > 0, axis=0)
idf = np.log((1.0 + len(corpus)) / (1.0 + df)) + 1.0
M_weighted = M * idf

# 3. Truncated SVD (k = 2 latent concepts)
k = 2
U, S, Vt = np.linalg.svd(M_weighted, full_matrices=False)
U_k, S_k, Vt_k = U[:, :k], S[:k], Vt[:k, :]
doc_concepts = U_k * S_k  # Shape: (d, k)

# 4. Fold query into latent concept space & rank by cosine similarity
query = "encrypted vault memory for industrial edge gateways"
q_vec = np.zeros(len(vocab), dtype=np.float64)
for tok in normalize(query):
    if tok in term_idx:
        q_vec[term_idx[tok]] += 1.0
q_vec *= idf

q_concept = q_vec @ Vt_k.T  # Shape: (k,)
norms = np.linalg.norm(doc_concepts, axis=1) * np.linalg.norm(q_concept)
scores = (doc_concepts @ q_concept) / np.where(norms == 0, 1e-12, norms)

for rank, idx in enumerate(np.argsort(scores)[::-1], start=1):
    print(f"#{rank} [cos={scores[idx]:+.4f}] Doc {idx+1}: {corpus[idx]}")
```

---

## 5. LSI vs. LSA vs. Modern Neural Embeddings

| Dimension | Latent Semantic Indexing (LSI) | Latent Semantic Analysis (LSA) | Dense Neural Embeddings (Transformers) |
| :--- | :--- | :--- | :--- |
| **Mathematical Core** | Truncated SVD ($M_k = U_k \Sigma_k V_k^T$) for search ranking | Identical SVD applied to broader cognitive modeling, topic clustering & discourse analysis | Deep contextual self-attention trained via contrastive loss |
| **Compute & Privacy** | Sub-millisecond CPU linear algebra; **100% air-gapped offline** | CPU linear algebra; offline | Requires 20M–7B parameter model weights (CPU/NPU/GPU) |
| **Interpretability** | **Transparent:** Every axis $c_j$ is an explicit linear combination of vocabulary terms in $V_k^T$ | **Transparent:** Inspectable factor loadings | **Opaque:** Individual dimensions of $\mathbb{R}^{768}$ have no human label |
| **Out-of-Vocabulary (OOV)** | Cannot project unseen words absent from vocabulary $V$ | Same vocabulary constraint | Subword BPE/WordPiece handles unseen & multilingual tokens |
| **Dynamic Updates** | Exact changes require SVD recomputation or incremental folding-in | Batch corpus analysis | Independent per-chunk forward pass ($O(1)$ append) |

---

## 6. Important Notes & Key Engineering Aspects

> [!IMPORTANT]
> ### Critical Field Notes for LSI in Sovereign AI Systems
>
> 1. **LSI Concept Labels Are Inferred, Not Auto-Named:** SVD outputs unnamed orthogonal basis vectors ($\mathbf{v}_1, \mathbf{v}_2, \dots, \mathbf{v}_k$). Engineers or an offline LLM pass inspect the top positive-weight terms in each row of $V_k^T$ to assign human-readable domain labels.
> 2. **Choosing Rank $k$ (The Bias–Variance Sweet Spot):** If $k$ is too small ($k < 10$ on large corpora), unrelated domains collapse together (underfitting). If $k \to \text{rank}(M)$, SVD reconstructs raw lexical noise and loses synonym generalization (overfitting). Empirically, $k \in [50, 300]$ for enterprise archives—or choosing $k$ to retain $70\%\text{–}85\%$ of cumulative singular energy $\sum_{i=1}^k \sigma_i^2 / \sum_j \sigma_j^2$—performs best.
> 3. **Apply TF-IDF + Row $L_2$ Normalization Before SVD:** Raw word counts let long verbose files dominate $\sigma_1$. Weighting $M$ by sublinear TF-IDF ($\text{tf} = 1 + \ln f_{d,t}$) prior to SVD dramatically sharpens semantic clustering.
> 4. **"LSI Keywords" in Web SEO Is a Myth:** Major web search engines do not run global SVD over the web—SVD does not scale cleanly to百-billion-page churn. LSI's true engineering home is **sovereign offline local vaults, air-gapped edge nodes, deterministic audit discovery, and zero-GPU fallback vectorization**!
> 5. **Why Ionity Pairs LSI with Hybrid Vault Retrieval:** In offline or ultra-low-power Edge AIoT environments (e.g., rugged industrial gateways or local `.ionityvault` bundles without an active Ollama GPU daemon), Truncated SVD provides deterministic, dependency-free local semantic vectors that slot directly into the **62% vector / 38% keyword** hybrid scoring equation.
