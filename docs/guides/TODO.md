# TODO — pulse-trezor-guides

> **Agents:** pick work from `starters/open/`, not this table. Mint: `powershell -NoProfile -File scripts/mint-starters.ps1`

Normie docs + funnel for Desk (Trezor HWW / Pulse Perch).

Master: [pulse-trezor ROADMAP § F](https://github.com/ihelpmaybe/pulse-perch-everywhere/blob/main/ROADMAP.md)  
Tests: [TESTING.md](https://github.com/ihelpmaybe/pulse-perch-everywhere/blob/main/TESTING.md)

## TEST — guides (smoke / pen / full)

### Smoke
- [ ] Link checker CI (no 404s to Desk/Tip/Bridge/rescue)
- [ ] Glossary terms match product names
- [x] Index lists every published guide — [INDEX.md](./INDEX.md)

### Pen (copy)
- [ ] Fake-Suite / phishing warnings accurate
- [ ] No “quantum-safe” overclaim
- [ ] Unsigned FW labeled lab-only
- [ ] Seed-handling advice matches Tip pen bar
- [ ] Fiat links clearly third-party

### Full bar
- [ ] Docs for Gate 1–2 journeys match ACCEPTANCE
- [ ] Graphene + Bridge + SYNC guides exist before Gate 2 claim
- [ ] Review pass on each release tag

## G0 — Skeleton
- [x] Private GitHub created
- [ ] Doc format (simple MD or static site)
- [ ] Shared glossary: Tip vs Desk vs Suite vs firmware
- [x] Index page linking all guides — [INDEX.md](./INDEX.md)

## G1 — Custody guides
- [x] PLS on Trezor without MetaMask (→ Desk) — [pls-on-trezor.md](./pls-on-trezor.md)
- [x] Bridge → receive on Trezor address — [bridge-receive.md](./bridge-receive.md)
- [ ] Tip Wallet: install / sideload / backup seed
- [ ] Tip on **GrapheneOS** (sideload / permissions) — parked (Tip out of scope)
- [x] Desk on **Windows / Linux / macOS** — [desk-install.md](./desk-install.md)
- [ ] Mobile↔desktop: pair watch-only (QR) — no seed move
- [ ] Passphrase / hidden wallet (advanced)
- [ ] iOS path when Tip/Desk ships there

## G2 — Device / Connect
- [x] Safe 3 / 5 / 7 notes — thin callout in [suite-connect.md](./suite-connect.md)
- [x] Bridge + Connect version gotchas — [suite-connect.md](./suite-connect.md) (Suite hosts Connect; no separate Bridge)
- [x] “Verify address on device” habit — [suite-connect.md](./suite-connect.md)

## G3 — Product status
- [x] Suite does not support Pulse yet (honest) — [trezor-on-pulse.md](./trezor-on-pulse.md)
- [ ] Link upstream ask when SU4 filed
- [ ] Firmware lab builds are not official Trezor

## G4 — Safety / rescue
- [ ] Bunker register how-to (→ hexican-rescue)
- [ ] Move liquid bag checklist
- [ ] Scam / fake-Suite warnings

## G5 — Funnel
- [ ] Tip download / sideload path — parked (Tip out of scope)
- [x] Desk URL / install path — [desk-install.md](./desk-install.md) · [try-perch.md](./try-perch.md)
- [ ] Cross-links Tip ↔ Desk (“phone vs Trezor”) — parked
- [x] **Suite / Connect** first-run (Suite hosts device; no separate Bridge) — [suite-connect.md](./suite-connect.md)
- [x] **ProveX** fiat↔USDC guide (core app — deep link from Desk) — [provex.md](./provex.md)
- [ ] Support / feedback link (OPS1)

## G6 — Adoption content (see program ADOPTION.md)
- [x] Landing: “Trezor on Pulse” (Suite gap → Desk) — [trezor-on-pulse.md](./trezor-on-pulse.md)
- [x] Bridge → receive on Trezor/Desk guided page — [bridge-receive.md](./bridge-receive.md)
- [ ] Graphene / Obtainium / F-Droid Tip install — parked (Tip out of scope)
- [x] Migrate-from-ETH checklist (same-address risk) — [migrate-from-eth.md](./migrate-from-eth.md)
- [ ] Creator tip kit (EIP-681 QR how-to)
- [ ] CEX withdraw → Desk snippets (top 2–3 exchanges)
- [x] Status page: what works today — [status.md](./status.md)
- [x] “Works on Pulse” badge copy + deep-link examples — [works-on-pulse.md](./works-on-pulse.md) · pack JSON
- [ ] Compare one-pager: MetaMask/Rabby vs Desk

## BONUS — content after Gate 1–2

- [ ] Extra fiat/CEX pages beyond ProveX (BONUS only)
- [ ] Locales: priority second language when Tip/Desk ship strings
- [ ] Ledger-on-Pulse page **only if** BON-Ledger = go
- [ ] Safe/multisig on Pulse power-user note (if BON-Safe)
- [ ] MPC recovery explainer (after MPC2 — no vapor)
- [ ] Distribution posts checklist (Trezor forum / Pulse Discord / Graphene) — free channels
- [ ] Explicit “we don’t build MetaMask/Rabby clones” FAQ line

## Ship order
1. G0 + G1 Tip + G1 Desk thin  
2. G2 + G4  
3. G3 + G5 + G6 as products exist  
4. BONUS content last  
