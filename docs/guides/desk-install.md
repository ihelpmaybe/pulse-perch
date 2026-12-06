# Install Pulse Perch (Desk)

Perch is a web desk that talks to **Trezor Suite**. Same steps on **Windows, Linux, and macOS** — Node + browser + Suite.

---

## What you need

- Node **20+**
- Git
- **Trezor Suite** desktop ([suite-connect](./suite-connect.md))
- A Chromium or Firefox browser (Chrome / Edge / Brave fine)

---

## Run from source (today’s path)

```bash
git clone https://github.com/ihelpmaybe/pulse-perch-everywhere.git
cd pulse-trezor
cp .env.example .env.local   # optional — Sites / Reown
npm run setup
npm run dev
```

Open **http://127.0.0.1:5174/**

Then: Suite unlocked → Perch **Connect** → confirm address on device → [Try Perch](./try-perch.md).

---

## PWA (home-screen install)

With the desk running (or a hosted build later):

1. Connect once so you trust the origin.
2. Perch **Settings** → install / Add to Home Screen (browser prompt), or use the browser’s install icon.
3. Open the installed app next time — Suite must still be running for Connect.

Native Win / Lin / Mac installers are **not** shipped yet. PWA + `npm run dev` are the real paths.

---

## Optional lab Chrome extension

Sideload only — not Chrome Web Store yet. Zip + SHA256 on [desk Releases](https://github.com/ihelpmaybe/pulse-perch-everywhere/releases). Prefer **Sites** (WalletConnect) when the dapp supports it.

---

## OS notes

| OS | Note |
|----|------|
| Windows | Suite + Edge/Chrome; keep Suite Allow windows visible |
| macOS | Same; grant USB/HID if the OS prompts for Suite |
| Linux | udev rules usually come with Suite; unlock device before Connect |

Phone Tip / Graphene paths are a **different** product lane — not this desk guide.
