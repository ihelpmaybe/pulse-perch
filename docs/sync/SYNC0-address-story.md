# SYNC0 â€” Address / BIP44 story (Tip â†” Desk â†” Trezor)

**Status:** done (spec). PRIORITY #1.  
**Core apps:** PulseChain accounts for HEX / PulseX / ProveX.  
**Never:** sync seeds between Tip and Trezor.

---

## One sentence

Tip and Desk can **watch the same public addresses**; they only share keys if the user **intentionally** used the same seed on Tip that lives on the Trezor â€” which is rare and must not be assumed in product copy.

---

## Standard path (default everywhere)

```text
m/44'/60'/0'/0/{index}
```

| Product language | Path | Notes |
|------------------|------|--------|
| Tip â€œAccountâ€� / first address | `â€¦/0'/0/0` | Soft seed on phone |
| Trezor / MetaMask â€œAccount 1â€� | `â€¦/0'/0/0` | Same *formula*; different seed â‡’ different addr |
| Account 2, 3, â€¦ | `â€¦/0'/0/1`, `â€¦/0'/0/2`, â€¦ | Persist full `derivationPath` |

Scheme id (align with pqq-wallet): `pqq-metamask-bip44-v1`.

Optional HEX stake isolation (Desk C / advanced only):

```text
m/44'/60'/1'/0/{index}   â†’ scheme `pqq-stake-isolated-v1`
```

Always store **`derivationPath` + `address` + `index` + `schemeId` + `chainId` (369)** â€” never index alone.

---

## Three user stories (copy must match)

1. **Tip-only** â€” Soft wallet. Desk can import a **watch-only** list of Tipâ€™s addresses (SYNC1 later). No Trezor required.
2. **Trezor-only** â€” Desk + Connect. Tip can watch those addresses if user exports registry from Desk (no seed on phone).
3. **Same seed on Tip and Trezor** (advanced, uncommon) â€” Addresses match. Product may say â€œsame seed â‡’ same receive addressâ€� **only** in an advanced FAQ â€” never as the default Tipâ†”Desk pair pitch.

**Default pair pitch:** â€œShare a watch list â€” your Tip seed stays on the phone; Trezor keys stay on the device.â€�

---

## Chain

- **Primary:** PulseChain `chainId: 369`
- **Test:** `943` (Testnet V4) when smoking
- Same BIP44 path is used on ETH too â€” **warn**: one leaked soft key / one ETH drain path can affect Pulse if the seed is reused. Surface in receive/backup copy.

---

## What SYNC will carry later (not seed)

| Field | SYNC1+ |
|-------|--------|
| `schemeId`, `derivationPath`, `index`, `address` | yes |
| `chainId`, labels, highestIndexSeen | yes |
| wallet fingerprint (non-secret id) | yes |
| mnemonic / xprv / privateKey | **reject** (fuzz/pen) |

---

## Desk vs Tip defaults

| | Desk | Tip |
|--|------|-----|
| Signer | Trezor via Connect | Soft keystore |
| Default path | `m/44'/60'/0'/0/0` | same formula |
| Core loop | PLS + HEX + PulseX + ProveX USDC | same |
| Watch-only | After disconnect / Tip import | After Desk export |

---

## Done criteria (this PRIORITY)

- [x] Spec committed in `pulse-trezor-platform`
- [x] Tip â‰  Trezor seed assumption stated
- [x] Path + scheme ids named for SYNC4/SYNC1 implementers

**Next:** PRIORITY #2 â€” SYNC4 token+RPC JSON stub (HEX, PLSX, INC, USDC, 369).
