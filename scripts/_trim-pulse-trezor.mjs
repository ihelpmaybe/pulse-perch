import fs from "fs";

let src = fs.readFileSync("src/PulseTrezor.tsx", "utf8");
const lines = src.split(/\r?\n/);

// Keep through a11yLive join (ends ~691), drop deskTools+return
// Find line with `    .join(" ");` after a11yLive
let cutAt = -1;
for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('.join(" ")') && i > 680) {
    cutAt = i;
    break;
  }
}
if (cutAt < 0) throw new Error("cut point not found");

let head = lines.slice(0, cutAt + 1);

// Rewrite imports: remove face-only imports, add PulseDeskShell + useDeskDeepLink
const importBlock = `/**
 * Embeddable Pulse × Trezor kernel: connect · balances · send · approve.
 * Host apps mount this; standalone App is only a thin shell.
 * Device wire = Connect 10 → Trezor Suite (not a fake HD).
 */
import { useEffect, useRef, useState } from "react";
import { useDeskConnect } from "./hooks/useDeskConnect";
import { useDeskBag } from "./hooks/useDeskBag";
import { useDeskSend } from "./hooks/useDeskSend";
import { useDeskApprovals } from "./hooks/useDeskApprovals";
import { useDeskSwap } from "./hooks/useDeskSwap";
import { useDeskWatch } from "./hooks/useDeskWatch";
import { useDeskRpc } from "./hooks/useDeskRpc";
import { useDeskInject } from "./hooks/useDeskInject";
import { useDeskDeepLink } from "./hooks/useDeskDeepLink";
import {
  type Address,
} from "viem";
import {
  makePublicClient,
  chainLabel,
  type DeskChainId,
  type RpcOverride,
} from "./chain/client";
import {
  loadAddressBook,
  type BookEntry,
} from "./chain/addressBook";
import { type ScanToken } from "./chain/portfolio";
import { type PackToken } from "./chain/tokens";
import { reconcileErrWithSuite } from "./trezor/errors";
import { loadFavorites, loadWalletFavorites } from "./chain/favorites";
import { fetchTokenUsdHints, type PriceHint } from "./chain/prices";
import { type BagTab } from "./ui/BagPanel";
import { suiteAllowCue } from "./ui/DeviceConnectFace";
import { PulseDeskShell } from "./ui/PulseDeskShell";
import {
  type A11yPrefs,
  type ThemePref,
  applyA11y,
  applyTheme,
  loadA11y,
  loadPrivacyHide,
  loadTheme,
  saveA11y,
  savePrivacyHide,
} from "./ui/deskStorage";
import {
  loadHexModule,
  loadMascot,
} from "./ui/modules";
import { t } from "./i18n/en";
import { getFocusable, trapTabKey } from "./a11y/focusTrap";
`;

// Drop old file header through first export type — find export type PulseTrezorProps
let propsIdx = head.findIndex((l) => l.startsWith("export type PulseTrezorProps"));
if (propsIdx < 0) throw new Error("props not found");
head = head.slice(propsIdx);

// Remove the big boot useEffect (sync/wc) — find markers
const full = head.join("\n");
const bootStart = full.indexOf("  useEffect(() => {\n    applyA11y(loadA11y());");
const bootEnd = full.indexOf("  useEffect(() => {\n    setFavs(loadFavorites(chainId));");
if (bootStart < 0 || bootEnd < 0) {
  console.log("boot markers", bootStart, bootEnd);
  throw new Error("boot effect markers not found");
}

const beforeBoot = full.slice(0, bootStart);
const afterBoot = full.slice(bootEnd);

const deepLinkCall = `  useDeskDeepLink({
    chainId,
    setWatch,
    refreshBalances,
    setErr,
    setDeepWcUri,
    setActionTab,
  });

  useEffect(() => {
    applyA11y(loadA11y());
    applyTheme(loadTheme());
  }, []);

`;

const mid = beforeBoot + deepLinkCall + afterBoot;

