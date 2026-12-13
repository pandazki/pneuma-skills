import * as React from "react";
import { lettering, type Ink } from "./palette";

export const number = (i: number) => String(i + 1).padStart(2, "0");

export function Sun() {
  return (
    <g fill="currentColor">
      {Array.from({ length: 32 }, (_, i) => (
        <path key={i} transform={`rotate(${i * 11.25})`} d="M-2 -15 Q-11 -30 -3 -54 L3 -54 Q-5 -30 1 -15Z" />
      ))}
      <circle r="11" />
    </g>
  );
}

export default function Fan({
  colors,
  selected,
  pick,
}: {
  colors: Ink[];
  selected: number;
  pick: (i: number) => void;
}) {
  const id = React.useId().replace(/[^a-z0-9]/gi, "");
  const url = (name: string) => `url(#${id}${name})`;
  const spread = Math.min(69, (colors.length - 1) * 16);
  return (
    <svg className="sw-fan" viewBox="0 0 760 390" aria-hidden="true">
      <defs>
        <filter id={id + "grain"} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency=".71" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <linearGradient id={id + "metal"} x2="80%" y2="100%">
          {["#77746d", "#fff", "#aba99f", "#fdfcf4", "#74736d"].map((c, i) => (
            <stop key={i} offset={i / 4} stopColor={c} />
          ))}
        </linearGradient>
        <linearGradient id={id + "light"} x2=".8" y2=".45">
          <stop stopColor="#fff" stopOpacity=".12" />
          <stop offset=".55" stopOpacity="0" />
          <stop offset="1" stopOpacity=".07" />
        </linearGradient>
      </defs>
      <g transform="translate(380 303)" fontFamily="Helvetica Neue, Arial, sans-serif">
        {colors.map(({ hex, name }, i) => {
          const front = i === colors.length - 1;
          const angle = spread * ((2 * i) / (colors.length - 1) - 1);
          return (
            <g
              key={i}
              transform={`rotate(${angle})`}
              color={lettering(hex)}
              className="sw-leaf"
              onClick={() => pick(i)}
            >
              <g className="sw-slide" style={{ transform: selected === i ? "translateY(-9px)" : undefined }}>
                <rect
                  x="-66"
                  y="-280"
                  width="132"
                  height="336"
                  rx="6"
                  fill="#fffbee"
                  stroke="#0002"
                  style={{ filter: "drop-shadow(-3px 4px 4px #241b1238)" }}
                />
                <path d="M-66 -24V-274Q-66 -280 -60 -280H60Q66 -280 66 -274V-24Z" fill={hex} />
                <rect x="-66" y="-280" width="132" height="336" rx="6" fill={url("light")} />
                <g fill="currentColor">
                  <text x="-54" y="-247" fontSize="27" fontWeight="700" letterSpacing="-1.6">
                    {number(i)}
                  </text>
                  {i === selected && <circle cx="-14" cy="-254" r="4" />}
                  <path d="M-53 -237 H53" stroke="currentColor" strokeWidth="1.2" />
                  {front && (
                    <>
                      <text x="53" y="-250" fontSize="11" textAnchor="end" fontFamily="monospace">
                        {hex.toUpperCase()}
                      </text>
                      <g transform="translate(0 -165)">
                        <Sun />
                      </g>
                      <text x="-54" y="-73" fontSize="18" fontWeight="700" letterSpacing="-.6">
                        {name.length > 11 ? name.slice(0, 10) + "…" : name}
                      </text>
                      <g transform="translate(-53 -60)">
                        {Array.from({ length: 36 }, (_, j) => (
                          <rect
                            key={j}
                            x={j * 3}
                            width={j % 5 === 0 ? 2 : 1}
                            height={j % 5 === 0 ? 19 : 10}
                          />
                        ))}
                      </g>
                    </>
                  )}
                </g>
                <rect
                  x="-66"
                  y="-280"
                  width="132"
                  height="336"
                  rx="6"
                  filter={url("grain")}
                  opacity=".16"
                  style={{ mixBlendMode: "multiply" }}
                />
              </g>
            </g>
          );
        })}
        <g pointerEvents="none" style={{ filter: "drop-shadow(1px 2px 2px #0005)" }}>
          <circle r="16" fill={url("metal")} stroke="#77746d" />
          <circle r="11" fill={url("metal")} transform="rotate(180)" stroke="#888" />
          <circle r="6" fill="#322f29" stroke="#fff" />
        </g>
      </g>
    </svg>
  );
}
