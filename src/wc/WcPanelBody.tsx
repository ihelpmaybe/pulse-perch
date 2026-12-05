/** WalletConnect pair / session / sign face. */
import type { WalletKitTypes } from "@reown/walletkit";
import type { Address } from "viem";
import {
  dangerAckLabel,
  explainClearLines,
  hasHardDeadEnd,
  needsDangerAck,
  phishingWarn,
} from "./clearSign";
import { t } from "../i18n/en";
import { wcSendTxCoach } from "./txSoftPath";
import { disconnectAllSessions, disconnectTopic } from "./walletKit";
import { originAllowed } from "../chain/wcOrigins";
import { verifyFace, type VerifyState } from "./verify";
import type { WcPendingReq } from "./wireWcKit";

export type WcPanelBodyProps = {
  address: Address | null;
  busy: boolean;
  info: string | null;
  projectId: string;
  setProjectId: (v: string) => void;
  uri: string;
  setUri: (v: string) => void;
  saveProjectId: () => void;
  onPair: () => void;
  sessions: { topic: string; peer?: { metadata?: { name?: string } } }[];
  setSessionsTick: (fn: (n: number) => number) => void;
  setBusy: (v: boolean) => void;
  setInfo: (v: string | null) => void;
  proposalQ: WalletKitTypes.SessionProposal[];
  pendingQ: WcPendingReq[];
  proposal: WalletKitTypes.SessionProposal | null;
  pending: WcPendingReq | null;
  proposalVerify: { state: VerifyState; face: ReturnType<typeof verifyFace> } | null;
  blindAck: boolean;
  setBlindAck: (v: boolean) => void;
  verifyAck: boolean;
  setVerifyAck: (v: boolean) => void;
  pendingTone: string;
  simHint: string | null;
  onApproveSession: () => void;
  onRejectSession: () => void;
  onApproveRequest: () => void;
  onRejectRequest: () => void;
  onDryRun: () => void;
};

