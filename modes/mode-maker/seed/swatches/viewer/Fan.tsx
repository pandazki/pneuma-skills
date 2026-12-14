import * as React from "react";
import { lettering, type Ink } from "./palette";

export const number = (i: number) => String(i + 1).padStart(2, "0");

// All the printing plates use a 100-unit square and one ink. The paper
// showing through a knockout is the live swatch, including after an edit.
function repeat(n: number, shape: React.ReactNode) {
  return Array.from({ length: n }, (_, i) => (
    <g key={i} transform={`rotate(${(360 * i) / n})`}>{shape}</g>
  ));
}

function Star({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <path transform={`translate(${x} ${y}) scale(${r / 10})`}
      d="M0-10Q1-1 9 0Q1 1 0 10Q-1 1-9 0Q-1-1 0-10Z" />
  );
}

function Moon() {
  return (
    <g transform="rotate(42)">
      <path d="M8-42A42 42 0 1 0 41 12A35 35 0 0 1 8-42Z" />
      <Star x={20} y={-14} r={18} /><Star x={-5} y={-3} r={7} />
      <Star x={38} y={-34} r={6} />
    </g>
  );
}

function Orbit() {
  return (
    <g transform="rotate(27)">
      <path d="M-31 3A31 31 0 1 1 31 3C14 7-14 7-31 3ZM-28 13A31 31 0 0 0 28 13Q0 17-28 13" />
      <path d="M-35-6C-72 0-51 12 0 12S72 0 35-6C62 3 36 7 0 7S-62 3-35-6" />
      <Star x={-33} y={-27} r={10} /><Star x={34} y={24} r={8} /><circle cx="34" cy="-25" r="3" />
    </g>
  );
}

function Surf() {
  return (
    <g transform="rotate(12)">
      {[-22, 0, 22].map(y => (
        <path key={y} transform={`translate(0 ${y})`}
          d="M-41 0Q-31-15-13-7T14-4T41-9V3Q31 16 13 8T-14 5T-41 12Z" />
      ))}
    </g>
  );
}

function Bloom() {
  return (
    <>
      {repeat(12, <path d="M-3-10C-4-18-14-46 0-46S4-18 3-10Z" />)}
      <path fillRule="evenodd" d="M-17 0a17 17 0 1 0 34 0a17 17 0 1 0-34 0M-10 0a10 10 0 1 0 20 0a10 10 0 1 0-20 0" />
    </>
  );
}

function Rosette() {
  return <>{repeat(14, <path d="M-2-8Q-17-20-11-43L3-45Q-12-24 0-8Z" />)}</>;
}

function Sunset() {
  return (
    <g transform="rotate(-12)">
      <path d="M-42-4a42 42 0 0 1 84 0ZM-42 1H42L40 10H-40ZM-38 15H38L34 22H-34ZM-29 27H29L22 32H-22ZM-16 37H16Q0 44-16 37Z" />
    </g>
  );
}

function Flare() {
  return (
    <>
      <Star x={-10} y={3} r={46} />
      <Star x={24} y={-26} r={19} />
      <Star x={29} y={22} r={14} />
      <circle cx="-34" cy="-25" r="3.5" />
    </>
  );
}

function Leaf() {
  return (
    <g transform="rotate(20)">
      {[-1, 1].map(d => (
        <g key={d} transform={`scale(${d} 1)`}>
          <path d="M2 41Q40 38 43 1Q11 1 2 41M2 8Q35 6 36-25Q8-23 2 8" />
        </g>
      ))}
      <path d="M0-6Q-19-25 0-47Q19-25 0-6" />
    </g>
  );
}

function Shell() {
  return (
    <g transform="translate(0 34)">
      {Array.from({ length: 9 }, (_, i) => (
        <path key={i} transform={`rotate(${(i - 4) * 14}) scale(${1 - Math.abs(i - 4) * .065})`}
          d="M0 0L-6-62C-7-78 7-78 6-62Z" />
      ))}
      <path d="M-22 3L-19-9L0 0L19-9L22 3Z" />
    </g>
  );
}

