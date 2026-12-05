/**
 * Boot deep links: sync payload + WalletConnect URI into desk state.
 */
import { useEffect } from "react";
import type { Address } from "viem";
import type { DeskChainId } from "../chain/client";
import { decodeSyncPayload } from "../chain/syncPair";
import { saveWatch } from "../ui/deskStorage";

type WatchSess = {
  address: Address;
  derivationIndex: number;
  derivationPath: string;
  deviceId: string;
};

type Opts = {
  chainId: DeskChainId;
  setWatch: (s: WatchSess) => void;
  refreshBalances: (addr: Address, cid: DeskChainId) => void | Promise<void>;
  setErr: (msg: string | null) => void;
  setDeepWcUri: (uri: string | null) => void;
  setActionTab: (tab: "send" | "swap" | "approve" | "apps") => void;
};

export function useDeskDeepLink({
  chainId,
  setWatch,
  refreshBalances,
  setErr,
  setDeepWcUri,
  setActionTab,
}: Opts) {
  useEffect(() => {
    try {
      const q = new URLSearchParams(window.location.search);
      const syncParam = q.get("sync");
      const applySyncBoot = (payload: string) => {
        const dec = decodeSyncPayload(payload);
        if (dec.ok && dec.import.accounts[0]) {
          const a = dec.import.accounts[0];
          const idx = a.derivationIndex ?? 0;
          const sess = {
            address: a.address,
            derivationIndex: idx,
            derivationPath: a.derivationPath || `m/44'/60'/0'/0/${idx}`,
            deviceId: "imported-watch",
          };
          setWatch(sess);
          saveWatch(sess);
          void refreshBalances(a.address, chainId);
          return true;
        }
        if (!dec.ok) setErr(dec.error);
        return false;
      };
      if (syncParam) {
        applySyncBoot(
          syncParam.startsWith("v1.") || syncParam.startsWith("{")
            ? syncParam
            : `v1.${syncParam}`,
        );
      } else if (/web\+pulseperch:\/\/sync\/v1\//i.test(window.location.href)) {
        const href = window.location.href;
        const m = href.match(/web\+pulseperch:\/\/sync\/v1\/[A-Za-z0-9_-]+/i);
        if (m) applySyncBoot(m[0]);
      }
      let raw =
        q.get("uri") ||
        q.get("wc") ||
        q.get("session") ||
        "";
      if (!raw && window.location.href.includes("web+pulseperch:")) {
        raw = decodeURIComponent(
          window.location.href.split("web+pulseperch:")[1] || "",
        );
      }
      raw = raw.trim();
      if (raw.startsWith("web+pulseperch://")) {
        raw = decodeURIComponent(raw.replace(/^web\+pulseperch:\/\//i, ""));
      }
      if (/^wc:/i.test(raw) || raw.includes("wc:")) {
        const idx = raw.indexOf("wc:");
        const uri = idx >= 0 ? raw.slice(idx) : raw;
        setDeepWcUri(uri);
        setActionTab("apps");
      }
    } catch {
      /* ignore */
    }
    // Boot once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
