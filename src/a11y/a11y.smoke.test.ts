/**
 * Contract smoke — proves a11y plumbing is still wired.
 * Not a substitute for NVDA; catches regressions that strip labels/live regions.
 * Human pass: tests/a11y/NVDA-CHECKLIST.md
 */
import { readFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { trapTabKey } from "./focusTrap";

const here = dirname(fileURLToPath(import.meta.url));
const srcRoot = resolve(here, "..");
const repoRoot = resolve(srcRoot, "..");

function src(rel: string) {
  return readFileSync(resolve(srcRoot, rel), "utf8");
}

describe("a11y contract smoke", () => {
  it("PulseTrezor keeps silent reader plumbing", () => {
    const kernel = src("PulseTrezor.tsx");
    const face = src("ui/PulseDeskShell.tsx");
    const status = src("ui/deskStatus.tsx");
    expect(face).toMatch(/aria-live="polite"/);
    expect(face).toMatch(/role="alert"/);
    expect(kernel).toMatch(/trapTabKey/);
    expect(kernel).toMatch(/settingsBtnRef/);
    expect(face).toMatch(/TopStrip/);
    const strip = src("ui/TopStrip.tsx");
    expect(strip).toMatch(/Copied address \$\{activeAddress\}/);
    expect(strip).toMatch(/addressHidden|Address hidden/);
    expect(src("i18n/en.ts")).toMatch(/addressHidden:\s*"Address hidden"/);
    expect(kernel).toMatch(/privacyHide/);
    expect(face).toMatch(/role="tabpanel"/);
    expect(face).toMatch(/aria-controls="perch-panel-send"/);
    expect(status).toMatch(/role="status"/);
  });

  it("First-run lives in FAQ; Suite Allow stays on the face", () => {
    const kernel = src("PulseTrezor.tsx");
    const shell = src("ui/PulseDeskShell.tsx");
    expect(kernel).not.toMatch(/FirstRunStrip/);
    expect(shell).toMatch(/FaqModal/);
    const faq = src("ui/FaqModal.tsx");
    expect(faq).toMatch(/How do I start/);
    expect(faq).toMatch(/phone home|track me/i);
    expect(faq).toMatch(/seed ever/i);
    expect(src("ui/SettingsModal.tsx")).toMatch(/no phone-home/i);
    const face = src("ui/DeviceConnectFace.tsx");
    expect(face).toMatch(/suiteAllowTitle/);
    expect(face).toMatch(/suite-allow-callout/);
    const en = src("i18n/en.ts");
    expect(en).toMatch(/startConnection/);
    expect(en).toMatch(/stopWaiting/);
    expect(en).toMatch(/disconnect/);
    expect(en).toMatch(/stakesClearSign/);
  });

  it("WcPanel names session / sign prompts", () => {
    const t = src("wc/WcPanelBody.tsx");
    expect(t).toMatch(/aria-label=\{`Drop session/);
    expect(t).toMatch(/Session request from/);
    expect(t).toMatch(/role="region"/);
  });

  it("sr-only stylesheet exists", () => {
    expect(src("styles/tokens-shell.css")).toMatch(/\.sr-only\s*\{/);
  });

  it("NVDA checklist is filed next to Gate docs", () => {
    expect(
      existsSync(resolve(repoRoot, "tests/a11y/NVDA-CHECKLIST.md")),
    ).toBe(true);
  });

  it("trapTabKey ignores non-Tab", () => {
    const rootEl = { querySelectorAll: () => [] } as unknown as HTMLElement;
    let prevented = false;
    trapTabKey(
      {
        key: "Escape",
        preventDefault: () => {
          prevented = true;
        },
      } as unknown as KeyboardEvent,
      rootEl,
    );
    expect(prevented).toBe(false);
  });
});
