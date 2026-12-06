# Migrate from Ethereum → Pulse (Trezor / Perch)

You are moving a bag (or part of it) from **Ethereum** onto **PulseChain**, into an address your **Trezor** controls via **Pulse Perch**.

This is a checklist — not a promise that every token bridges cleanly.

---

## Same-address risk (read this)

The BIP44 path `m/44'/60'/0'/0/0` is the same *formula* on ETH and Pulse.

- If you use the **same seed** on a soft wallet and on the Trezor, **Account 1** can be the **same address** on both chains.
- That is convenient and dangerous: a leak or drain on ETH can hit the same key that holds Pulse.
- **Default advice:** treat ETH soft wallets and Trezor Pulse as separate stories unless you *intentionally* reuse a seed (advanced, uncommon).

Perch + Suite show the Trezor address. Verify it on the device before you bridge or send.

---

## Checklist

### 1. Desk ready
- [ ] Trezor Suite open, device unlocked  
- [ ] Pulse Perch **Connect** → Allow → address matches device  
- [ ] Network = **PulseChain (369)** (not testnet)  
- [ ] Copy receive address / EIP-681 from Perch  

### 2. Decide what moves
- [ ] List assets you’ll bridge or sell-and-rebuy on Pulse  
- [ ] Note tokens that **don’t** bridge — plan may be sell on ETH → bridge stables/ETH → buy on Pulse  
- [ ] Keep a little ETH for gas on the ETH side  

### 3. Bridge hop
- [ ] Use [Bridge → receive](./bridge-receive.md) with the **verified** Perch address  
- [ ] Prefer official [bridge.pulsechain.com](https://bridge.pulsechain.com)  
- [ ] Wait for completion; refresh Perch bag  

### 4. Dollar corridor (optional)
- [ ] For ProveX / dollar-linked flows, hold **bridged USDC** only — [ProveX guide](./provex.md)  
- [ ] Do **not** treat inherited fork “USDC” as $1  

### 5. Clean up approvals
- [ ] On ETH: revoke old MetaMask approvals you don’t need (separate from Perch)  
- [ ] On Pulse: Perch → Approvals → scan / revoke after DEX use  

### 6. Day-to-day
- [ ] Use Perch + Suite for Pulse (send, approve, Sites)  
- [ ] Optional: [Uninstall MetaMask for Pulse](../UNINSTALL-METAMASK-FOR-PULSE.md) when you’re done needing it for ETH/Bridge  

---

## What this is not

- Not a full tax / accounting guide  
- Not “one click migrate every NFT and LP”  
- Not a soft-wallet seed import into Perch (never)

---

## Related

- [What works today](./status.md)  
- [Trezor on Pulse](./trezor-on-pulse.md)
