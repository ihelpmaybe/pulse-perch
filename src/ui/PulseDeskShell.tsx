/**
 * Pulse Perch desk face — status chrome, panels, action tabs, modals.
 */
import type { RefObject, ReactNode } from "react";
import type { Address } from "viem";
import { nativeSymbol, type DeskChainId } from "../chain/client";
import { WcPanel } from "../wc/WcPanel";
import { MigratePanel } from "./MigratePanel";
import { FaqModal } from "./FaqModal";
import { OtherSoftwareModal } from "./OtherSoftwareModal";
import { handleTablistKey } from "../a11y/tablistKeys";
import { CoreFooter } from "./CoreFooter";
import { HubFooter } from "./HubFooter";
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
    asset, setErr, actionTab, setActionTab, bagTab, setBagTab, deepWcUri, session, mascotOn,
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

  // Face props are a wired bag from PulseTrezor — coerce for panel Session types.
  const activeSess = (active ?? null) as never;
  const sess = (session ?? null) as never;

  const deskTools = (
    <>
      <DeskTools
        faqOpen={faqOpen}
        onOpenFaq={() => {
          setSettingsOpen(false);
          setSoftwareOpen(false);
          setFaqOpen(true);
        }}
        softwareOpen={softwareOpen}
        onOpenSoftware={() => {
          setSettingsOpen(false);
          setFaqOpen(false);
          setSoftwareOpen(true);
        }}
        privacyHide={privacyHide}
        togglePrivacyHide={togglePrivacyHide}
        showSettings={showSettings}
        settingsOpen={settingsOpen}
        onOpenSettings={() => {
          setFaqOpen(false);
          setSoftwareOpen(false);
          setSettingsOpen(true);
        }}
        settingsBtnRef={settingsBtnRef}
      />
      {showSettings && settingsOpen ? (
        <SettingsModal
          panelRef={settingsRef}
          onClose={() => setSettingsOpen(false)}
          onOpenFaq={() => {
            setSettingsOpen(false);
            setSoftwareOpen(false);
            setFaqOpen(true);
          }}
          suiteChannel={suiteChannel}
          deviceHints={deviceHints}
          exportWatchJson={exportWatchJson}
          exportBagSnapshot={exportBagSnapshot}
          onImportBagFile={onImportBagFile}
          onClearBagCache={() => {
            clearLocalBagData({ face: true });
            setErr(null);
          }}
          active={activeSess}
          watchImportBusy={watchImportBusy}
          onImportWatchFile={onImportWatchFile}
          accountList={accountList}
          watch={watch}
          session={sess}
          chainId={chainId}
          setChainId={setChainId}
          setAsset={setAsset}
          setErr={setErr}
          deviceId={deviceId}
          applyWatchImportText={applyWatchImportText}
          setWatchImportBusy={setWatchImportBusy}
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
          theme={theme}
          setTheme={setTheme}
          mascotOn={mascotOn}
          setMascotOn={setMascotOn}
          hexModule={hexModule}
          setHexModule={setHexModule}
          bagTab={bagTab}
          setBagTab={setBagTab}
          a11y={a11y}
          patchA11y={patchA11y}
          injectEth={injectEth}
          setInjectEth={setInjectEth}
        />
      ) : null}
    </>
  );

  return (
    <div
      className={["pulse-trezor", className].filter(Boolean).join(" ")}
      data-privacy-hide={privacyHide ? "1" : undefined}
    >
      <LocalDeskLifecycle />
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {a11yLive}
      </div>
      <div className="status-row">
        <div className="status-stack">
          {rpcStatusLine}
          {faceErr ? (
            <p className="err banner err-top" role="alert">
              {faceErr}
              {shouldOfferFirmwareHelp(faceErr, !!deviceHints?.outdated) ? (
                <>
                  {" "}
                  <a
                    href={TREZOR_FIRMWARE_HELP}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Check firmware updates
                  </a>
                </>
              ) : null}
            </p>
          ) : null}
        </div>
        {deskTools}
      </div>
      <TopStrip
        activeAddress={active?.address ?? null}
        privacyHide={privacyHide}
        copied={copied}
        onCopy={onCopy}
        watch={!!watch}
        canSign={canSign}
        onForget={onForget}
        chainId={chainId}
      />
      <main className="grid">
        <DevicePanel
          showTestnet={showTestnet}
          chainId={chainId}
          setChainId={setChainId}
          setAsset={setAsset}
          setErr={setErr}
          connectErr={faceErr}
          warm={warm}
          accountRange={accountRange}
          setAccountRange={setAccountRange}
          connecting={connecting}
          listing={listing}
          busy={busy}
          session={sess}
          active={activeSess}
          canSign={canSign}
          onLoadAccounts={onLoadAccounts}
          onClearAccounts={onClearAccounts}
          onConnect={onConnect}
          onAcquireDevice={onAcquireDevice}
          onCancelConnect={onCancelConnect}
          onCancelBusy={onCancelBusy}
          onDisconnect={onDisconnect}
          accountIndex={accountIndex}
          setAccountIndex={setAccountIndex}
          suiteCue={suiteCue}
          suiteChannel={suiteChannel}
          deviceHints={deviceHints}
          accountList={accountList}
          acctPls={acctPls}
          acctHexStakes={acctHexStakes}
          packSymbol={pack.currency.symbol}
          privacyHide={privacyHide}
          hexModule={hexModule}
          selectListedAccount={selectListedAccount}
          setBagTab={setBagTab}
          pathTemplate={pathTemplate}
          applyPathTemplate={applyPathTemplate}
          walletFavs={walletFavs}
          setWalletFavs={setWalletFavs}
        />

        <BagPanel
          active={activeSess}
          chainId={chainId}
          pack={pack}
          bagTab={bagTab}
          setBagTab={setBagTab}
          hexModule={hexModule}
          acctHexStakes={acctHexStakes}
          balBusy={balBusy}
          balance={balance}
          tokenRows={tokenRows}
          fullBag={fullBag}
          hideZeroBal={hideZeroBal}
          setHideZeroBal={setHideZeroBal}
          favs={favs}
          setFavs={setFavs}
          priceHints={priceHints}
          asset={asset}
          setAsset={setAsset}
          customRows={customRows}
          importAddr={importAddr}
          setImportAddr={setImportAddr}
          importBusy={importBusy}
          setImportBusy={setImportBusy}
          setErr={setErr}
          effectiveRpc={effectiveRpc}
          refreshBalances={refreshBalances}
          bagBusy={bagBusy}
          onLoadFullBag={onLoadFullBag}
          nfts={nfts}
          nftsTruncated={nftsTruncated}
          nftBusy={nftBusy}
          nftErr={nftErr}
          refreshNfts={refreshNfts}
          session={!!session}
          activity={activity}
          actBusy={actBusy}
          actErr={actErr}
          actFilter={actFilter}
          setActFilter={setActFilter}
          actLimit={actLimit}
          setActLimit={setActLimit}
          actHasMore={actHasMore}
          refreshActivity={refreshActivity}
          addressBook={addressBook}
          lastTx={lastTx}
          txStatus={txStatus}
          busy={busy}
          onSpeedUp={onSpeedUp}
          onCancelStuck={onCancelStuck}
          onGotoApprovals={() => setActionTab("approve")}
          onGotoApps={() => setActionTab("apps")}
        />

        <section className="card send">
          <div
            className="action-tabs"
            role="tablist"
            aria-label="Actions"
            onKeyDown={(e) => {
              const order: Array<"send" | "swap" | "approve" | "apps"> =
                chainId === 369
                  ? ["send", "swap", "approve", "apps"]
                  : chainId === 943
                    ? ["send", "approve", "apps"]
                    : ["send", "apps"];
              handleTablistKey(e, order, actionTab, setActionTab);
            }}
          >
            <button
              type="button"
              id="perch-tab-send"
              role="tab"
              aria-selected={actionTab === "send"}
              aria-controls="perch-panel-send"
              tabIndex={actionTab === "send" ? 0 : -1}
              className={actionTab === "send" ? "tab on" : "tab"}
              onClick={() => setActionTab("send")}
            >
              {t("send")}
            </button>
            <button
              type="button"
              id="perch-tab-swap"
              role="tab"
              aria-selected={actionTab === "swap"}
              aria-controls="perch-panel-swap"
              tabIndex={actionTab === "swap" ? 0 : -1}
              className={actionTab === "swap" ? "tab on" : "tab"}
              onClick={() => setActionTab("swap")}
              disabled={chainId !== 369}
              title={
                chainId === 369
                  ? "PulseX V2"
                  : "PulseX swap is mainnet only"
              }
            >
              {t("swap")}
            </button>
            <button
              type="button"
              id="perch-tab-approve"
              role="tab"
              aria-selected={actionTab === "approve"}
              aria-controls="perch-panel-approve"
              tabIndex={actionTab === "approve" ? 0 : -1}
              className={actionTab === "approve" ? "tab on" : "tab"}
              onClick={() => setActionTab("approve")}
              disabled={chainId !== 369 && chainId !== 943}
            >
              {t("approvals")}
            </button>
            <button
              type="button"
              id="perch-tab-apps"
              role="tab"
              aria-selected={actionTab === "apps"}
              aria-controls="perch-panel-apps"
              tabIndex={actionTab === "apps" ? 0 : -1}
              className={actionTab === "apps" ? "tab on" : "tab"}
              onClick={() => setActionTab("apps")}
            >
              {t("apps")}
            </button>
          </div>

          <div
            id="perch-panel-send"
            role="tabpanel"
            aria-labelledby="perch-tab-send"
            hidden={actionTab !== "send"}
          >
            {actionTab === "send" ? (
              <SendPanel
                canSign={canSign}
                chainId={chainId}
                sessionAddress={session?.address ?? null}
                balance={balance}
                asset={asset}
                to={to}
                setTo={setTo}
                setErr={setErr}
                addressBook={addressBook}
                setAddressBook={setAddressBook}
                bookLabelDraft={bookLabelDraft}
                setBookLabelDraft={setBookLabelDraft}
                activity={activity}
                amount={amount}
                setAmount={setAmount}
                selectedToken={selectedToken}
                tokenRows={tokenRows}
                customRows={customRows}
                fullBag={fullBag}
                onMaxSend={onMaxSend}
                nonceHint={nonceHint}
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
                effectiveRpc={effectiveRpc}
                busy={busy}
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
                lastTx={lastTx}
                setLastTx={setLastTx}
                txStatus={txStatus}
                setTxStatus={setTxStatus}
                hashCopied={hashCopied}
                setHashCopied={setHashCopied}
                onSpeedUp={onSpeedUp}
                onCancelStuck={onCancelStuck}
              />
            ) : null}
          </div>

          <div
            id="perch-panel-swap"
            role="tabpanel"
            aria-labelledby="perch-tab-swap"
            hidden={actionTab !== "swap"}
          >
            {actionTab === "swap" ? (
              <SwapPanel
                canSign={canSign}
                chainId={chainId}
                busy={busy}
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
                onGotoApps={() => setActionTab("apps")}
              />
            ) : null}
          </div>

          <div
            id="perch-panel-approve"
            role="tabpanel"
            aria-labelledby="perch-tab-approve"
            hidden={actionTab !== "approve"}
          >
            {actionTab === "approve" ? (
              <ApprovePanel
                active={!!active}
                canSign={canSign}
                busy={busy}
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
              />
            ) : null}
          </div>

          <div
            id="perch-panel-apps"
            role="tabpanel"
            aria-labelledby="perch-tab-apps"
            hidden={actionTab !== "apps"}
          >
            {actionTab === "apps" ? (
              <div className="apps-stack">
                <div className="apps-grid">
                  <MigratePanel
                    chainId={chainId}
                    canSign={canSign}
                    onSwitchPulse={() => {
                      setChainId(369);
                      try {
                        setAsset(nativeSymbol(369));
                      } catch {
                        setAsset("PLS");
                      }
                    }}
                    onGotoApprovals={() => setActionTab("approve")}
                  />
                </div>
                <WcPanel
                  embedded
                  address={canSign && session ? session.address : null}
                  derivationIndex={session?.derivationIndex ?? 0}
                  chainId={chainId}
                  initialUri={deepWcUri}
                  onSwitchChain={(id) => {
                    setChainId(id);
                    try {
                      setAsset(nativeSymbol(id));
                    } catch {
                      setAsset("PLS");
                    }
                  }}
                  onError={(msg) => setErr(msg)}
                />
              </div>
            ) : null}
          </div>
        </section>
      </main>

      <CoreFooter />
      <HubFooter />
      <FaqModal open={faqOpen} onClose={() => setFaqOpen(false)} />
      <OtherSoftwareModal
        open={softwareOpen}
        onClose={() => setSoftwareOpen(false)}
        activeAddress={active?.address ?? null}
      />
      {mascotOn ? (
        <img
          className="mascot"
          src="/mascot-perch.png?v=5"
          alt=""
          width={512}
          height={768}
          decoding="async"
        />
      ) : null}
    </div>
  );
}
