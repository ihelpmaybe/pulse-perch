<!-- Folded from private pulse-trezor-suite (study notes only; no Suite source). -->

# Suite Pulse gap map (SU1â€“SU2)

**Status:** filled from **public** sources 2026-11-23 Â· no private Suite redistribute.  
**User path today:** [Trezor on Pulse](./guides/trezor-on-pulse.md) → Pulse Perch + Suite as Connect host.

Claim grades: **verified** = primary URL this pass Â· **inferred** = mechanism from docs Â· **open** = needs private spike (SU3).

---

## Known (external) â€” verified

| Fact | Source |
|------|--------|
| Suite **does not** support PulseChain | [trezor.io/coins/wallet/pulsechain](https://trezor.io/coins/wallet/pulsechain) â€” Suite unavailable; lists MetaMask / Rabby + Safe 3/5/7 |
| Firmware knows Pulse `chain_id` **369** / shortcut **PLS** | [trezor-firmware `networks.py`](https://github.com/trezor/trezor-firmware/blob/1979bcc/core/src/apps/ethereum/networks.py) |
| Connect/Suite coin defs are **owned in Suite** (`coins-eth.json`), not auto-synced from firmware | [supported-coins.md](https://docs.trezor.io/trezor-suite/packages/connect/supported-coins.html) |
| Staff: Pulse HEX / PLS not native in Suite â€” use 3rd party | [forum.trezor.io](https://forum.trezor.io/t/hex-and-pls-tokens/13202) (2023, still matches marketing) |

---

## Checklist (public tree â€” no private checkout required)

| Check | Result | Notes | Grade |
|-------|--------|-------|-------|
| Pulse row in `packages/connect-data/files/coins-eth.json`? | **No** | `develop` raw fetch 2026-11-23: ETH, OP, AVAX, BSC, ETC, POL, HYPE, RHC, BASE, Hoodi, ARB, Sepolia, Arcâ€¦ â€” **no `chain_id` 369 / PLS** | verified |
| Suite Networks / `networkConfig` include Pulse? | **No** | Public `networkConfig.ts` lists eth/pol/bsc/base/arb/â€¦ â€” no Pulse symbol | verified |
| ETH backend / Blockbook for 369? | **None in Suite** | Supported EVM nets use `blockchain_link.type: blockbook` (or `evm-rpc`) on **trezor.io** hosts. No Pulse Blockbook URL in `coins-eth.json`. Custom node UI only applies to networks **already** in Suite | verified + inferred |
| Token metadata path for Pulse HEX? | **N/A until network exists** | Suite token defs ride on enabled EVM networks; Pulse HEX stays Connect-sign / Desk clear-sign | inferred |
| Mobile Suite same gap? | **Yes (marketing)** | Same Pulse coin page; no Suite Pulse path called out for mobile either | verified (product page) Â· mobile UI deep dive open |

Raw coins file checked:  
`https://raw.githubusercontent.com/trezor/trezor-suite/develop/packages/connect-data/files/coins-eth.json`

---

## Backend (SU2) â€” how Suite loads EVM bag

| Layer | What it does | Pulse implication |
|-------|----------------|-------------------|
| `coins-eth.json` | Declares chain + `blockchain_link` | Must add Pulse row first |
| Blockbook (default for most EVM) | Balances / history / tx help | Needs a Pulse Blockbook (Trezor-hosted or external) **and** Suite wiring |
| `evm-rpc` option | Some newer nets (e.g. Arc) | Possible lighter path â€” **open** whether Suite accepts RPC-only for a new L1 |
| Settings â†’ Networks â†’ custom backend | User Blockbook URL | Only after the network exists in the enable list |

**Hard part for upstream:** not firmware signing â€” **indexer + Suite network enable**. Desk already uses public Pulse RPC + PulseScan; Suite would need its own approved backend story.

---

## What Desk must cover until Suite lands (SU5 draft)

| Feature | Suite today | Desk (Pulse Perch) |
|---------|-------------|---------------------|
| Pulse bag / balances | No | Yes |
| Send PLS / ERC-20 | No | Yes |
| Approve / revoke | No | Yes |
| dApp / WC | No (for Pulse) | Sites |
| Device unlock / FW / passphrase | Suite | Suite (host) |
| â€œOfficialâ€� Pulse in Suite UI | Missing | Not our job to fake |

---

## Upstream ask (SU4 draft)

**Title:** Enable PulseChain (chain id 369) in Trezor Suite  

**Body:**

1. Firmware already recognizes PulseChain (`chain_id` 369, shortcut PLS).
2. `packages/connect-data/files/coins-eth.json` has **no** Pulse row on current `develop` â€” Connect/Suite coin ownership is local to the Suite monorepo (firmware sync retired).
3. Users are told to use MetaMask/Rabby; that keeps keys on Trezor but forces a soft-wallet UI for Pulse.
4. Request: Pulse entry in `coins-eth.json` + Networks enable + Blockbook (or documented `evm-rpc`) for 369.
5. We can help with token list (HEX / PLSX / INC / bridged USDC) and Safe 3/5/7 smoke via **Pulse Perch** (Connect 10 host) â€” we will **not** redistribute Suite.

**Do not file** until owner okays public ask (SU4 checkbox).

---

## Still open (SU3 lab â€” optional)

- Private enable Pulse in a **local** Suite build: what breaks first (backend vs tokens vs send).
- Exact package names for coin-definition / token pipelines beyond `connect-data` + `networkConfig`.
- Whether Trezor would accept community Blockbook vs insisting on trezor.io hosts.

**Non-goals unchanged:** no public Suite fork, no â€œTrezor Suite for Pulseâ€� branding on Desk.