const ending = `

  return (
    <PulseDeskShell
      className={className}
      privacyHide={privacyHide}
      a11yLive={a11yLive}
      rpcStatusLine={rpcStatusLine}
      faceErr={faceErr}
      deviceHints={deviceHints}
      showSettings={showSettings}
      faqOpen={faqOpen}
      setFaqOpen={setFaqOpen}
      softwareOpen={softwareOpen}
      setSoftwareOpen={setSoftwareOpen}
      settingsOpen={settingsOpen}
      setSettingsOpen={setSettingsOpen}
      settingsBtnRef={settingsBtnRef}
      settingsRef={settingsRef}
      togglePrivacyHide={togglePrivacyHide}
      active={active}
      copied={copied}
      onCopy={onCopy}
      watch={watch}
      canSign={canSign}
      onForget={onForget}
      chainId={chainId}
      setChainId={setChainId}
      setAsset={setAsset}
      setErr={setErr}
      actionTab={actionTab}
      setActionTab={setActionTab}
      bagTab={bagTab}
      setBagTab={setBagTab}
      deepWcUri={deepWcUri}
      session={session}
      mascotOn={mascotOn}
      showTestnet={showTestnet}
      warm={warm}
      accountRange={accountRange}
      setAccountRange={setAccountRange}
      connecting={connecting}
      listing={listing}
      busy={busy}
      accountIndex={accountIndex}
      setAccountIndex={setAccountIndex}
      suiteCue={suiteCue}
      suiteChannel={suiteChannel}
      accountList={accountList}
      acctPls={acctPls}
      acctHexStakes={acctHexStakes}
      pack={pack}
      balBusy={balBusy}
      balance={balance}
      tokenRows={tokenRows}
      fullBag={fullBag}
      hideZeroBal={hideZeroBal}
      setHideZeroBal={setHideZeroBal}
      customRows={customRows}
      importAddr={importAddr}
      setImportAddr={setImportAddr}
      importBusy={importBusy}
      setImportBusy={setImportBusy}
      effectiveRpc={effectiveRpc}
      refreshBalances={refreshBalances}
      bagBusy={bagBusy}
      onLoadFullBag={onLoadFullBag}
      nfts={nfts}
      nftsTruncated={nftsTruncated}
      nftBusy={nftBusy}
      nftErr={nftErr}
      refreshNfts={refreshNfts}
      activity={activity}
      actBusy={actBusy}
      actErr={actErr}
      actFilter={actFilter}
      setActFilter={setActFilter}
      actLimit={actLimit}
      setActLimit={setActLimit}
      actHasMore={actHasMore}
      refreshActivity={refreshActivity}
      lastTx={lastTx}
      txStatus={txStatus}
      onSpeedUp={onSpeedUp}
      onCancelStuck={onCancelStuck}
      to={to}
      setTo={setTo}
      amount={amount}
      setAmount={setAmount}
      selectedToken={selectedToken}
      onMaxSend={onMaxSend}
      nonceOverride={nonceOverride}
      setNonceOverride={setNonceOverride}
      feeHint={feeHint}
      feePreview={feePreview}
      gasSpeed={gasSpeed}
      setGasSpeed={setGasSpeed}
      tipGwei={tipGwei}
      setTipGwei={setTipGwei}
      maxFeeGwei={maxFeeGwei}
      setMaxFeeGwei={setMaxFeeGwei}
      applyGasSpeed={applyGasSpeed}
      sendPhase={sendPhase}
      mainnetSendAcked={mainnetSendAcked}
      mainnetSendAck={mainnetSendAck}
      setMainnetSendAck={setMainnetSendAck}
      poisonAck={poisonAck}
      setPoisonAck={setPoisonAck}
      onSend={onSend}
      customCallOpen={customCallOpen}
      setCustomCallOpen={setCustomCallOpen}
      callTo={callTo}
      setCallTo={setCallTo}
      callData={callData}
      setCallData={setCallData}
      onCustomCall={onCustomCall}
      setLastTx={setLastTx}
      setTxStatus={setTxStatus}
      hashCopied={hashCopied}
      setHashCopied={setHashCopied}
      swapIn={swapIn}
      setSwapIn={setSwapIn}
      swapOut={swapOut}
      setSwapOut={setSwapOut}
      swapAmt={swapAmt}
      setSwapAmt={setSwapAmt}
      slipBps={slipBps}
      setSlipBps={setSlipBps}
      deadlineMin={deadlineMin}
      setDeadlineMin={setDeadlineMin}
      swapQuote={swapQuote}
      setSwapQuote={setSwapQuote}
      swapQuoteBusy={swapQuoteBusy}
      swapNeedApprove={swapNeedApprove}
      refreshSwapQuote={refreshSwapQuote}
      onSwapApproveRouter={onSwapApproveRouter}
      onSwap={onSwap}
      approvals={approvals}
      apprBusy={apprBusy}
      apprErr={apprErr}
      apprMeta={apprMeta}
      revokeSel={revokeSel}
      setRevokeSel={setRevokeSel}
      approvalKey={approvalKey}
      refreshApprovals={refreshApprovals}
      onBulkRevoke={onBulkRevoke}
      onRevoke={onRevoke}
      nftApprovals={nftApprovals}
      onRevokeNft={onRevokeNft}
      exportWatchJson={exportWatchJson}
      exportBagSnapshot={exportBagSnapshot}
      onImportBagFile={onImportBagFile}
      clearLocalBagData={clearLocalBagData}
      watchImportBusy={watchImportBusy}
      onImportWatchFile={onImportWatchFile}
      applyWatchImportText={applyWatchImportText}
      setWatchImportBusy={setWatchImportBusy}
      deviceId={deviceId}
      rpcSelectValue={rpcSelectValue}
      rpcOptions={rpcOptions}
      defaultRpcUrl={defaultRpcUrl}
      activeRpcUrl={activeRpcUrl}
      rpcDraft={rpcDraft}
      setRpcDraft={setRpcDraft}
      setRpcCustomMode={setRpcCustomMode}
      applyRpc={applyRpc}
      onSaveRpc={onSaveRpc}
      rpcHealthMs={rpcHealthMs}
      setRpcHealthMs={setRpcHealthMs}
      injectEth={injectEth}
      setInjectEth={setInjectEth}
      pathTemplate={pathTemplate}
      applyPathTemplate={applyPathTemplate}
      onLoadAccounts={onLoadAccounts}
      onClearAccounts={onClearAccounts}
      onConnect={onConnect}
      onAcquireDevice={onAcquireDevice}
      onCancelConnect={onCancelConnect}
      onCancelBusy={onCancelBusy}
      onDisconnect={onDisconnect}
      selectListedAccount={selectListedAccount}
      theme={theme}
      setTheme={setTheme}
      hexModule={hexModule}
      setHexModule={setHexModule}
      setMascotOn={setMascotOn}
      a11y={a11y}
      patchA11y={patchA11y}
      addressBook={addressBook}
      setAddressBook={setAddressBook}
      bookLabelDraft={bookLabelDraft}
      setBookLabelDraft={setBookLabelDraft}
      priceHints={priceHints}
      favs={favs}
      setFavs={setFavs}
      walletFavs={walletFavs}
      setWalletFavs={setWalletFavs}
      nonceHint={nonceHint}
    />
  );
}
`;

fs.writeFileSync("src/PulseTrezor.tsx", importBlock + mid + ending);
console.log("PulseTrezor lines", (importBlock + mid + ending).split("\n").length);
