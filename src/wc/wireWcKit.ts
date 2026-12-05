/**
 * WalletKit event wiring — proposals, session requests, chain switch/add.
 */
import type { WalletKitTypes } from "@reown/walletkit";
import { getSdkError } from "@walletconnect/utils";
import {
  type Address,
  type Hex,
  hexToString,
  isHex,
} from "viem";
import {
  clearSignMessage,
  clearSignTx,
  type ClearLine,
} from "./clearSign";
import {
  chainLabel,
  hasChainPack,
  isDeskChainId,
  parseChainRef,
  type DeskChainId,
} from "../chain/client";
import { addEthereumChainFromEip3085 } from "../chain/evmNetworks";
import { getWalletKit } from "./walletKit";
import { getVerifyState, verifyFace } from "./verify";
import { txFromParams, valueToHex } from "./wcTxParams";

export type WcPendingReq = {
  id: number;
  topic: string;
  method: string;
  params: unknown;
  dappUrl?: string;
  lines: ClearLine[];
  chainId: DeskChainId;
};

export type WireWcKitDeps = {
  wired: boolean;
  setWired: (v: boolean) => void;
  activeChainId: DeskChainId;
  addressRef: { current: Address | null };
  onSwitchChain?: (chainId: DeskChainId) => void;
  onError: (msg: string | null) => void;
  setProposalQ: (
    fn: (
      q: WalletKitTypes.SessionProposal[],
    ) => WalletKitTypes.SessionProposal[],
  ) => void;
  setPendingQ: (fn: (q: WcPendingReq[]) => WcPendingReq[]) => void;
  setInfo: (msg: string | null) => void;
  setSessionsTick: (fn: (n: number) => number) => void;
};

export function wireWcKitEvents(deps: WireWcKitDeps): void {
  const {
    wired,
    setWired,
    activeChainId,
    addressRef,
    onSwitchChain,
    onError,
    setProposalQ,
    setPendingQ,
    setInfo,
    setSessionsTick,
  } = deps;

  const kit = getWalletKit();
  if (!kit || wired) return;

  kit.on("session_proposal", (p) => {
    setProposalQ((q) => [...q, p]);
    setInfo(`Session proposal from ${p.params.proposer.metadata.name}`);
    setSessionsTick((n) => n + 1);
  });

  kit.on("session_request", async (event) => {
    const { topic, params, id } = event;
    const method = params.request.method;
    const reqParams = params.request.params;
    const peer = kit.getActiveSessions()[topic]?.peer?.metadata;
    const dappUrl = peer?.url || peer?.name || "";
    const reqChain = parseChainRef(params.chainId) ?? activeChainId;
    const reqVerify = getVerifyState(
      (event as { verifyContext?: Parameters<typeof getVerifyState>[0] })
        .verifyContext,
    );
    const reqVerifyFace = verifyFace(reqVerify);

    if (
      method === "wallet_switchEthereumChain" ||
      method === "wallet_addEthereumChain"
    ) {
      const rawObj = (reqParams as Record<string, unknown>[])?.[0] ?? {};
      const raw =
        (rawObj as { chainId?: string }).chainId ??
        (reqParams as { chainId?: string })?.chainId;
      const next = parseChainRef(raw);
      if (
        next &&
        isDeskChainId(next) &&
        hasChainPack(next) &&
        method === "wallet_switchEthereumChain"
      ) {
        onSwitchChain?.(next);
        await kit.respondSessionRequest({
          topic,
          response: { id, jsonrpc: "2.0", result: null },
        });
        setInfo(`Switched to ${chainLabel(next)} (${next})`);
        return;
      }
      if (method === "wallet_addEthereumChain" && next && isDeskChainId(next)) {
        try {
          if (!hasChainPack(next)) {
            const label =
              String((rawObj as { chainName?: string }).chainName || "") ||
              `Chain ${next}`;
            const ok = window.confirm(
              `Add ${label} (${next}) and switch?\n\nPerch pulls public RPCs from Chainlist when possible.`,
            );
            if (!ok) throw new Error("User rejected add-chain");
            await addEthereumChainFromEip3085({
              chainId: raw,
              chainName: (rawObj as { chainName?: string }).chainName,
              nativeCurrency: (
                rawObj as {
                  nativeCurrency?: {
                    name?: string;
                    symbol?: string;
                    decimals?: number;
                  };
                }
              ).nativeCurrency,
              rpcUrls: (rawObj as { rpcUrls?: string[] }).rpcUrls,
              blockExplorerUrls: (rawObj as { blockExplorerUrls?: string[] })
                .blockExplorerUrls,
            });
          }
          onSwitchChain?.(next);
          await kit.respondSessionRequest({
            topic,
            response: { id, jsonrpc: "2.0", result: null },
          });
          setInfo(`Added / switched to ${chainLabel(next)} (${next})`);
        } catch (e) {
          await kit.respondSessionRequest({
            topic,
            response: {
              id,
              jsonrpc: "2.0",
              error: getSdkError("USER_REJECTED"),
            },
          });
          onError(e instanceof Error ? e.message : String(e));
        }
        return;
      }
      await kit.respondSessionRequest({
        topic,
        response: {
          id,
          jsonrpc: "2.0",
          error: getSdkError("UNSUPPORTED_CHAINS"),
        },
      });
      onError(
        next && !hasChainPack(next)
          ? `Chain ${next} not added yet — Settings → Networks`
          : `dApp asked for unsupported chain ${raw ?? "?"} — rejected`,
      );
      return;
    }

    let lines: ClearLine[];
    if (
      method === "eth_sendTransaction" ||
      method === "eth_signTransaction"
    ) {
      const tx = txFromParams(reqParams);
      lines = clearSignTx({
        to: tx?.to,
        valueHex: valueToHex(tx?.value),
        data: tx?.data ? String(tx.data) : "0x",
        dappUrl,
        method,
        chainId: Number(reqChain) || undefined,
      });
      lines = [
        {
          tone: "ok",
          title: "Chain",
          detail: `${chainLabel(reqChain)} (${reqChain})`,
        },
        ...lines,
      ];
    } else {
      let preview = "";
      try {
        const p0 = Array.isArray(reqParams) ? reqParams[0] : reqParams;
        if (typeof p0 === "string") {
          preview =
            method === "personal_sign" && isHex(p0)
              ? hexToString(p0 as Hex)
              : p0;
        } else {
          preview = JSON.stringify(p0).slice(0, 400);
        }
      } catch {
        preview = String(reqParams).slice(0, 400);
      }
      lines = clearSignMessage({
        method,
        dappUrl,
        preview,
        address: addressRef.current,
        chainId: reqChain,
      });
    }

    lines = [
      {
        tone: reqVerifyFace.tone,
        title: reqVerifyFace.title,
        detail: reqVerifyFace.detail,
      },
      ...lines,
    ];

    setPendingQ((q) => [
      ...q,
      {
        id,
        topic,
        method,
        params: reqParams,
        dappUrl,
        lines,
        chainId: reqChain,
      },
    ]);
  });

  kit.on("session_delete", () => setSessionsTick((n) => n + 1));
  setWired(true);
}
