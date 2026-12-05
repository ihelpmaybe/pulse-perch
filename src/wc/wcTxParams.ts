import type { TxLike } from "./clearSign";

export function txFromParams(params: unknown): TxLike | null {
  if (!Array.isArray(params) || !params[0] || typeof params[0] !== "object") {
    return null;
  }
  return params[0] as TxLike;
}

export function valueToHex(v: unknown): string | undefined {
  if (v == null) return undefined;
  if (typeof v === "bigint") return `0x${v.toString(16)}`;
  if (typeof v === "number") return `0x${Math.floor(v).toString(16)}`;
  const s = String(v);
  if (s.startsWith("0x") || s.startsWith("0X")) return s;
  try {
    return `0x${BigInt(s).toString(16)}`;
  } catch {
    return s;
  }
}