export function WcPanelBody(p: WcPanelBodyProps) {
  const {
    address, busy, info, projectId, setProjectId, uri, setUri,
    saveProjectId, onPair, sessions, setSessionsTick, setBusy, setInfo,
    proposalQ, pendingQ, proposal, pending, proposalVerify,
    blindAck, setBlindAck, verifyAck, setVerifyAck, pendingTone, simHint,
    onApproveSession, onRejectSession, onApproveRequest, onRejectRequest, onDryRun,
  } = p;
  return (
  <>
    <p className="muted">{t("appsPairIntro")}</p>
    {!address ? (
      <p className="muted empty-teach">Connect above, then paste a wc: URI.</p>
    ) : (
      <>
        <details className="settings" open={!projectId.trim()}>
          <summary>Project id (once)</summary>
          <label className="field">
            Reown id
            <input
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              placeholder="cloud.reown.com"
              spellCheck={false}
              autoComplete="off"
            />
          </label>
          <button type="button" className="btn ghost" onClick={saveProjectId}>
            Save
          </button>
          <p className="muted">
            Free id from{" "}
            <a
              className="link"
              href="https://cloud.reown.com"
              target="_blank"
              rel="noreferrer"
            >
              cloud.reown.com
            </a>
            .
          </p>
        </details>

        <label className="field">
          Pair URI
          <textarea
            value={uri}
            onChange={(e) => setUri(e.target.value)}
            placeholder="wc:…"
            spellCheck={false}
            rows={2}
          />
        </label>
        <button
          type="button"
          className="btn"
          disabled={busy || !projectId.trim() || !uri.trim()}
          onClick={() => void onPair()}
        >
          {busy ? "…" : t("pairSite")}
        </button>

        {sessions.length > 0 ? (
          <>
            <ul className="meta" data-testid="wc-sessions">
              {sessions.map((s) => {
                const name =
                  s.peer?.metadata?.name || s.topic.slice(0, 12);
                return (
                  <li key={s.topic} data-wc-session={name}>
                    {name}{" "}
                    <button
                      type="button"
                      className="btn ghost"
                      aria-label={`Drop session ${name}`}
                      onClick={() =>
                        void disconnectTopic(s.topic).then(() =>
                          setSessionsTick((n) => n + 1),
                        )
                      }
                    >
                      Drop
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="row">
              <p className="muted fee">
                {sessions.length} site{sessions.length === 1 ? "" : "s"} paired
              </p>
              <button
                type="button"
                className="btn ghost"
                disabled={busy}
                data-testid="wc-kill-all"
                onClick={() => {
                  setBusy(true);
                  void disconnectAllSessions()
                    .then((n) => {
                      setSessionsTick((t) => t + 1);
                      setInfo(
                        n
                          ? `Dropped ${n} WalletConnect session${n === 1 ? "" : "s"}`
                          : "No sessions to drop",
                      );
                    })
                    .finally(() => setBusy(false));
                }}
              >
                Kill all sessions
              </button>
            </div>
          </>
        ) : null}
        {proposalQ.length > 1 ? (
          <p className="muted">
            {proposalQ.length - 1} more session request
            {proposalQ.length > 2 ? "s" : ""} waiting
          </p>
        ) : null}
        {pendingQ.length > 1 ? (
          <p className="muted">
            {pendingQ.length - 1} more sign request
            {pendingQ.length > 2 ? "s" : ""} waiting
          </p>
        ) : null}

        {proposal ? (
          <div
            className={`clear-box ${
              proposalVerify?.face.tone === "danger" ||
              phishingWarn(proposal.params.proposer.metadata.url)
                ? "danger"
                : proposalVerify?.face.tone === "ok"
                  ? "ok"
                  : "warn"
            }`}
            role="region"
            aria-label={`Session request from ${proposal.params.proposer.metadata.name}`}
          >
            <strong>{proposal.params.proposer.metadata.name}</strong>
            <p className="muted">
              Origin: {proposal.params.proposer.metadata.url || "(missing)"}
            </p>
            {proposalVerify ? (
              <p
                className={
                  proposalVerify.face.tone === "danger"
                    ? "warn-line"
                    : "muted fee"
                }
                data-testid="wc-verify"
                data-verify={proposalVerify.state}
              >
                {proposalVerify.face.title}: {proposalVerify.face.detail}
              </p>
            ) : null}
            {phishingWarn(proposal.params.proposer.metadata.url) ? (
              <p className="warn-line">
                {phishingWarn(proposal.params.proposer.metadata.url)!.detail}
              </p>
            ) : null}
            {originAllowed(proposal.params.proposer.metadata.url || "") ===
            false ? (
              <p className="warn-line">
                You rejected this origin before — Approve will clear that
                memory.
              </p>
            ) : originAllowed(
                proposal.params.proposer.metadata.url || "",
              ) === true ? (
              <p className="muted fee">Remembered allow for this origin.</p>
            ) : null}
            {proposalVerify?.face.needsAck ? (
              <label className="hide-zero">
                <input
                  type="checkbox"
                  checked={verifyAck}
                  onChange={(e) => setVerifyAck(e.target.checked)}
                />
                <span>
                  I understand Verify {proposalVerify.state.toLowerCase()} —
                  still approve this session
                </span>
              </label>
            ) : null}
            {phishingWarn(proposal.params.proposer.metadata.url) ? (
              <label className="hide-zero">
                <input
                  type="checkbox"
                  checked={blindAck}
                  onChange={(e) => setBlindAck(e.target.checked)}
                />
                <span>
                  I understand the origin warn — still approve this session
                </span>
              </label>
            ) : null}
            <div className="row">
              <button
                type="button"
                className="btn"
                disabled={
                  busy ||
                  (!!phishingWarn(proposal.params.proposer.metadata.url) &&
                    !blindAck) ||
                  (!!proposalVerify?.face.needsAck && !verifyAck)
                }
                onClick={() => void onApproveSession()}
                title={
                  (phishingWarn(proposal.params.proposer.metadata.url) &&
                    !blindAck) ||
                  (proposalVerify?.face.needsAck && !verifyAck)
                    ? "Check the Verify / origin warn first"
                    : undefined
                }
              >
                Approve session
              </button>
              <button
                type="button"
                className="btn ghost"
                disabled={busy}
                onClick={() => void onRejectSession()}
              >
                Reject
              </button>
            </div>
          </div>
        ) : null}

        {pending ? (
          <div
            className={`clear-box ${pendingTone}`}
            role="region"
            aria-label={[
              `${pending.method} request`,
              pending.dappUrl ? `from ${pending.dappUrl}` : null,
              ...pending.lines.map((l) => `${l.title}: ${l.detail}`),
            ]
              .filter(Boolean)
              .join(". ")}
          >
            <p>
              <strong>{pending.method}</strong>
              {pending.dappUrl ? (
                <span className="muted"> · {pending.dappUrl}</span>
              ) : (
                <span className="warn-line"> · no origin</span>
              )}
            </p>
            <p className="muted fee">
              Explain: {explainClearLines(pending.lines)}
            </p>
            {pending.method === "eth_sendTransaction" ? (
              <p className="muted fee" role="status">
                {wcSendTxCoach()}
              </p>
            ) : null}
            <ul className="clear-list">
              {pending.lines.map((l, i) => (
                <li key={i} className={l.tone}>
                  <span className="t">{l.title}</span>
                  <span className="d">{l.detail}</span>
                </li>
              ))}
            </ul>
            {simHint ? (
              <p className="muted fee" role="status">
                {simHint}
              </p>
            ) : null}
            {hasHardDeadEnd(pending.lines) ? (
              <p className="warn-line" role="alert">
                Hard block — Sign stays off. Reject and leave this site.
              </p>
            ) : needsDangerAck(pending.lines) ? (
              <label className="blind-ack">
                <input
                  type="checkbox"
                  checked={blindAck}
                  onChange={(e) => setBlindAck(e.target.checked)}
                />
                <span>{dangerAckLabel(pending.lines)}</span>
              </label>
            ) : null}
            <div className="row">
              <button
                type="button"
                className="btn ghost"
                disabled={busy}
                onClick={() => void onDryRun()}
              >
                Dry-run
              </button>
              <button
                type="button"
                className="btn"
                disabled={
                  busy ||
                  hasHardDeadEnd(pending.lines) ||
                  (needsDangerAck(pending.lines) && !blindAck) ||
                  !!phishingWarn(pending.dappUrl)
                }
                onClick={() => void onApproveRequest()}
                title={
                  hasHardDeadEnd(pending.lines)
                    ? "Blocked — login domain does not match this site"
                    : undefined
                }
              >
                {t("signOnTrezor")}
              </button>
              <button
                type="button"
                className="btn ghost"
                disabled={busy}
                onClick={() => void onRejectRequest()}
              >
                Reject
              </button>
            </div>
          </div>
        ) : null}

        {info ? (
          <p className="muted ok" role="status">
            {info}
          </p>
        ) : null}
      </>
    )}
  </>
  );
}
