import fs from "fs";

const wc = fs.readFileSync("src/wc/WcPanel.tsx", "utf8").split(/\r?\n/);
const inner = wc.slice(620, 946);
const out = [];
out.push("/** WalletConnect pair / session / sign face. */");
out.push('import type { WalletKitTypes } from "@reown/walletkit";');
out.push('import type { Address } from "viem";');
out.push("import {");
out.push("  dangerAckLabel,");
out.push("  explainClearLines,");
out.push("  hasHardDeadEnd,");
out.push("  needsDangerAck,");
out.push("  phishingWarn,");
out.push('} from "./clearSign";');
out.push('import { t } from "../i18n/en";');
out.push('import { wcSendTxCoach } from "./txSoftPath";');
out.push(
  'import { disconnectAllSessions, disconnectTopic } from "./walletKit";',
);
out.push('import { originAllowed } from "../chain/wcOrigins";');
out.push('import { verifyFace, type VerifyState } from "./verify";');
out.push('import type { WcPendingReq } from "./wireWcKit";');
out.push("");
out.push("export type WcPanelBodyProps = {");
out.push("  address: Address | null;");
out.push("  busy: boolean;");
out.push("  info: string | null;");
out.push("  projectId: string;");
out.push("  setProjectId: (v: string) => void;");
out.push("  uri: string;");
out.push("  setUri: (v: string) => void;");
out.push("  saveProjectId: () => void;");
out.push("  onPair: () => void;");
out.push(
  "  sessions: { topic: string; peer?: { metadata?: { name?: string } } }[];",
);
out.push("  setSessionsTick: (fn: (n: number) => number) => void;");
out.push("  setBusy: (v: boolean) => void;");
out.push("  setInfo: (v: string | null) => void;");
out.push("  proposalQ: WalletKitTypes.SessionProposal[];");
out.push("  pendingQ: WcPendingReq[];");
out.push("  proposal: WalletKitTypes.SessionProposal | null;");
out.push("  pending: WcPendingReq | null;");
out.push(
  "  proposalVerify: { state: VerifyState; face: ReturnType<typeof verifyFace> } | null;",
);
out.push("  blindAck: boolean;");
out.push("  setBlindAck: (v: boolean) => void;");
out.push("  verifyAck: boolean;");
out.push("  setVerifyAck: (v: boolean) => void;");
out.push("  pendingTone: string;");
out.push("  simHint: string | null;");
out.push("  onApproveSession: () => void;");
out.push("  onRejectSession: () => void;");
out.push("  onApproveRequest: () => void;");
out.push("  onRejectRequest: () => void;");
out.push("  onDryRun: () => void;");
out.push("};");
out.push("");
out.push("export function WcPanelBody(p: WcPanelBodyProps) {");
out.push("  const {");
out.push(
  "    address, busy, info, projectId, setProjectId, uri, setUri,",
);
out.push(
  "    saveProjectId, onPair, sessions, setSessionsTick, setBusy, setInfo,",
);
out.push(
  "    proposalQ, pendingQ, proposal, pending, proposalVerify,",
);
out.push(
  "    blindAck, setBlindAck, verifyAck, setVerifyAck, pendingTone, simHint,",
);
out.push(
  "    onApproveSession, onRejectSession, onApproveRequest, onRejectRequest, onDryRun,",
);
out.push("  } = p;");
out.push("  return (");
for (const line of inner) {
  out.push(line.startsWith("    ") ? line.slice(2) : line);
}
out.push("  );");
out.push("}");
out.push("");
fs.writeFileSync("src/wc/WcPanelBody.tsx", out.join("\n"));
console.log("WcPanelBody lines", out.length);
