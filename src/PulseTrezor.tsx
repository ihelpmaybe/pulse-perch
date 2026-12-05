/**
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
  type DeskChainId,
  type RpcOverride,
} from "./chain/client";
import {
  loadAddressBook,
  type BookEntry,
} from "./chain/addressBook";
import { type ScanToken } from "./chain/portfolio";
import { type PackToken } from "./chain/tokens";
import { loadFavorites, loadWalletFavorites } from "./chain/favorites";
import { fetchTokenUsdHints, type PriceHint } from "./chain/prices";
import { type BagTab } from "./ui/BagPanel";
import { PulseDeskShell } from "./ui/PulseDeskShell";
import { buildDeskStatus } from "./ui/deskStatus";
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
import { getFocusable, trapTabKey } from "./a11y/focusTrap";
export type PulseTrezorProps = {
  /** Default PulseChain mainnet (369). */
  defaultChainId?: DeskChainId;
  /** Network select (Pulse + test + ETH peers). Lab: true. */
  showTestnet?: boolean;
  /** Host RPC override; user can also set under Settings. */
  rpc?: RpcOverride;
  /** Settings (RPC). Default true. */
  showSettings?: boolean;
  className?: string;
};


export function PulseTrezor({
  defaultChainId = 369,
  showTestnet = false,
  rpc,
  showSettings = true,
  className,
}: PulseTrezorProps) {
  const [busy, setBusy] = useState(false);
  const bagRef = useRef<{
    clearBagFace: () => void;
    clearLocalBagData: (opts?: {
      face?: boolean;
      addressOnly?: boolean;
    }) => number;
  } | null>(null);
  const sendRef = useRef<{
    clearSendDraft: () => void;
    clearSendHard: () => void;
  } | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [faqOpen, setFaqOpen] = useState(false);
  const [softwareOpen, setSoftwareOpen] = useState(false);
  const [a11y, setA11y] = useState<A11yPrefs>(() => loadA11y());
  const [privacyHide, setPrivacyHide] = useState(() => loadPrivacyHide());
  const [theme, setTheme] = useState<ThemePref>(() => loadTheme());
  const [hexModule, setHexModule] = useState(() => loadHexModule());
  const [mascotOn, setMascotOn] = useState(() => loadMascot());
  const [favs, setFavs] = useState<string[]>(() => loadFavorites(369));
  const [walletFavs, setWalletFavs] = useState<string[]>(() =>
    loadWalletFavorites(),
  );
  const [priceHints, setPriceHints] = useState<PriceHint[]>([]);
  const [deepWcUri, setDeepWcUri] = useState<string | null>(null);
  const settingsRef = useRef<HTMLDivElement | null>(null);
  const settingsBtnRef = useRef<HTMLButtonElement | null>(null);
  const [chainId, setChainId] = useState<DeskChainId>(defaultChainId);
  const [copied, setCopied] = useState(false);
  const [asset, setAsset] = useState<"PLS" | string>("PLS");
  const [nonceHint, setNonceHint] = useState<number | null>(null);
  const [addressBook, setAddressBook] = useState<BookEntry[]>(() =>
    loadAddressBook(),
  );
  const [bookLabelDraft, setBookLabelDraft] = useState("");
  const [actionTab, setActionTab] = useState<
    "send" | "swap" | "approve" | "apps"
  >("send");
  const [bagTab, setBagTab] = useState<BagTab>("tokens");

  const bagRefreshRef = useRef<
    | ((addr: Address, cid: DeskChainId) => void | Promise<void>)
    | null
  >(null);

  const {
    warm,
    suite,
    connecting,
    listing,
    session,
    watch,
    setWatch,
    accountIndex,
    setAccountIndex,
    accountList,
    accountCount,
    accountRange,
    setAccountRange,
    deviceId,
    suiteChannel,
    deviceHints,
    active,
    canSign,
    selectListedAccount,
    onCancelConnect,
    onCancelBusy,
    onLoadAccounts,
    onConnect,
    onAcquireDevice,
    onDisconnect,
    onClearAccounts,
    onForget: onForgetSession,
    pathTemplate,
    applyPathTemplate,
  } = useDeskConnect({
    setErr,
    setBusy,
    chainId,
    rpc,
    onDisconnectExtras: () => {
      sendRef.current?.clearSendDraft();
    },
    onForgetExtras: () => {
      bagRef.current?.clearLocalBagData({ face: true });
      sendRef.current?.clearSendHard();
    },
  });

  function onForget() {
    onForgetSession();
  }

  const {
    pack,
    effectiveRpc,
    activeRpcUrl,
    defaultRpcUrl,
    rpcOptions,
    rpcSelectValue,
    rpcDraft,
    setRpcDraft,
    setRpcCustomMode,
    rpcHealthMs,
    setRpcHealthMs,
    rpcHealth,
    applyRpc,
    onSaveRpc,
  } = useDeskRpc({
    chainId,
    rpc,
    active,
    setErr,
    refreshBalances: (addr, cid) => {
      void bagRefreshRef.current?.(addr, cid);
    },
  });

  const bag = useDeskBag({
    active,
    chainId,
    effectiveRpc,
    bagTab,
    asset,
    setAsset,
    setErr,
  });
  bagRef.current = bag;
  const {
    balance,
    acctPls,
    acctHexStakes,
    balBusy,
    tokenRows,
    customRows,
    fullBag,
    bagBusy,
    activity,
    actBusy,
    actErr,
    actFilter,
    setActFilter,
    actLimit,
    setActLimit,
    actHasMore,
    nfts,
    nftsTruncated,
    nftBusy,
    nftErr,
    hideZeroBal,
    setHideZeroBal,
    importAddr,
    setImportAddr,
    importBusy,
    setImportBusy,
    refreshBalances,
    refreshActivity,
    refreshNfts,
    onLoadFullBag,
    clearLocalBagData,
    applyImportedBag,
  } = bag;
  bagRefreshRef.current = refreshBalances;

  const selectedCore: PackToken | null =
    asset === "PLS"
      ? null
      : tokenRows.find(
          (r) => r.token.address.toLowerCase() === asset.toLowerCase(),
        )?.token ?? null;
  const selectedExtra: ScanToken | null =
    asset === "PLS" || selectedCore
      ? null
      : (fullBag?.tokens.find(
          (t) => t.address.toLowerCase() === asset.toLowerCase(),
        ) ?? null);
  const selectedCustom =
    asset === "PLS" || selectedCore || selectedExtra
      ? null
      : (customRows.find(
          (r) => r.token.address.toLowerCase() === asset.toLowerCase(),
        )?.token ?? null);
  const selectedToken: {
    address: string;
    decimals: number;
    symbol: string;
  } | null = selectedCore
    ? {
        address: selectedCore.address,
        decimals: selectedCore.decimals,
        symbol: selectedCore.symbol,
      }
    : selectedExtra
      ? {
          address: selectedExtra.address,
          decimals: selectedExtra.decimals,
          symbol: selectedExtra.symbol,
        }
      : selectedCustom
        ? {
            address: selectedCustom.address,
            decimals: selectedCustom.decimals,
            symbol: selectedCustom.symbol,
          }
        : null;


  const send = useDeskSend({
    session,
    chainId,
    effectiveRpc,
    currencySymbol: pack.currency.symbol,
    asset,
    selectedToken,
    selectedCustom: selectedCustom ?? null,
    balance,
    tokenRows,
    customRows,
    fullBag,
    addressBook,
    activity,
    setBusy,
    setErr,
    refreshBalances,
    refreshActivity,
  });
  sendRef.current = send;
  const {
    to,
    setTo,
    amount,
    setAmount,
    sendPhase,
    feeHint,
    feePreview,
    gasSpeed,
    setGasSpeed,
    tipGwei,
    setTipGwei,
    maxFeeGwei,
    setMaxFeeGwei,
    lastTx,
    setLastTx,
    setStuckTx,
    txStatus,
    setTxStatus,
    hashCopied,
    setHashCopied,
    nonceOverride,
    setNonceOverride,
    callData,
    setCallData,
    callTo,
    setCallTo,
    customCallOpen,
    setCustomCallOpen,
    mainnetSendAcked,
    mainnetSendAck,
    setMainnetSendAck,
    poisonAck,
    setPoisonAck,
    applyGasSpeed,
    onMaxSend,
    onSend,
    onSpeedUp,
    onCancelStuck,
    onCustomCall,
  } = send;

  const {
    nftApprovals,
    approvals,
    apprMeta,
    apprBusy,
    apprErr,
    revokeSel,
    setRevokeSel,
    approvalKey,
    refreshApprovals,
    onRevokeNft,
    onRevoke,
    onBulkRevoke,
  } = useDeskApprovals({
    active,
    session,
    chainId,
    effectiveRpc,
    fullBag,
    setBusy,
    setErr,
    setLastTx,
    setStuckTx,
    setTxStatus,
    refreshActivity,
  });

  const {
    swapIn,
    setSwapIn,
    swapOut,
    setSwapOut,
    swapAmt,
    setSwapAmt,
    slipBps,
    setSlipBps,
    deadlineMin,
    setDeadlineMin,
    swapQuote,
    setSwapQuote,
    swapQuoteBusy,
    swapNeedApprove,
    refreshSwapQuote,
    onSwapApproveRouter,
    onSwap,
  } = useDeskSwap({
    session,
    chainId,
    effectiveRpc,
    setBusy,
    setErr,
    setLastTx,
    setStuckTx,
    setTxStatus,
    refreshBalances,
    refreshActivity,
  });

  const {
    watchImportBusy,
    setWatchImportBusy,
    exportWatchJson,
    exportBagSnapshot,
    applyWatchImportText,
    onImportWatchFile,
    onImportBagFile,
  } = useDeskWatch({
    active,
    session,
    watch,
    accountList,
    deviceId,
    chainId,
    balance,
    tokenRows,
    customRows,
    fullBag,
    activity,
    nfts,
    nftsTruncated,
    acctHexStakes,
    setWatch,
    setAccountIndex,
    setAddressBook,
    setChainId,
    setErr,
    refreshBalances,
    applyImportedBag,
  });

  const { injectEth, setInjectEth } = useDeskInject({
    session,
    canSign,
    chainId,
    effectiveRpc,
    setChainId,
    setAsset,
    refreshBalances,
  });

  function onCopy() {
    if (!active) return;
    if (privacyHide) {
      setErr("Unhide (dox shield) before copying the address.");
      return;
    }
    void navigator.clipboard.writeText(active.address).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    });
  }

  function togglePrivacyHide() {
    setPrivacyHide((on) => {
      const next = !on;
      savePrivacyHide(next);
      return next;
    });
  }



  useEffect(() => {
    if (!active) {
      setNonceHint(null);
      return;
    }
    let cancelled = false;
    void makePublicClient(chainId, effectiveRpc)
      .getTransactionCount({
        address: active.address as Address,
        blockTag: "pending",
      })
      .then((n) => {
        if (!cancelled) setNonceHint(n);
      })
      .catch(() => {
        if (!cancelled) setNonceHint(null);
      });
    return () => {
      cancelled = true;
    };
  }, [active, chainId, effectiveRpc, lastTx, txStatus]);

  function patchA11y(partial: Partial<A11yPrefs>) {
    setA11y((prev) => {
      const next = { ...prev, ...partial };
      saveA11y(next);
      applyA11y(next);
      return next;
    });
  }

  useDeskDeepLink({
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

  useEffect(() => {
    setFavs(loadFavorites(chainId));
  }, [chainId]);

  useEffect(() => {
    if (chainId !== 369) {
      setPriceHints([]);
      return;
    }
    const addrs = [
      ...tokenRows.map((r) => r.token.address as Address),
      ...customRows.map((r) => r.token.address as Address),
    ];
    if (!addrs.length) {
      setPriceHints([]);
      return;
    }
    let cancelled = false;
    void fetchTokenUsdHints(chainId, addrs).then((hints) => {
      if (!cancelled) setPriceHints(hints);
    });
    return () => {
      cancelled = true;
    };
  }, [chainId, tokenRows, customRows]);

  useEffect(() => {
    if (!settingsOpen) return;
    const root = settingsRef.current;
    const previously = document.activeElement as HTMLElement | null;
    if (root) {
      const first = getFocusable(root)[0];
      first?.focus();
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setSettingsOpen(false);
        return;
      }
      if (root) trapTabKey(e, root);
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      (settingsBtnRef.current || previously)?.focus?.();
    };
  }, [settingsOpen]);

  const { faceErr, rpcStatusLine, suiteCue, a11yLive } = buildDeskStatus({
    chainId,
    err,
    suite,
    warm,
    rpcHealth,
    activePath: active?.derivationPath ?? null,
    connecting,
    listing,
    accountCount,
    busy,
    sendPhase,
    copied,
  });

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
      asset={asset}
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
