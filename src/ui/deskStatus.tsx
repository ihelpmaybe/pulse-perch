/**
 * RPC / Suite status strip + polite a11y live string for the desk face.
 */
import type { ReactNode } from "react";
import { chainLabel, type DeskChainId } from "../chain/client";
import { reconcileErrWithSuite, type SuiteProbe } from "../trezor/errors";
import type { RpcHealth } from "../hooks/useDeskRpc";
import { suiteAllowCue } from "./DeviceConnectFace";
import { t } from "../i18n/en";

type Opts = {
  chainId: DeskChainId;
  err: string | null;
  suite: SuiteProbe;
  warm: boolean;
  rpcHealth: RpcHealth;
  activePath?: string | null;
  connecting: boolean;
  listing: boolean;
  accountCount: number;
  busy: boolean;
  sendPhase: string | null | undefined;
  copied: boolean;
};

export function buildDeskStatus({
  chainId,
  err,
  suite,
  warm,
  rpcHealth,
  activePath,
  connecting,
  listing,
  accountCount,
  busy,
  sendPhase,
  copied,
}: Opts): {
  faceErr: string | null;
  rpcStatusLine: ReactNode;
  suiteCue: string | null;
  a11yLive: string;
} {
  const networkName =
    chainId === 369
      ? t("pulseChain")
      : chainId === 943
        ? `${t("pulseChain")} test`
        : chainLabel(chainId);

  const faceErr = reconcileErrWithSuite(err, suite);
  const suiteStatusMeta =
    suite === "ok" ? (
      <span className="rpc-status-meta ok"> · Suite</span>
    ) : suite === "missing" ? (
      <span className="rpc-status-meta bad"> · open Suite</span>
    ) : !warm ? (
      <span className="rpc-status-meta warn"> · …</span>
    ) : null;

  let rpcStatusLine: ReactNode;
  if (rpcHealth.state === "ok") {
    const ms = rpcHealth.latencyMs;
    rpcStatusLine = (
      <p
        className="rpc-status ok"
        role="status"
        title={`${networkName} · ${ms}ms${activePath ? ` · ${activePath}` : ""}`}
      >
        ● {networkName}
        <span className="rpc-status-meta"> · {ms}ms</span>
        {suiteStatusMeta}
      </p>
    );
  } else if (rpcHealth.state === "down") {
    rpcStatusLine = (
      <p
        className="rpc-status bad"
        role="status"
        title={"detail" in rpcHealth ? rpcHealth.detail : undefined}
      >
        ● {networkName}
        <span className="rpc-status-meta"> · RPC down</span>
        {suiteStatusMeta}
      </p>
    );
  } else {
    rpcStatusLine = (
      <p className="rpc-status warn" role="status">
        ● {networkName}…
        {suiteStatusMeta}
      </p>
    );
  }

  const suiteCue = suiteAllowCue({
    connecting,
    listing,
    suiteDesktop: suite === "ok",
    accountCount,
  });

  const sendCue =
    busy && sendPhase === "broadcast"
      ? "Device signed — broadcasting. Funds leave only after this lands."
      : busy && sendPhase === "sign"
        ? "Confirm on Trezor — signed is not sent yet."
        : busy
          ? "Preparing send…"
          : null;

  const a11yLive = [suiteCue, sendCue, copied ? "Address copied to clipboard." : null]
    .filter(Boolean)
    .join(" ");

  return { faceErr, rpcStatusLine, suiteCue, a11yLive };
}
