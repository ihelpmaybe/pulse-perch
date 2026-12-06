# SYNC7 â€” Shared indexer / history adapter (decision)

**Status:** decided for Gate 1 Â· **Date:** 2026-11-22  
**Consumers:** Desk (`pulse-trezor`) Â· Tip (`Tip-wallet`) Â· later SYNC5 activity

## Decision (preferred)

**Use public Pulse explorer HTTP API (Blockscout-class) as the history adapter.**  
Do **not** self-host an indexer for Gate 1.

| Layer | Pick | Why |
|-------|------|-----|
| Balances / nonce / gas | **viem** â†’ pack RPC (`packs/pulse-core`) | Already in Desk A1; free, no indexer |
| Tx / token transfer history | **PulseScan API** (`api.scan.pulsechain.com` + testnet twin) | Blockscout-compatible; zero infra cost; GitHub-only budget |
| Self-host Blockscout | **Defer** | Only if public API rate-limits or breaks Gate 1 smoke |

**Kill if:** public API requires a paid key we refuse, returns wrong chain data, or blocks Tip/Desk for >7 days with no workaround â€” then spike self-host or another public Blockscout mirror.

## Why not self-host now

- Program constraint: **no hosted infra / RPC / domain** day one (GitHub-only).
- Custom indexer = SPOF + ops tax with no Gate 1 upside vs scan API.
- OPEN-SOURCE-INFRA already says: explorer API first; Blockscout OSS only if public API blocks Gate 1.

## Adapter shape (shared â€” implement in Desk first, Tip later)

Thin TypeScript port (no new service). Paths suggested:

- Platform: document + optional `packs/pulse-core/v1/indexer.json` endpoints  
- Desk: `src/chain/history.ts` (first consumer)  
- Tip: same interface, Android HTTP client later

```ts
export type HistoryProvider = {
  chainId: 369 | 943;
  /** Native + ERC-20 transfers for address (newest first, pageable). */
  listTransfers(address: `0x${string}`, opts?: { page?: number; offset?: number }): Promise<TransferRow[]>;
  /** Single tx receipt / status for UI after send. */
  getTx(hash: `0x${string}`): Promise<TxStatus | null>;
};

export type TransferRow = {
  hash: `0x${string}`;
  from: `0x${string}`;
  to: `0x${string}`;
  value: string;       // decimal string in token units or wei â€” document per call
  token?: { symbol: string; address: `0x${string}`; decimals: number };
  timestamp: number;   // unix sec
  direction: "in" | "out" | "self";
};

export type TxStatus = {
  hash: `0x${string}`;
  status: "pending" | "success" | "reverted" | "unknown";
  blockNumber?: number;
};
```

**Endpoints (from SYNC4 pack explorers):**

| Chain | UI | API (Blockscout-style) |
|-------|----|-------------------------|
| 369 | https://scan.pulsechain.com | https://api.scan.pulsechain.com |
| 943 | https://scan.v4.testnet.pulsechain.com | confirm in pack / Blockscout docs when wiring |

Typical routes (verify against live OpenAPI before hardcoding):  
`/api/v2/addresses/{address}/transactions` Â· `/api/v2/addresses/{address}/token-transfers` Â· `/api/v2/transactions/{hash}`

## Desk / Tip split

| App | Gate 1 need | Uses |
|-----|-------------|------|
| Desk A1 | Balance + send | viem only (done) |
| Desk A1+ | Tx link after send | explorer URL (done); status poll via adapter when built |
| Desk history UI | Optional before Gate 1 | adapter â†’ PulseScan |
| Tip | Activity / receive confirm | same adapter; no seed in payloads |

## Rejected alternatives

| Option | Why reject now |
|--------|----------------|
| Homegrown log-indexer | Ops + redo; violates prefer-existing-infra |
| Third-party SaaS indexer (paid) | Budget $0 infra; SPOF |
| Rely on Suite backend | Suite gap is the product; donâ€™t depend |
| Tip-only proprietary history | Breaks SYNC / dual-client story |

## Next actions

1. Add `packs/pulse-core/v1/indexer.json` with API base URLs (Desk PR).  
2. Desk: implement `HistoryProvider` against PulseScan v2; smoke one address.  
3. Tip: consume same JSON + interface after TIP1 pack align.  
4. Revisit self-host only if kill_if trips.

## Claim grade

**decided** for Gate 1 path Â· API route details **verify-on-wire** when coding the adapter.
