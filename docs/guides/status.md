# What works today — Pulse Perch

**Updated:** 2026-11-23  
**Product:** Pulse Perch Everywhere (Desk) — PulseChain wallet face for Trezor. Suite is the device host; Perch is the Pulse UI.

Shareable one-liner: **Suite doesn’t list Pulse yet — use Pulse Perch Everywhere + Suite + Trezor.**

---

## Works now

| Job | How |
|-----|-----|
| Connect Trezor | Suite open → Perch **Connect** → Allow in Suite → confirm address on device |
| Pulse bag / balances | Chain **369** · Load full bag |
| Send PLS / tokens | Send tab · clear-sign · confirm on Trezor |
| Approve / revoke | Approvals tab |
| PulseX / HEX / ProveX / Bridge sites | **Sites** (WalletConnect) or Apps deep links |
| In-desk PulseX quote → sign | Swap tab (convenience) |
| Watch-only / share addresses | Settings → export JSON or **Pair watch list** QR |
| Lab / cheap smoke | Testnet **943** |

Evidence: Gate 1 desk slice + live testnet approve (2026-11-23).

---

## Soft / not claiming yet

| Item | Note |
|------|------|
| Mainnet WalletConnect spend | Needs PLS dust on 369 — not smoked with real spend this pass |
| Chrome Web Store extension | Lab MV3 exists; store listing later |
| Official Suite Pulse network | Trezor product gap — [gap map](../SUITE-GAP-MAP.md) |
| Rescue bunker on-chain | Contract in repo (R0); **not deployed** yet |
| Desktop OS packs | PWA install in Settings; Win/Lin/Mac native installers later |

## Wallet face depth (desk)

| Job | Status |
|-----|--------|
| Gas speed + advanced fees + nonce | Live |
| Stuck tx speed-up / cancel | Live (Send + Activity pending) |
| DeFi clear-sign (Permit / 712 fields) | Live — deeper field strip |
| Activity history (native + tokens) | Live — PulseScan merge + load more |
| Custom contract call | Live — Send power tool + Apps card |
| Buy/sell fiat | ProveX pointer (Apps) — not in-app custody |
| Quick swap | Live — Swap tab / Apps card → PulseX V2 |

---

## Not our product

- Fake “official Trezor Suite for Pulse”
- Custodial / seed-in-browser unlock
- Building Perch *for* a single third-party claim contract

---

## Start here

1. [Suite + Connect](./suite-connect.md) — device link first  
2. [Try Perch](./try-perch.md) / [Install Desk](./desk-install.md)  
3. [PLS on Trezor (no MetaMask)](./pls-on-trezor.md)  
4. [Trezor on Pulse](./trezor-on-pulse.md)  
5. [Bridge → receive on Desk](./bridge-receive.md)  
6. [ProveX + bridged USDC](./provex.md)  
7. [Migrate from ETH](./migrate-from-eth.md)  
8. [Works on Pulse badge](./works-on-pulse.md)  
9. [Uninstall MetaMask for Pulse](../UNINSTALL-METAMASK-FOR-PULSE.md)
