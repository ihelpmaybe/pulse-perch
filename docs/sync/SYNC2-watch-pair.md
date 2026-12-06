# SYNC2 â€” Watch pair (QR / deep link)

**Status:** done (spec + Desk encode/decode UI). PRIORITY #15.  
**Payload:** SYNC1 `pulse-watch-registry` (never seed).  
**Tip app wire:** blocked until Tip source path (TIP0) â€” Desk can pair Deskâ†”Desk / fileâ†”QR now.

---

## One sentence

Share a watch list via **QR or `web+pulseperch://sync/â€¦` link** â€” same addresses on both sides; keys stay put.

---

## URI forms

| Form | Example |
|------|---------|
| Custom scheme | `web+pulseperch://sync/v1/<base64url>` |
| Desk query | `https://â€¦/desk/?sync=v1.<base64url>` (or `http://127.0.0.1:5174/?sync=â€¦`) |

`<base64url>` = UTF-8 JSON of a **compact** SYNC1 document (no pretty-print; optional fields dropped).

### Compact rules (QR size)

- Keep `kind`, `version`, `schemeId`, `chainId`, `walletFingerprint`, `highestIndexSeen`, `exportedAt`, `accounts`
- Drop empty `addressBook` / `notes` when encoding for QR
- Cap **12** accounts in a QR payload (file export still unlimited)

---

## Forbidden

Same as SYNC1 â€” reject mnemonic / xprv / privateKey anywhere in decoded JSON.

---

## Desk

- Settings: **Pair QR** shows encode of current registry; paste URI / scan-file import
- Boot: `?sync=` or `web+pulseperch://sync/â€¦` â†’ import watch + toast

## Tip

- When Android tree returns: same URI parser + camera scan (TIP3)

---

## Done criteria

- [x] Spec in platform
- [x] Desk encode/decode + Settings Pair QR
- [ ] Tip camera / share sheet (blocked TIP0)
- [ ] Live Tipâ†”Desk smoke when Tip source exists