function Sun() {
  return (
    <g>
      {repeat(12, <>
        <path d="M-3-27Q-1-39 0-49L3-27Z" />
        <path d="M-3-26C-4-33 3-34 0-44C10-35 0-34 3-26Z" transform="rotate(15)" />
      </>)}
      <circle r="27.3" />
      <g fill="var(--sw-stock)" transform="rotate(6)">
        <circle r="24.8" />
        <g fill="currentColor">
          {[-1, 1].map(d => (
            <g key={d} transform={`scale(${d} 1)`}>
              <ellipse cx="8.1" cy="-5" rx="2.65" ry="6.15" />
              <path d="M4-14Q9-20 14-12Q9-16 4-14" />
              <path d="M13 6Q14 2 18 4" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.6" />
              <path d="M16-1l-2 3m5-3-2 3m5-3-2 3" fill="none" stroke="currentColor" strokeWidth="1" />
            </g>
          ))}
          <path d="M-15 4C-7 14 7 14 15 4C10 21-10 21-15 4" />
          <path d="M1-5Q-5 3 3 1" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" />
        </g>
      </g>
      <Star x={-42} y={-32} r={7} /><Star x={39} y={35} r={6} />
    </g>
  );
}

function Moth() {
  return (
    <g transform="rotate(8)">
      <ellipse rx="3.3" ry="24" />
      {[-1, 1].map(d => (
        <g key={d} transform={`scale(${d} 1)`}>
          <path d="M2-6C17-34 49-45 48-35Q47-7 34 0L11 4C41 0 41 19 21 35Q9 46 3 7" />
          <path d="M0-20Q1-31 10-34" fill="none" stroke="currentColor" strokeWidth="1.7" />
          <circle cx="10" cy="-34" r="2.4" />
          <g fill="var(--sw-stock)">
            <Star x={28} y={-15} r={11} />
            <path d="M9-5Q14-16 24-22Q17-11 9-5M10 9Q21 30 23 22T10 9" />
            <circle cx="37" cy="-27" r="2.8" />
          </g>
          <Star x={40} y={24} r={7} />
        </g>
      ))}
    </g>
  );
}

function Fish() {
  return (
    <g transform="rotate(-15)">
      <path d="M-23 0Q6-45 49 0Q6 45-23 0M-20 0Q-46-27-49-19L-42 0L-49 19Q-46 27-20 0M-12-14L7-32L19-25Z" />
      <g fill="var(--sw-stock)">
        <circle cx="31" cy="-2" r="3.4" />
        {[-9, 0, 9, 18].map(x => (
          <path key={x} d={`M${x}-23q-15 23 0 46q-9-23 0-46`} />
        ))}
      </g>
      <Star x={-24} y={-28} r={11} /><Star x={22} y={34} r={8} />
      <circle cx="47" cy="-18" r="3.4" /><circle cx="39" cy="-28" r="2" />
    </g>
  );
}

// The edition depends on collection order, so renaming an ink or palette
// never replaces its artwork. The last card is always the cover.
const editions = [
  { cover: Sun, marks: [Moon, Orbit, Surf, Bloom, Sunset, Flare, Leaf] },
  { cover: Moth, marks: [Flare, Moon, Bloom, Leaf, Orbit, Rosette, Sunset] },
  { cover: Fish, marks: [Orbit, Surf, Shell, Sunset, Bloom, Flare, Moon] },
];

function Cover({ name, hex, art: Art }: { name: string; hex: string; art: typeof Sun }) {
  // The bars encode the six RGB digits, with a long tick at each nibble.
  const bits = parseInt(hex.slice(1), 16).toString(2).padStart(24, "0");
  const label = name.length > 11 ? name.slice(0, 10) + "…" : name;
  return (
    <g transform="rotate(-90)">
      <g transform="translate(237 0) scale(1.42 1.54)"><Art /></g>
      <g transform="translate(72 0)">
        <text y="-5" fontWeight="700" fontSize={Math.min(26, 140 / label.length)} letterSpacing="-.04em">
          {label}
        </text>
        {Array.from(bits, (bit, i) => (
          <rect key={i} x={i * 3.35} y={5} width={bit === "1" ? 2.5 : 1} height={i % 4 ? 17 : 22} />
        ))}
      </g>
    </g>
  );
}

function Rivet({ metal }: { metal: string }) {
  return (
    <g pointerEvents="none">
      <circle cy="2.5" r="20" fill="#4d371f" opacity=".24" />
      <circle cy="1" r="19" fill="#423e35" />
      <circle r="18.5" fill={metal} stroke="#746f61" />
      <circle r="16" stroke="#fffc" fill="none" />
      <circle r="12" fill={metal} stroke="#58564c" transform="rotate(175)" />
      <circle r="8" fill="#11110f" stroke="#f4edda" strokeWidth="1.3" />
      <path d="M-7 2q7 9 14 0a7.3 7.3 0 0 1-14 0" fill="#918a7e" />
    </g>
  );
}

type FanProps = {
  colors: Ink[];
  selected: number;
  pick: (i: number) => void;
  page: number;
};

