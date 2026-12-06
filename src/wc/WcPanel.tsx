import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { WalletKitTypes } from "@reown/walletkit";
import { getSdkError } from "@walletconnect/utils";
import {
  type Address,
  type Hex,
  hexToString,
  isHex,
} from "viem";
import {
  hasHardDeadEnd,
  worstTone,
} from "./clearSign";
import { assertSiweAllowed } from "./siweGate";
import {
  parseTypedDataParams,
  signPersonalMessage,
  signTypedData,
} from "../trezor/signMessage";
import { sendPlsWithTrezor } from "../trezor/signPulseTx";
import { softenWcSendError } from "./txSoftPath";
import {
  activeSessions,
  approveProposal,
  getWalletKit,
  initWalletKit,
  pairUri,
  rejectProposal,
} from "./walletKit";
import { isShowcase, PERCH_RELEASES } from "../showcase";
import { type DeskChainId } from "../chain/client";
import { rememberOrigin } from "../chain/wcOrigins";
import { getVerifyState, verifyFace } from "./verify";
import { txFromParams, valueToHex } from "./wcTxParams";
import { wireWcKitEvents, type WcPendingReq } from "./wireWcKit";
import { WcPanelBody } from "./WcPanelBody";

const PROJECT_KEY = "pulse-desk-reown-project-id";

type Props = {
  address: Address | null;
  derivationIndex: number;
  /** Active desk chain — used when dapp request omits eip155 chain. */
  chainId: DeskChainId;
  onSwitchChain?: (chainId: DeskChainId) => void;
  onError: (msg: string | null) => void;
  /** When true, no outer card chrome (for embedding in Apps tab). */
  embedded?: boolean;
  /** Pre-fill pair URI from deep link / ?uri= */
  initialUri?: string | null;
};

