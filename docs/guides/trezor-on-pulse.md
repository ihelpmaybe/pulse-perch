# Trezor on Pulse

**Official Trezor Suite does not support PulseChain yet.**  
That is not a rumor — Trezor still points people at MetaMask or Rabby for Pulse. Your device can still hold Pulse keys; Suite just does not show the Pulse bag or send Pulse txs for you.

**Pulse Perch (Desk)** is the honest path: Suite stays the bridge to the device; Perch is the Pulse wallet face.

---

## What works today

| You want | Use |
|----------|-----|
| See Pulse bag / balances | Pulse Perch + Suite + Trezor |
| Send PLS / tokens on Pulse | Perch → Sign on Trezor |
| Approve / revoke spenders | Perch → Approvals |
| Use PulseX, HEX, ProveX, etc. | Perch → Sites (WalletConnect) → confirm on Trezor |
| Manage device / firmware / passphrase | **Trezor Suite** (as usual) |

Chain: **PulseChain 369**. Lab/test: 943.

---

## Why Suite is missing

- Firmware already knows Pulse (`chain_id` 369).
- Suite’s Networks / coin list / backend for Pulse are not shipped.
- Until Trezor turns that on, Suite alone cannot replace a Pulse wallet.

We do **not** ship a fake “official Suite for Pulse.” That would look like a scam and break Trezor’s rules.

Details for maintainers: [Suite gap map](../SUITE-GAP-MAP.md) (public `coins-eth.json` has no Pulse row; firmware already knows 369).

---

## First-run

Full device link: **[Suite + Connect](./suite-connect.md)**. Clone → run: **[Try Perch](./try-perch.md)** / desk [TRY.md](https://github.com/ihelpmaybe/pulse-perch-everywhere/blob/main/TRY.md). Custody without MetaMask: **[PLS on Trezor](./pls-on-trezor.md)**.

1. Install / open **Trezor Suite** (Desktop preferred).
2. Unlock your Trezor in Suite.
3. Open **Pulse Perch** (desk / PWA) — [Install Desk](./desk-install.md).
4. Click **Connect** → **Allow** Pulse Perch in Suite → confirm the address on the device.
5. Load your bag on **PulseChain**. Prefer exact amounts when approving spenders.
6. For dapps: **Sites** → paste the WalletConnect URI → read clear-sign → confirm on Trezor.

More: [Uninstall MetaMask for Pulse](../UNINSTALL-METAMASK-FOR-PULSE.md).

---

## Safety (short)

- Keys stay on the Trezor. Perch never asks for a seed.
- Read the Trezor screen. Clear-sign on Perch is a helper, not a substitute.
- If Perch says Suite is down, open Suite — do not use a “bypass” unlock.
- Prefer **bridged USDC** for ProveX, not lookalike fork stables.

---

## Status line (shareable)

> Trezor works on Pulse today via **Pulse Perch** + Suite. Suite itself does not list Pulse yet — that is a Trezor product gap, not a broken device.

When Suite adds Pulse, this page will say so. Until then: **Suite for the device, Perch for Pulse.**
