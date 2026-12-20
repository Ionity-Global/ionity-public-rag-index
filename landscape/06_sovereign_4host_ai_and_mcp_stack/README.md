# Sovereign 4-Host AI Stack & Custom MCP Servers

> **Folder Path:** `/06_sovereign_4host_ai_and_mcp_stack` · **Governance:** Policy 986 AED v7.3.1

On-premises air-gap-ready 4-Host AI infrastructure (INOT + Agent-Core, MCP1 Semantic Memory, MCP2 Dakera DeepMemory, Host 4 Blackhole + ClamAV Filer), custom MCP servers, and 6-stage AEDI training pipeline.

## Hosts 1–4 Sovereign Cluster (491/491 Security Tests)
- Host 1 — INOT & IONITY-Agent-Core (:8090): Qwen4-35B-A3B (CUDA 13) + Google ADK + Gemini SDK + MCP v2 + ESP32-S3 USB Hardware Key + ISO 50001/Modbus/MQTT collector.
- Host 2 — INOT-MCP1-Memory (mcp-mem.ionity.co.za): Dual RPi 5 16GB cluster running multi-tenant ionity.md [[wikilinks]] & SHA-256 Folder RAG (10 MCP tools).
- Host 3 — INOT-MCP2-DeepMemory (Dakera v0.12.3): Temporal vector + BM25 hybrid + entity graph memory (14 MCP tools).
- Host 4 — MCP-SERVER-BLACKHOLE + ClamAV Filer: 91,060 DNSSEC rules, zero-day DGA entropy guard, 4-zone encrypted filer & ransomware canaries (46 MCP tools; 491/491 tests).

## Enterprise MCP Servers & 6-Stage AEDI Training Pipeline
- Custom MCP Fleet: aedi-mcp-firebase (73 tools, Private · Locked), mcp-africa-business (SA CIPC/KYB verification, Private · Locked), IA-MCP v4 (cloud audit EXE, Private · Locked), GA-Ionity (.Loider) & AOS.
- 6-Stage AEDI Model Training: (1) IoT·PdM·DaQ·CMMS ontology chunking → (2) Offline Qdrant HNSW vector DB → (3) tree-sitter AST symbol graph → (4) PII-scrubbed Unsloth LoRA/QLoRA → (5) AI-IR Anti-Obfuscation reranker → (6) 5V/20W AI-M edge runtime via signed CL/CI-IO-OTA.
