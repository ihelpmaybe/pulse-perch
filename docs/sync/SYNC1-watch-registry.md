# SYNC1 â€” Watch-only registry (Tip â†” Desk)

**Status:** done (schema + Desk import/export align). PRIORITY #12.  
**Never:** mnemonic, seed, xprv, privateKey, passphrase in this document.

---

## One sentence

Tip and Desk exchange a **public address list** (JSON file now; QR in SYNC2) so either side can **watch** the same Pulse bag â€” keys never move.

---

## Document

| Field | Required | Notes |
|-------|----------|--------|
| `kind` | yes | `"pulse-watch-registry"` |
| `version` | yes | `1` |
| `schemeId` | yes | Default `pqq-metamask-bip44-v1` (SYNC0) |
| `chainId` | yes | Primary `369`; lab may use `943` |
| `walletFingerprint` | yes | Non-secret id, e.g. `trezor:<deviceId>`, `tip:<softId>`, `watch` |
| `highestIndexSeen` | yes | Max account index in file (âˆ’1 if empty) |
| `exportedAt` | yes | ISO-8601 |
| `accounts` | yes | Array (may be empty only if `addressBook` has rows) |
| `addressBook` | no | `[{ address, label }]` |
| `watch` | no | Primary watch `{ address, index?, derivationPath? }` |
| `notes` | no | Free text â€” still scanned for secrets |

### Account row

| Field | Required | Notes |
|-------|----------|--------|
| `address` | yes | Checksum or lower `0x` Â· 20 bytes |
| `index` | yes* | BIP44 address index (`â€¦/0/{index}`) |
| `derivationPath` | yes* | Full path, e.g. `m/44'/60'/0'/0/0` |
| `schemeId` | no | Defaults to document `schemeId` |
| `label` | no | UI label |

\*Legacy Desk exports may send `derivationIndex` instead of `index` and `path` instead of `derivationPath`. Importers **must** accept both.

---

## Forbidden (reject whole file)

Any key or string value matching (case-insensitive):  
`mnemonic`, `seed`, `privateKey`, `private_key`, `privkey`, `xprv`, `xpriv`, `extendedPrivateKey`, `passphrase`, `bip39`, `secret_key`, `secretKey`.

Also reject bare 12â€“24 English-word blobs (mnemonic paste).

---

## Compatibility

| `kind` | Treatment |
|--------|-----------|
| `pulse-watch-registry` | Canonical SYNC1 |
| `pulse-perch-watch` | Legacy Desk â€” map into SYNC1 on import |
| pqq-wallet `version:1` + `records[]` | Optional later; Tip/Desk v1 does not require stake records |

---

## Files

| Path | Role |
|------|------|
| [packs/pulse-core/v1/watch-registry.schema.json](./packs/pulse-core/v1/watch-registry.schema.json) | JSON Schema |
| [packs/pulse-core/v1/watch-registry.example.json](./packs/pulse-core/v1/watch-registry.example.json) | Golden example |
| Desk `src/chain/watchImport.ts` | Parse + reject secrets |
| Desk export | Emits SYNC1 `kind` |

---

## Done criteria

- [x] Spec + schema + example in `pulse-trezor-platform`
- [x] Desk export/import aligned (legacy still accepted)
- [ ] Tip import/export (TIP3 / Tip TODO) â€” next after this schema
- [ ] SYNC2 QR / deep-link wrapping this JSON

**Default pair pitch (unchanged from SYNC0):** share a watch list â€” Tip seed stays on phone; Trezor keys stay on device.
