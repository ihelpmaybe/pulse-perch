# Bridge → receive on Pulse Perch

Move value from Ethereum (or other supported Bridge routes) onto **PulseChain**, onto an address your Trezor controls — without MetaMask as the daily driver.

**Bridge site:** [bridge.pulsechain.com](https://bridge.pulsechain.com) (third-party / official Pulse Bridge — Perch does not custody the bridge).

---

## Before you bridge

1. Open **Trezor Suite** and unlock the device.
2. Open **Pulse Perch** → **Connect** → Allow in Suite → confirm the address on the device.
3. Copy your Perch receive address (Receive QR / EIP-681, or the address on the face).  
   **Verify it matches Suite / the device** before you paste it anywhere.
4. Stay on **PulseChain (369)** in Perch after the bridge completes (not testnet).

---

## Bridge flow (ETH → Pulse)

1. Open [bridge.pulsechain.com](https://bridge.pulsechain.com).
2. Connect a wallet that holds the ETH-side bag you’re moving (often MetaMask **just for this hop** — that’s fine; Perch takes over on Pulse).
3. Choose the asset and amount.
4. Destination: paste your **Perch / Trezor** Pulse address (the one you verified on device).
5. Confirm the Bridge UI carefully (asset, amount, destination).
6. Wait for the bridge to finish (times vary — don’t spam retries).
7. In Perch: **Refresh** / Load full bag on **369**. Confirm balances.

Optional: open [scan.pulsechain.com](https://scan.pulsechain.com) and check the address.

---

## After it lands

- Prefer **exact** token approvals when you use DEXes.
- For dollar-linked ProveX flows, use **bridged USDC** — see [ProveX guide](./provex.md).
- You can uninstall or ignore MetaMask for day-to-day Pulse once the bag is on Perch — [uninstall guide](../UNINSTALL-METAMASK-FOR-PULSE.md).

---

## Safety

- Wrong destination address = lost funds. Device screen wins.
- Bridge is not Perch — phishing copies exist; use the official URL from Perch **Apps** / this guide.
- Perch never asks for a seed.