export function WcPanel({
  address,
  derivationIndex,
  chainId: activeChainId,
  onSwitchChain,
  onError,
  embedded = false,
  initialUri = null,
}: Props) {
  const [busy, setBusy] = useState(false);
  const [info, setInfo] = useState<string | null>(null);
  const [projectId, setProjectId] = useState(() => {
    try {
      return (
        localStorage.getItem(PROJECT_KEY) ||
        (import.meta.env.VITE_REOWN_PROJECT_ID as string) ||
        ""
      );
    } catch {
      return (import.meta.env.VITE_REOWN_PROJECT_ID as string) || "";
    }
  });
  const [uri, setUri] = useState(() => (initialUri || "").trim());
  /** Queue — a second proposal/request must not clobber the first. */
  const [proposalQ, setProposalQ] = useState<
    WalletKitTypes.SessionProposal[]
  >([]);
  const [pendingQ, setPendingQ] = useState<WcPendingReq[]>([]);
  const proposal = proposalQ[0] ?? null;
  const pending = pendingQ[0] ?? null;
  const [blindAck, setBlindAck] = useState(false);
  const [verifyAck, setVerifyAck] = useState(false);
  const [sessionsTick, setSessionsTick] = useState(0);
  const [wired, setWired] = useState(false);
  const addressRef = useRef(address);
  addressRef.current = address;

  useEffect(() => {
    if (initialUri?.trim()) {
      setUri(initialUri.trim());
      setInfo("Deep link URI loaded — Pair site when ready.");
    }
  }, [initialUri]);

  const sessions = useMemo(() => {
    void sessionsTick;
    return Object.values(activeSessions());
  }, [sessionsTick]);

  useEffect(() => {
    setBlindAck(false);
  }, [pending?.id, pending?.topic]);

  useEffect(() => {
    setVerifyAck(false);
    setBlindAck(false);
  }, [proposal?.id]);

  const proposalVerify = useMemo(() => {
    if (!proposal) return null;
    const state = getVerifyState(
      (proposal as { verifyContext?: unknown }).verifyContext as
        | Parameters<typeof getVerifyState>[0]
        | undefined,
    );
    return { state, face: verifyFace(state) };
  }, [proposal]);

  const wireKitEvents = useCallback(() => {
    wireWcKitEvents({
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
    });
  }, [onError, onSwitchChain, activeChainId, wired]);

  useEffect(() => {
    if (address && projectId.trim()) {
      void initWalletKit(projectId.trim())
        .then(() => wireKitEvents())
        .catch((e) =>
          onError(e instanceof Error ? e.message : String(e)),
        );
    }
  }, [address, projectId, wireKitEvents, onError]);

  function saveProjectId() {
    const id = projectId.trim();
    try {
      localStorage.setItem(PROJECT_KEY, id);
    } catch {
      /* ignore */
    }
    setInfo(id ? "Project id saved" : "Project id cleared");
  }

  async function onPair() {
    onError(null);
    setBusy(true);
    try {
      if (!address) throw new Error("Connect Trezor with Suite up first");
      const id = projectId.trim();
      if (!id) throw new Error("Paste a free Reown Cloud project id first");
      await initWalletKit(id);
      wireKitEvents();
      await pairUri(uri);
      setInfo("Pairing… approve the session when it appears");
      setSessionsTick((n) => n + 1);
    } catch (e) {
      onError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  function dropHeadProposal() {
    setProposalQ((q) => q.slice(1));
  }

  function isExpiredProposalError(e: unknown): boolean {
    const msg = e instanceof Error ? e.message : String(e);
    return /proposal id doesn't exist|No matching key|expired/i.test(msg);
  }

  async function onApproveSession() {
    if (!proposal || !address) return;
    setBusy(true);
    onError(null);
    try {
      await approveProposal(proposal, address);
      rememberOrigin(proposal.params.proposer.metadata.url || "", true);
      dropHeadProposal();
      setInfo("Session approved — dApp can request signs");
      setSessionsTick((n) => n + 1);
    } catch (e) {
      dropHeadProposal();
      if (isExpiredProposalError(e)) {
        setInfo("That pair request expired — paste a fresh wc: URI");
        onError(null);
      } else {
        onError(e instanceof Error ? e.message : String(e));
      }
    } finally {
      setBusy(false);
    }
  }

  async function onRejectSession() {
    if (!proposal) return;
    setBusy(true);
    try {
      await rejectProposal(proposal);
      rememberOrigin(proposal.params.proposer.metadata.url || "", false);
      dropHeadProposal();
      setInfo("Session rejected");
    } catch (e) {
      dropHeadProposal();
      if (isExpiredProposalError(e)) {
        setInfo("Stale pair request cleared");
        onError(null);
      } else {
        onError(e instanceof Error ? e.message : String(e));
      }
    } finally {
      setBusy(false);
    }
  }

  async function onApproveRequest() {
    if (!pending || !address) return;
    const kit = getWalletKit();
    if (!kit) return;
    setBusy(true);
    onError(null);
    const { method, params, topic, id } = pending;
    try {
      let result: unknown;

      if (method === "eth_sendTransaction") {
        const tx = txFromParams(params);
        if (!tx?.to) throw new Error("Missing tx.to");
        const broadcast = await sendPlsWithTrezor({
          chainId: pending.chainId,
          account: address,
          to: tx.to as Address,
          value: tx.value != null ? BigInt(valueToHex(tx.value) || "0x0") : 0n,
          data: (tx.data as Hex) || "0x",
          derivationIndex,
        });
        result = broadcast.hash;
      } else if (method === "personal_sign" || method === "eth_sign") {
        const arr = params as string[];
        const msgHexOrText =
          method === "personal_sign" ? arr[0] : arr[1] || arr[0];
        let message = msgHexOrText;
        if (isHex(msgHexOrText)) {
          try {
            message = hexToString(msgHexOrText as Hex);
          } catch {
            message = msgHexOrText;
          }
        }
        assertSiweAllowed({
          message,
          dappUrl: pending.dappUrl,
          address,
          chainId: pending.chainId,
        });
        if (hasHardDeadEnd(pending.lines)) {
          throw new Error(
            pending.lines.find((l) => /SIWE · blocked/i.test(l.title))
              ?.detail || "Blocked — refuse to sign",
          );
        }
        result = await signPersonalMessage(message, derivationIndex);
      } else if (/signTypedData/i.test(method)) {
        const { data } = parseTypedDataParams(params);
        result = await signTypedData(data, derivationIndex);
      } else {
        throw new Error(`Unsupported method: ${method}`);
      }

      if (method === "eth_sendTransaction") {
        const hash = typeof result === "string" ? result : "";
        if (!/^0x[0-9a-fA-F]{64}$/.test(hash)) {
          throw new Error(
            "No tx hash after broadcast — not claiming Signed. Check Activity / Suite.",
          );
        }
      }

      await kit.respondSessionRequest({
        topic,
        response: { id, jsonrpc: "2.0", result },
      });
      setPendingQ((q) => q.slice(1));
      if (method === "eth_sendTransaction") {
        const hash = result as string;
        setInfo(`Broadcast · ${hash.slice(0, 10)}…${hash.slice(-4)}`);
      } else {
        setInfo(`Signed · ${method}`);
      }
    } catch (e) {
      const raw = e instanceof Error ? e.message : String(e);
      const soft =
        method === "eth_sendTransaction" ? softenWcSendError(raw) : null;
      onError(soft || raw);
      try {
        await kit.respondSessionRequest({
          topic: pending.topic,
          response: {
            id: pending.id,
            jsonrpc: "2.0",
            error: getSdkError("USER_REJECTED"),
          },
        });
      } catch {
        /* ignore */
      }
      setPendingQ((q) => q.slice(1));
    } finally {
      setBusy(false);
    }
  }

  async function onRejectRequest() {
    if (!pending) return;
    const kit = getWalletKit();
    setBusy(true);
    try {
      if (kit) {
        await kit.respondSessionRequest({
          topic: pending.topic,
          response: {
            id: pending.id,
            jsonrpc: "2.0",
            error: getSdkError("USER_REJECTED"),
          },
        });
      }
      setPendingQ((q) => q.slice(1));
      setInfo("Request rejected");
    } catch (e) {
      onError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  const pendingTone = pending ? worstTone(pending.lines) : "ok";
  const [simHint, setSimHint] = useState<string | null>(null);

  async function onDryRun() {
    if (!pending || !address) return;
    if (
      pending.method !== "eth_sendTransaction" &&
      pending.method !== "eth_signTransaction"
    ) {
      setSimHint("Dry-run only applies to transactions.");
      return;
    }
    const tx = txFromParams(pending.params);
    if (!tx?.to) {
      setSimHint("Missing tx.to — cannot simulate.");
      return;
    }
    setSimHint("Simulating…");
    try {
      const { simulateDeskTx } = await import("../chain/txSimulate");
      const r = await simulateDeskTx({
        chainId: pending.chainId,
        from: address,
        to: tx.to as Address,
        valueWei:
          tx.value != null ? BigInt(valueToHex(tx.value) || "0x0") : 0n,
        data: (tx.data as Hex) || "0x",
      });
      const deltas =
        r.balanceHints.length > 0
          ? ` · Δ ${r.balanceHints.slice(0, 3).join(" · ")}`
          : "";
      setSimHint(`${r.detail}${deltas}`);
    } catch (e) {
      setSimHint(
        `Dry-run failed — ${e instanceof Error ? e.message : String(e)}. Do not sign unless you understand why.`,
      );
    }
  }

  if (isShowcase()) {
    const peek = (
      <div className="card">
        <p className="muted">
          Showcase — WalletConnect / Sites only after you run Perch locally
          (Windows zip → Open-Pulse-Perch.cmd on your PC). Allowlist localhost on
          your Reown project — not github.io.
        </p>
        <p>
          <a className="btn" href={PERCH_RELEASES} target="_blank" rel="noreferrer">
            Download zip
          </a>
        </p>
      </div>
    );
    if (embedded) return <div className="wc-embed">{peek}</div>;
    return peek;
  }

  const body = (
    <WcPanelBody
      address={address}
      busy={busy}
      info={info}
      projectId={projectId}
      setProjectId={setProjectId}
      uri={uri}
      setUri={setUri}
      saveProjectId={saveProjectId}
      onPair={() => void onPair()}
      sessions={sessions}
      setSessionsTick={setSessionsTick}
      setBusy={setBusy}
      setInfo={setInfo}
      proposalQ={proposalQ}
      pendingQ={pendingQ}
      proposal={proposal}
      pending={pending}
      proposalVerify={proposalVerify}
      blindAck={blindAck}
      setBlindAck={setBlindAck}
      verifyAck={verifyAck}
      setVerifyAck={setVerifyAck}
      pendingTone={pendingTone}
      simHint={simHint}
      onApproveSession={() => void onApproveSession()}
      onRejectSession={() => void onRejectSession()}
      onApproveRequest={() => void onApproveRequest()}
      onRejectRequest={() => void onRejectRequest()}
      onDryRun={() => void onDryRun()}
    />
  );

  if (embedded) return <div className="wc-embed">{body}</div>;
  return <section className="card send wc-card">{body}</section>;
}
