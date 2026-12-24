# Audit Grounding Evaluator — Telegraph Season II Part 2

Mission 14 (Web3 Native & DeFi) · Tracks: Evaluator Adapters + Evaluation Pool Material

## Why this exists (real evidence, not theory)
On 25 Nov 2026 a Telegraph audit ask returned a general-model fallback that
invented owner-only mint/withdraw functions that were not in the verified
contract. On 24 Dec 2026 a fresh `SMART_CONTRACT_AUDIT_GENERAL` ask
(billed 0.10 test USDC, receipt in `evidence/mcp-ask-2026-12-24.json`)
honestly said it could not inspect the contract and labelled its HIGH
rating "precautionary default, not a finding". Both answers look similar
to a keyword scorer. They are opposites in quality. This adapter measures
the difference: **grounding**.

## What it does
`src/scorer.js` deterministically scores an audit answer against verified
contract facts (function list, risk flags, source-verified status):
- claimed functions that do not exist and are not hedged = hallucination penalty
- rating that understates verified risk = penalty
- precautionary high rating with honest "not determined" = small penalty, credited for honesty
- claiming verified source that does not exist = penalty

## Pool material
`data/pool-material.jsonl` — 8 labelled cases (fixed-supply safe, unverified
claim, uncapped mint, EIP-1967 proxy, 100% fee setter, blacklist,
pausable-only, and the real 24 Dec 2026 Telegraph answer), each with a
grounded and a hallucinated answer variant and provenance notes.

## Run
```bash
node test/scorer.test.js   # 8/8: grounded answers outscore hallucinated ones
```

## MCP usage evidence
Fresh ask 24 Dec 2026 via Cek Aman Intel (Telegraph MCP, Sepolia testnet,
test USDC): audit 0.10 + holders 0.01 billed, full receipt in
`evidence/mcp-ask-2026-12-24.json`. Scorer rates that real answer 70/100:
honest uncertainty, precautionary rating, one unhedged function mention.

## Honest limitations
- 8 cases is a seed batch, not a full pool; more labelled contracts needed.
- Function extraction is regex-based; paraphrased findings can slip through.
- Ground truth here is fixture-based; production use needs Sourcify/ABI truth.
- Testnet only; no real-money claims. Built with AI assistance, disclosed.
