/** Turns a flat list of x,y pairs into a smooth closed SVG path. */
export function shapePath(points: readonly number[]): string {
  const count = points.length / 2;
  const at = (i: number) => {
    const k = (i % count) * 2;
    return [points[k] ?? 0, points[k + 1] ?? 0] as const;
  };
  const middle = (i: number) => {
    const [ax, ay] = at(i);
    const [bx, by] = at(i + 1);
    return `${((ax + bx) / 2).toFixed(2)} ${((ay + by) / 2).toFixed(2)}`;
  };
  let d = `M${middle(0)}`;
  for (let i = 1; i <= count; i++) {
    const [x, y] = at(i);
    d += `Q${x.toFixed(2)} ${y.toFixed(2)} ${middle(i)}`;
  }
  return `${d}Z`;
}

/** A step between two outlines: 0 is `from`, 1 is `to`. Both need the same number of points. */
export function blendPoints(
  from: readonly number[],
  to: readonly number[],
  amount: number,
): number[] {
  return from.map((value, i) => value + ((to[i] ?? value) - value) * amount);
}
