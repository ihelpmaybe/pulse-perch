import type { ScanToken } from "../chain/portfolio";

export type SelectedToken = {
  address: string;
  decimals: number;
  symbol: string;
};

type Tokenish = {
  address: string;
  decimals: number;
  symbol: string;
};

/** Resolve bag asset selection → send/approve token shape (or null for native PLS). */
export function resolveSelectedToken(opts: {
  asset: "PLS" | string;
  tokenRows: { token: Tokenish }[];
  fullBagTokens: ScanToken[] | undefined;
  customRows: { token: Tokenish }[];
}): SelectedToken | null {
  const { asset, tokenRows, fullBagTokens, customRows } = opts;
  if (asset === "PLS") return null;

  const selectedCore =
    tokenRows.find(
      (r) => r.token.address.toLowerCase() === asset.toLowerCase(),
    )?.token ?? null;
  if (selectedCore) {
    return {
      address: selectedCore.address,
      decimals: selectedCore.decimals,
      symbol: selectedCore.symbol,
    };
  }

  const selectedExtra =
    fullBagTokens?.find(
      (t) => t.address.toLowerCase() === asset.toLowerCase(),
    ) ?? null;
  if (selectedExtra) {
    return {
      address: selectedExtra.address,
      decimals: selectedExtra.decimals,
      symbol: selectedExtra.symbol,
    };
  }

  const selectedCustom =
    customRows.find(
      (r) => r.token.address.toLowerCase() === asset.toLowerCase(),
    )?.token ?? null;
  if (selectedCustom) {
    return {
      address: selectedCustom.address,
      decimals: selectedCustom.decimals,
      symbol: selectedCustom.symbol,
    };
  }

  return null;
}
