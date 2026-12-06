# Suite + Connect (first run)

Pulse Perch Everywhere talks to your Trezor through **Trezor Suite** (Connect). You do **not** install a separate “Trezor Bridge” app for modern Suite desktop — Suite hosts the device link.

**Need:** Trezor Suite (desktop), unlocked Trezor, Perch open.

---

## 1. Install Suite

1. Get Suite from **[trezor.io/start](https://trezor.io/start)** (or the download page Suite itself links).  
   Prefer the **desktop** app over web-only for this flow.
2. Install and open Suite. Plug in the Trezor (or pair if wireless model).
3. Unlock the device in Suite (PIN / passphrase if you use one).

Leave Suite **running** while you use Perch. Closing Suite breaks Connect.

---

## 2. Open Perch

- **Dev / try:** clone the desk → `npm run setup` → `npm run dev` → [http://127.0.0.1:5174/](http://127.0.0.1:5174/) — see [Try Perch](./try-perch.md).
- **Installed later:** PWA from Settings in Perch, or a packaged build when published.

Lab default is **Pulse testnet (943)**. Switch to **PulseChain (369)** only when you mean real funds.

---

## 3. Connect

1. In Perch hit **Connect** (or **Load accounts**).
2. Look at **Suite** — Allow / confirm the request (it may be on another monitor or behind windows).
3. On the **Trezor screen**, confirm the address matches what Perch shows.
4. Done when Perch shows your account(s).

If it times out: Suite open + device unlocked → Connect again. Use **Cancel** in Perch if you’re stuck mid-prompt.

---

## 4. Habit: verify on device

Before you bridge, receive, or tell someone an address:

1. Show the address in Perch.
2. Export / display it through Suite / Connect so the **device** shows it.
3. Match character-by-character. Browser UI can lie; the Trezor screen cannot.

---

## Gotchas

| Symptom | Likely fix |
|---------|------------|
| Connect hangs | Suite not open, device locked, or Allow pending on another screen |
| “Suite down” / cancel | Unlock Trezor, reopen Suite, Connect again |
| Wrong network bag | Lab = 943; real Pulse = **369** |
| Sites won’t pair | Free Reown project id in Sites settings (see FAQ **?** in Perch) |
| Old Bridge-only installs | Uninstall legacy standalone Bridge if Suite desktop is already running — one host is enough |

Safe 3 / 5 / 7: same flow. Passphrase / hidden wallets: unlock the right wallet in Suite first, then Connect.

---

## Next

- [PLS on Trezor (no MetaMask)](./pls-on-trezor.md)  
- [Bridge → receive on Pulse](./bridge-receive.md)  
- [What works today](./status.md)
