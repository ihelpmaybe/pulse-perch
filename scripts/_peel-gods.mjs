/**
 * One-shot modular peel for PulseTrezor + WcPanel (god-file gate).
 * Run from repo root: node scripts/_peel-gods.mjs
 */
import fs from "fs";

function write(path, body) {
  fs.writeFileSync(path, body.replace(/\n/g, "\n"));
  console.log("wrote", path, body.split("\n").length);
}

// --- WC: helpers ---
write(
  "src/wc/wcTxParams.ts",
  `import type { TxLike } from "./clearSign";

export function txFromParams(params: unknown): TxLike | null {
  if (!Array.isArray(params) || !params[0] || typeof params[0] !== "object") {
    return null;
  }
  return params[0] as TxLike;
}

export function valueToHex(v: unknown): string | undefined {
  if (v == null) return undefined;
  if (typeof v === "bigint") return \`0x\${v.toString(16)}\`;
  if (typeof v === "number") return \`0x\${Math.floor(v).toString(16)}\`;
  const s = String(v);
  if (s.startsWith("0x") || s.startsWith("0X")) return s;
  try {
    return \`0x\${BigInt(s).toString(16)}\`;
  } catch {
    return s;
  }
}
`,
);

const wc = fs.readFileSync("src/wc/WcPanel.tsx", "utf8").split(/\r?\n/);

// Extract body JSX (const body = (...) through closing); lines 620-946 are 1-based
const bodyLines = wc.slice(619, 946); // 0-based: 619..945 inclusive
write(
  "src/wc/WcPanelBody.tsx",
  `/** WalletConnect pair / session / sign face (extracted from WcPanel). */
import type { WalletKitTypes } from "@reown/walletkit";
import type { Address } from "viem";
import {
  dangerAckLabel,
  explainClearLines,
  hasHardDeadEnd,
  needsDangerAck,
  phishingWarn,
  type ClearLine,
} from "./clearSign";
import { t } from "../i18n/en";
import { wcSendTxCoach } from "./txSoftPath";
import {
  disconnectAllSessions,
  disconnectTopic,
} from "./walletKit";
import { originAllowed } from "../chain/wcOrigins";
import { verifyFace, type VerifyState } from "./verify";

export type WcPendingReq = {
  id: number;
  topic: string;
  method: string;
  params: unknown;
  dappUrl?: string;
  lines: ClearLine[];
  chainId: number;
};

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
    address,
    busy,
    info,
    projectId,
    setProjectId,
    uri,
    setUri,
    saveProjectId,
    onPair,
    sessions,
    setSessionsTick,
    setBusy,
    setInfo,
    proposalQ,
    pendingQ,
    proposal,
    pending,
    proposalVerify,
    blindAck,
    setBlindAck,
    verifyAck,
    setVerifyAck,
    pendingTone,
    simHint,
    onApproveSession,
    onRejectSession,
    onApproveRequest,
    onRejectRequest,
    onDryRun,
  } = p;

  return (
${bodyLines
  .slice(1, -1) // drop "const body = (" and ");"
  .map((l) => (l.startsWith("    ") ? l.slice(2) : l))
  .join("\n")}
  );
}
`,
);

console.log("WcPanelBody extract done — fix VerifyState export if needed");
