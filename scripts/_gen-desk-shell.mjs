import fs from "fs";

const pt = fs.readFileSync("src/PulseTrezor.tsx", "utf8").split(/\r?\n/);
const block = pt.slice(692, 1167).join("\n");

const file = `/**
 * Pulse Perch desk face — status chrome, panels, action tabs, modals.
 */
import type { RefObject, ReactNode } from "react";
import type { Address } from "viem";
import { nativeSymbol, type DeskChainId } from "../chain/client";
import type { BookEntry } from "../chain/addressBook";
import type { PriceHint } from "../chain/prices";
import { WcPanel } from "../wc/WcPanel";
import { MigratePanel } from "./MigratePanel";
import { FaqModal } from "./FaqModal";
import { OtherSoftwareModal } from "./OtherSoftwareModal";
import { CoreFooter } from "./CoreFooter";
import { SwapPanel } from "./SwapPanel";
import { SendPanel } from "./SendPanel";
import { BagPanel, type BagTab } from "./BagPanel";
import { ApprovePanel } from "./ApprovePanel";
import { DevicePanel } from "./DevicePanel";
import {
  shouldOfferFirmwareHelp,
  TREZOR_FIRMWARE_HELP,
} from "./DeviceConnectFace";
import { TopStrip } from "./TopStrip";
import { DeskTools } from "./DeskTools";
import { LocalDeskLifecycle } from "./LocalDeskLifecycle";
import { SettingsModal } from "./SettingsModal";
import type { A11yPrefs, ThemePref } from "./deskStorage";
import { t } from "../i18n/en";

/** Face props — bag of desk state wired by PulseTrezor. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type PulseDeskShellProps = Record<string, any> & {
  className?: string;
  privacyHide: boolean;
  a11yLive: string;
  rpcStatusLine: ReactNode;
  faceErr: string | null;
  showSettings: boolean;
  faqOpen: boolean;
  setFaqOpen: (v: boolean) => void;
  softwareOpen: boolean;
  setSoftwareOpen: (v: boolean) => void;
  settingsOpen: boolean;
  setSettingsOpen: (v: boolean) => void;
  settingsBtnRef: RefObject<HTMLButtonElement | null>;
  settingsRef: RefObject<HTMLDivElement | null>;
  togglePrivacyHide: () => void;
  active: { address: Address; derivationPath?: string } | null | undefined;
  copied: boolean;
  onCopy: () => void;
  canSign: boolean;
  onForget: () => void;
  chainId: DeskChainId;
  setChainId: (id: DeskChainId) => void;
  setAsset: (a: string) => void;
  setErr: (e: string | null) => void;
  actionTab: "send" | "swap" | "approve" | "apps";
  setActionTab: (t: "send" | "swap" | "approve" | "apps") => void;
  bagTab: BagTab;
  setBagTab: (t: BagTab) => void;
  deepWcUri: string | null;
  session: { address: Address; derivationIndex: number } | null | undefined;
  mascotOn: boolean;
};

export function PulseDeskShell(p: PulseDeskShellProps) {
  const {
    className, privacyHide, a11yLive, rpcStatusLine, faceErr, deviceHints,
    showSettings, faqOpen, setFaqOpen, softwareOpen, setSoftwareOpen,
    settingsOpen, setSettingsOpen, settingsBtnRef, settingsRef, togglePrivacyHide,
    active, copied, onCopy, watch, canSign, onForget, chainId, setChainId, setAsset,
    setErr, actionTab, setActionTab, bagTab, setBagTab, deepWcUri, session, mascotOn,
    showTestnet, warm, accountRange, setAccountRange, connecting, listing, busy,
    accountIndex, setAccountIndex, suiteCue, suiteChannel, accountList, acctPls,
    acctHexStakes, pack, balBusy, balance, tokenRows, fullBag, hideZeroBal, setHideZeroBal,
    customRows, importAddr, setImportAddr, importBusy, setImportBusy, effectiveRpc,
    refreshBalances, bagBusy, onLoadFullBag, nfts, nftsTruncated, nftBusy, nftErr,
    refreshNfts, activity, actBusy, actErr, actFilter, setActFilter, actLimit, setActLimit,
    actHasMore, refreshActivity, lastTx, txStatus, onSpeedUp, onCancelStuck,
    to, setTo, amount, setAmount, selectedToken, onMaxSend, nonceOverride, setNonceOverride,
    feeHint, feePreview, gasSpeed, setGasSpeed, tipGwei, setTipGwei, maxFeeGwei, setMaxFeeGwei,
    applyGasSpeed, sendPhase, mainnetSendAcked, mainnetSendAck, setMainnetSendAck,
    poisonAck, setPoisonAck, onSend, customCallOpen, setCustomCallOpen, callTo, setCallTo,
    callData, setCallData, onCustomCall, setLastTx, setTxStatus, hashCopied, setHashCopied,
    swapIn, setSwapIn, swapOut, setSwapOut, swapAmt, setSwapAmt, slipBps, setSlipBps,
    deadlineMin, setDeadlineMin, swapQuote, setSwapQuote, swapQuoteBusy, swapNeedApprove,
    refreshSwapQuote, onSwapApproveRouter, onSwap, approvals, apprBusy, apprErr, apprMeta,
    revokeSel, setRevokeSel, approvalKey, refreshApprovals, onBulkRevoke, onRevoke,
    nftApprovals, onRevokeNft, exportWatchJson, exportBagSnapshot, onImportBagFile,
    clearLocalBagData, watchImportBusy, onImportWatchFile, applyWatchImportText,
    setWatchImportBusy, deviceId, rpcSelectValue, rpcOptions, defaultRpcUrl, activeRpcUrl,
    rpcDraft, setRpcDraft, setRpcCustomMode, applyRpc, onSaveRpc, rpcHealthMs, setRpcHealthMs,
    injectEth, setInjectEth, pathTemplate, applyPathTemplate, onLoadAccounts, onClearAccounts,
    onConnect, onAcquireDevice, onCancelConnect, onCancelBusy, onDisconnect, selectListedAccount,
    theme, setTheme, hexModule, setHexModule, setMascotOn, a11y, patchA11y,
    addressBook, setAddressBook, bookLabelDraft, setBookLabelDraft, priceHints, favs, setFavs,
    walletFavs, setWalletFavs, nonceHint,
  } = p;

${block}
}
`;

fs.writeFileSync("src/ui/PulseDeskShell.tsx", file);
console.log("PulseDeskShell lines", file.split("\n").length);
