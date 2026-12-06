# PLS on Trezor — without MetaMask

Hold and move PulseChain value with a **real Trezor**. Suite keeps the device link; **Pulse Perch** is the Pulse wallet face. MetaMask is optional for one-off hops (e.g. ETH-side Bridge), not the daily driver.

---

## Setup once

1. [Suite + Connect](./suite-connect.md) — Suite open, Perch **Connect**, address matches device.
2. In Perch switch to **PulseChain (369)** for real PLS (leave **943** for practice).
3. **Load full bag** / refresh so balances show.

---

## Receive PLS (or tokens)

1. Open **Receive** (or copy the address on the face).
2. Prefer verifying the address on the **Trezor screen** before you paste it into an exchange, Bridge, or chat.
3. Send a **small test** first when the amount matters.
4. Refresh the bag in Perch; optional check on [scan.pulsechain.com](https://scan.pulsechain.com).

Coming from Ethereum? Use the Pulse Bridge into that same address — [Bridge → receive](./bridge-receive.md).

---

## Send / approve / dapps

| Job | Where |
|-----|--------|
| Send PLS or tokens | Perch **Send** → confirm on Trezor |
| Token approvals | **Approvals** (prefer exact amounts) |
| PulseX / HEX / ProveX / etc. | **Sites** (WalletConnect) or Apps links → every sign on device |
| Quick PulseX quote | **Swap** tab (still confirms on Trezor) |

Never paste the HEX **contract** as a normal send recipient — funds can lock forever. Stake via HEX / Stakes, not a plain send.

---

## What you do *not* do

- Type a seed into Perch, a website, or a “Trezor update” page.
- Trust a fake “official Suite for Pulse” download.
- Skip reading the Trezor screen on Spend / Approve / Permit.

---

## More

- [Try Perch](./try-perch.md) · [Trezor on Pulse](./trezor-on-pulse.md) · [ProveX](./provex.md) · [Migrate from ETH](./migrate-from-eth.md)
