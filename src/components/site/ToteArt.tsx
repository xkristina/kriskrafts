/**
 * Illustrated sample tote designs, in the bold flat hand-painted style of the
 * owner's inspiration board. These are drawings, not product photos.
 */
export type ToteDesign = "arches" | "hibiscus" | "cherries" | "stripes";

const PETAL_ANGLES = [0, 72, 144, 216, 288];

function Hibiscus({ petal, centre }: { petal: string; centre: string }) {
  return (
    <g>
      {PETAL_ANGLES.map((angle) => (
        <ellipse
          key={angle}
          cx="100"
          cy="141"
          rx="15"
          ry="22"
          fill={petal}
          transform={`rotate(${angle} 100 162)`}
        />
      ))}
      <circle cx="100" cy="162" r="6" fill={centre} />
      <path d="M100 162l22-26" stroke={centre} strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="124" cy="133" r="2.2" fill={centre} />
      <circle cx="119" cy="131" r="2.2" fill={centre} />
      <circle cx="126" cy="139" r="2.2" fill={centre} />
    </g>
  );
}

function Design({ design }: { design: ToteDesign }) {
  switch (design) {
    case "arches":
      return (
        <g>
          <rect x="50" y="110" width="100" height="105" fill="#e3e9d8" />
          <path d="M54 110v22a15 15 0 0 0 30 0v-22z" fill="#4f6b4a" />
          <path d="M84 110v32a15 15 0 0 0 30 0v-32z" fill="#9db58d" />
          <path d="M116 110v20a15 15 0 0 0 30 0v-20z" fill="#4f6b4a" />
          <circle cx="68" cy="166" r="7" fill="#4f6b4a" />
          <path d="M54 215v-18a15 15 0 0 1 30 0v18z" fill="#4f6b4a" />
          <path d="M84 215v-34a15 15 0 0 1 30 0v34z" fill="#9db58d" />
          <path d="M116 215v-20a15 15 0 0 1 30 0v20z" fill="#4f6b4a" />
          <g fill="#1d1f1a" stroke="#1d1f1a" strokeWidth="1.6" strokeLinecap="round">
            <path d="M100 214c2-22 10-40 26-56" fill="none" />
            <path d="M103 198c-8-2-12-8-12-15 7 2 12 8 12 15z" />
            <path d="M107 186c8 0 14-4 17-11-8 0-14 4-17 11z" />
            <path d="M110 176c-7-3-10-9-9-16 7 3 10 9 9 16z" />
            <path d="M117 166c8-1 13-6 15-13-8 1-13 6-15 13z" />
          </g>
        </g>
      );
    case "hibiscus":
      return (
        <g>
          <rect x="50" y="110" width="100" height="105" fill="#cdbbe6" />
          <Hibiscus petal="#7a56a8" centre="#cdbbe6" />
        </g>
      );
    case "cherries":
      return (
        <g>
          <rect x="50" y="110" width="100" height="105" fill="#fbf6ef" />
          {Array.from({ length: 30 }, (_, i) => {
            const col = i % 5;
            const row = Math.floor(i / 5);
            if ((col + row) % 2 === 1) return null;
            return (
              <rect key={i} x={50 + col * 20} y={110 + row * 20} width="20" height="20" fill="#f3c9c4" />
            );
          })}
          <g fill="none" stroke="#2f4a2c" strokeWidth="2.2" strokeLinecap="round">
            <path d="M88 170c2-16 10-28 24-34" />
            <path d="M112 178c-2-16-2-30 0-42" />
          </g>
          <path d="M112 136c8-6 18-6 26-2-7 7-17 8-26 2z" fill="#2f4a2c" />
          <circle cx="87" cy="180" r="12" fill="#a8172f" />
          <circle cx="112" cy="188" r="12" fill="#a8172f" />
          <path d="M80 176c1-3 3-5 6-6M105 184c1-3 3-5 6-6" stroke="#fbf6ef" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </g>
      );
    case "stripes":
      return (
        <g>
          <rect x="50" y="110" width="100" height="105" fill="#fffaf0" />
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x={50 + i * 22} y="110" width="11" height="105" fill="#f6dc86" />
          ))}
          <Hibiscus petal="#f29ac0" centre="#f6dc86" />
        </g>
      );
  }
}

export function ToteArt({ design, className }: { design: ToteDesign; className?: string }) {
  const clipId = `tote-panel-${design}`;
  return (
    <svg viewBox="0 0 200 250" className={className} role="img" aria-label="Illustrated sample tote design">
      <defs>
        <clipPath id={clipId}>
          <rect x="50" y="110" width="100" height="105" rx="2" />
        </clipPath>
      </defs>
      <path d="M68 92C68 18 132 18 132 92" fill="none" stroke="#d9cdb4" strokeWidth="8" strokeLinecap="round" />
      <rect x="28" y="86" width="144" height="152" rx="5" fill="#f3ecdc" stroke="#d9cdb4" strokeWidth="1.5" />
      <g clipPath={`url(#${clipId})`}>
        <Design design={design} />
      </g>
    </svg>
  );
}

/** A zipper pouch painted with the same design as its matching tote. */
export function PouchArt({ design, className }: { design: ToteDesign; className?: string }) {
  const clipId = `pouch-panel-${design}`;
  return (
    <svg viewBox="20 132 160 114" className={className} role="img" aria-label="Illustrated sample pouch design">
      <defs>
        <clipPath id={clipId}>
          <rect x="60" y="164" width="80" height="62" rx="2" />
        </clipPath>
      </defs>
      <rect x="28" y="140" width="144" height="98" rx="10" fill="#f3ecdc" stroke="#d9cdb4" strokeWidth="1.5" />
      <path d="M36 153h128" stroke="#b9ab8c" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="1 4" />
      <rect x="150" y="149" width="14" height="8" rx="2" fill="#b9ab8c" />
      <path d="M164 153h9" stroke="#b9ab8c" strokeWidth="3" strokeLinecap="round" />
      <g clipPath={`url(#${clipId})`}>
        <g transform="translate(20 66.4) scale(0.8)">
          <Design design={design} />
        </g>
      </g>
    </svg>
  );
}
