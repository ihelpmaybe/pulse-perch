# pulse-core pack v1

**PRIORITY #2 / SYNC4.** Shared RPC + token list for Tip + Desk.

Format: Uniswap-style `tokenlist.json` + `rpc.json` (no npm publish required â€” GitHub raw / copy).

## Files

| File | Use |
|------|-----|
| [v1/rpc.json](./v1/rpc.json) | chainId 369 / 943, RPC, explorers, PulseX / ProveX / HEX URLs |
| [v1/tokenlist.json](./v1/tokenlist.json) | PLS, WPLS, HEX, PLSX, INC, bridged USDC (+ inherited USDC flagged) |
| [v1/indexer.json](./v1/indexer.json) | PulseScan API bases â€” see [SYNC7-indexer-decision.md](../../SYNC7-indexer-decision.md) |
| [v1/deeplinks.json](./v1/deeplinks.json) | Seamless deep-links to core + Defi + tools (adopt, donâ€™t rebuild) |
| [v1/watch-registry.schema.json](./v1/watch-registry.schema.json) | SYNC1 watch-only registry JSON Schema |
| [v1/watch-registry.example.json](./v1/watch-registry.example.json) | Golden SYNC1 example |
| [v1/works-on-pulse.json](./v1/works-on-pulse.json) | Creator badge + deep-link copy (Desk) |

## Consume

```ts
// Desk / Tip â€” fetch or vendor-copy these JSON files
import rpc from "./v1/rpc.json";
import tokens from "./v1/tokenlist.json";

const main = rpc.chains.find((c) => c.chainId === 369);
const core = tokens.tokens.filter((t) => t.tags?.includes("core"));
```

Raw (after push):

`https://raw.githubusercontent.com/ihelpmaybe/pulse-trezor-platform/main/packs/pulse-core/v1/tokenlist.json`

## Rules

- Tip and Desk **must not** hardcode a divergent list â€” bump `version` here.
- ProveX: prefer token with `extensions.provex: true` (bridged USDC).
- Addresses: verify on scan.pulsechain.com before production sends.
- See SYNC0 for BIP44; CORE-APPS for product focus.

## Next

Tip TIP3 import (blocked TIP0) Â· Desk history adapter consumes `indexer.json`.