export default function Fan({ colors, selected, pick, page }: FanProps) {
  const id = "sw" + React.useId().replace(/[^a-z0-9]/gi, "");
  const url = (name: string) => `url(#${id}${name})`;
  const { marks, cover } = editions[page % editions.length];
  const spread = Math.min(75, (colors.length - 1) * 18);
  const card = { x: -85, y: -375, width: 170, height: 439, rx: 9 };
  // Center the art between this card's left edge and the next card's
  // overlapping edge. The wedge narrows as we add inks to the fan.
  const step = (2 * spread) / (colors.length - 1);
  const theta = step * Math.PI / 180;
  const sin = Math.sin(theta), cos = Math.cos(theta);
  const markX = Math.min(0, (254 * sin - card.width) / (1 + cos));
  const markScale = Math.min(1, (markX + 75) / 50);
  const edge = (y: number) => Math.min(67, (y * sin + card.x) / cos - 17);
  return (
    <svg className="sw-fan" viewBox="-460 -376 920 488" aria-hidden="true">
      <defs>
        <clipPath id={id + "cut"}><rect {...card} /></clipPath>
        <filter id={id + "grain"} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix values=".85 .85 .85 0 -.775  .85 .85 .85 0 -.775  .85 .85 .85 0 -.775  0 0 0 0 1" />
        </filter>
        <filter id={id + "contact"} x="-40%" y="-20%" width="180%" height="140%">
          <feGaussianBlur stdDeviation="4.2" />
        </filter>
        <linearGradient id={id + "metal"} x1="12%" y1="4%" x2="82%" y2="95%">
          {["#5c5951", "#e3e1d9", "#fffef9", "#a5a299", "#77756e", "#d8d5ca", "#fff", "#8b887e"].map((c, i) => (
            <stop key={i} offset={i / 7} stopColor={c} />
          ))}
        </linearGradient>
        <linearGradient id={id + "light"} x1=".12" y1="0" x2=".78" y2=".95">
          <stop stopColor="#fffcf2" stopOpacity=".07" />
          <stop offset=".35" stopColor="#fff" stopOpacity="0" />
          <stop offset=".94" stopColor="#402312" stopOpacity=".10" />
          <stop offset="1" stopColor="#402312" stopOpacity=".03" />
        </linearGradient>
      </defs>
      <g transform="scale(1 .805)" fontFamily="Helvetica Neue, Helvetica, Arial, sans-serif">
        {colors.map(({ hex, name }, i) => {
          const front = i === colors.length - 1;
          const angle = i * step - spread;
          const Mark = marks[i];
          const tight = colors.length === 8;
          const print = lettering(hex) === "#FFFFFF" ? "#fffdf3" : "#141310";
          return (
            <g key={i} transform={`rotate(${angle})`} className="sw-leaf" onClick={() => pick(i)}
              style={{ color: print, "--sw-stock": hex } as React.CSSProperties}>
              <title>{number(i)} · {name} · {hex.toUpperCase()}</title>
              <g className="sw-slide" data-selected={selected === i}>
                <rect {...card} transform="translate(-5 5)" fill="#291909" opacity=".27"
                  pointerEvents="none" filter={url("contact")} />
                <rect {...card} y="-372.5" fill="#d6cfc1" stroke="#534635" strokeOpacity=".35" />
                <rect {...card} y="-374" fill="#fbfaf3" />
                <rect {...card} fill="#fffdf6" />
                <path d="M-85-49V-366Q-85-375-76-375H76Q85-375 85-366V-49Z" fill={hex} />
                <g fill="currentColor">
                  <text x={tight ? -71 : -69} y="-332" fontSize={tight ? 30 : 36} fontWeight="700" letterSpacing="-2.1">{number(i)}</text>
                  <text x={front ? 67 : edge(339)} y="-339" fontSize={tight && !front ? 13 : 15}
                    textAnchor="end" fontFamily="var(--sw-mono)" fontWeight="500">{hex.toUpperCase()}</text>
                  <path d={`M-67-318H${front ? 67 : edge(318)}`} stroke="currentColor" strokeWidth="1.4" />
                  {front ? <Cover name={name} hex={hex} art={cover} /> : (
                    <g transform={`translate(${markX} -254) scale(${markScale})`}>
                      <Mark />
                    </g>
                  )}
                  {selected === i && !front && <circle cx="-58" cy="-149" r="6" />}
                </g>
                <rect {...card} fill={url("light")} stroke="#fff" strokeOpacity=".29" strokeWidth="1.2" />
                <rect {...card} clipPath={url("cut")} filter={url("grain")} opacity=".32" style={{ mixBlendMode: "soft-light" }} />
              </g>
            </g>
          );
        })}
        <Rivet metal={url("metal")} />
      </g>
    </svg>
  );
}
