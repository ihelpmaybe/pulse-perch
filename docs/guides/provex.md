# ProveX on Pulse Perch

ProveX is the **dollar-linked** corridor on Pulse (fiat ↔ USDC style flows). Perch does not run ProveX inside the wallet — you open the site and sign with Trezor via **Sites** or your usual Connect path.

**App:** [app.provex.com](https://app.provex.com) · **Site:** [provex.com](https://provex.com)

---

## Bridged USDC only

On Pulse there is more than one “USDC” ticker.

| Token | Address | Use for ProveX? |
|-------|---------|-----------------|
| **Bridged USDC** (from Ethereum) | `0x15D38573d2feeb82e7ad5187aB8c1D52810B1f07` | **Yes** |
| Inherited / fork “USDC” (pUSDC-style) | `0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48` | **No** — not the dollar-linked ProveX asset |

Perch’s bag tags bridged USDC for ProveX. Always check the contract on [PulseScan](https://scan.pulsechain.com) if unsure.

---

## Typical path

1. Suite + Perch **Connect** (address verified on device).
2. Hold **bridged USDC** on Pulse (bridge from ETH if needed — [Bridge → receive](./bridge-receive.md)).
3. Open ProveX from Perch **Apps** or [app.provex.com](https://app.provex.com).
4. Connect with **WalletConnect** → paste `wc:…` into Perch **Sites** (or follow Perch’s pair flow).
5. Read Perch clear-sign + **Trezor screen** before Confirm.
6. Prefer exact approvals; revoke when done (Perch → Approvals).

---

## Honest limits

- ProveX is a **third-party** app. Perch does not custody fiat or ProveX escrow.
- Fees, KYC, and product rules are ProveX’s — read their UI.
- If Suite is down, fix Suite first; don’t use a bypass unlock.

---

## Related

- [What works today](./status.md)  
- [Trezor on Pulse](./trezor-on-pulse.md)
