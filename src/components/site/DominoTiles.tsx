/** A drawn mockup of all 28 tiles in a double-six domino set. */

// Pip spots on a 3 by 3 grid (column, row), for 0 to 6.
const PIPS: [number, number][][] = [
  [],
  [[1, 1]],
  [[2, 0], [0, 2]],
  [[2, 0], [1, 1], [0, 2]],
  [[0, 0], [2, 0], [0, 2], [2, 2]],
  [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]],
  [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]],
];

const TILES: [number, number][] = [];
for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) TILES.push([b, a]);

function Half({ n, y }: { n: number; y: number }) {
  return (
    <>
      {(PIPS[n] ?? []).map(([c, r]) => (
        <circle key={`${c}${r}`} cx={9 + c * 11} cy={y + 9 + r * 11} r={3.6} className="fill-foreground" />
      ))}
    </>
  );
}

function Tile({ top, bottom }: { top: number; bottom: number }) {
  return (
    <svg viewBox="0 0 40 80" className="w-full drop-shadow-sm" role="img" aria-label={`${top} and ${bottom}`}>
      <rect x="1" y="1" width="38" height="78" rx="6" fill="#f6f1e4" stroke="rgba(0,0,0,0.12)" />
      <rect x="5" y="39" width="30" height="2" rx="1" className="fill-foreground" />
      <Half n={top} y={2} />
      <Half n={bottom} y={42} />
    </svg>
  );
}

export function DominoTiles() {
  return (
    <ul className="grid grid-cols-7 gap-x-2 gap-y-4 sm:gap-x-4 md:grid-cols-14">
      {TILES.map(([top, bottom]) => (
        <li key={`${top}-${bottom}`} className="flex flex-col items-center gap-1">
          <Tile top={top} bottom={bottom} />
          <span className="text-[11px] tabular-nums text-muted-foreground">
            {top}|{bottom}
          </span>
        </li>
      ))}
    </ul>
  );
}
