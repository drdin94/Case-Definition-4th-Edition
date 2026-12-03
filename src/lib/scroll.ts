// Remembers how far down each visited page was, one entry per step in the browser history.
export function scrollMemory(first: string, newId: () => string) {
  const saved = new Map<string, number>();
  let current = first;
  // leavingY: position of the page being left. arriving: id of the history step, if it was visited before.
  return (leavingY: number, arriving: string | undefined) => {
    saved.set(current, leavingY);
    current = arriving ?? newId();
    return { id: current, y: arriving === undefined ? 0 : (saved.get(arriving) ?? 0) };
  };
}
