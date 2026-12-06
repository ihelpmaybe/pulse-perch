/** Arrow / Home / End for horizontal role="tablist" (roving tabindex). */
export function handleTablistKey<T extends string>(
  e: { key: string; preventDefault: () => void },
  order: readonly T[],
  current: T,
  setCurrent: (next: T) => void,
): void {
  if (!order.length) return;
  const i = order.indexOf(current);
  if (i < 0) return;
  let next = i;
  if (e.key === "ArrowRight" || e.key === "ArrowDown") {
    next = (i + 1) % order.length;
  } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
    next = (i - 1 + order.length) % order.length;
  } else if (e.key === "Home") {
    next = 0;
  } else if (e.key === "End") {
    next = order.length - 1;
  } else {
    return;
  }
  e.preventDefault();
  setCurrent(order[next]!);
}
