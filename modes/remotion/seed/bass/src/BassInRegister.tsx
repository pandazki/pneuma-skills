// Jazz club broadside, 1964. Cut paper silhouettes and three spot inks on buff stock.
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

const paper = "#f9ebc9";
const red = "#f34224";
const gold = "#ffb924";
const ink = "#161923";
const range = (n: number) => Array.from({length:n}, (_,i) => i);
const body = `M-18 235 C-51 261 -138 247 -145 335
 Q-146 356 -124 385 L-111 379
 C-83 411 -113 457 -158 455 L-145 468
 C-252 590 -132 688 0 681
 C149 680 233 575 145 469 L159 454
 C113 455 89 408 114 379 L125 385
 C181 287 83 265 19 235Z`;
const s = `M159 124 L96 128 L94 80 Q94 59 80 60 Q65 61 66 83
 C63 143 159 154 161 242 L162 303 Q162 386 80 386
 Q-1 386 0 312 L0 252 L66 248 L67 307 Q67 326 81 326
 Q98 326 96 296 C96 222 1 221 1 124 L1 80
 Q1 -2 82 -2 Q160 -2 159 71Z`;

const Title = () => (
  <g fillRule="evenodd">
    <path d="M0 0H88 Q163 0 162 80L162 120 Q161 171 127 181
      Q167 192 167 245V304 Q166 384 86 384H0Z
      M67 56V156H78 Q97 156 96 130V83 Q97 54 77 56Z
      M67 212V327H81 Q101 328 100 301V238 Q100 211 80 212Z"/>
    <path d="M171 384L215 0H306L354 384H284L279 311H241L236 384Z
      M245 254H275L259 85Z"/>
    <path transform="translate(359 2) scale(1 .99)" d={s}/>
    <path transform="translate(531 0)" d={s}/>
  </g>
);

const Star = ({x,y,r,angle=0}:{x:number;y:number;r:number;angle?:number}) => (
  <path transform={`translate(${x} ${y}) rotate(${angle}) scale(${r/50})`}
    d="M0 -56L6 -10L31 -31L12 -4L51 0L10 6L29 32L5 12L-2 55L-7 10L-30 29L-12 5L-50 -2L-10 -6L-32 -34L-5 -12Z"/>
);

const Register = () => <>
  {[28,1252].map(x=>[28,692].map(y=>
    <g key={x+'-'+y} transform={`translate(${x} ${y})`} fill="none" stroke="currentColor" strokeWidth={1.6}>
      <circle r="7"/><path d="M-13 0H13M0 -13V13"/>
    </g>))}
</>;

const typeBlock = "rotate(-3 410 360)";
const instrument = "translate(964 488) rotate(16) translate(0 -488)";
const Brass = () => (
  <g fill={gold} color={gold}>
    <circle cx="1031" cy="328" r="237"/>
    <path fill="url(#screen)" d="M802 370A237 237 0 0 0 1264 370Z"/>
    <g transform={typeBlock}>
      <g transform="translate(79 151)"><Title/></g>
      <path d="M66 554L531 546L526 619L66 615Z"/>
    </g>
    <Star x={815} y={81} r={46} angle={-13}/>
    <Register/>
  </g>
);

const Vermilion = () => (
  <g fill={red} color={red}>
    <g transform={typeBlock}>
      <g transform="translate(73 145)"><Title/></g>
      <path d="M69 114L751 110L753 118L69 119Z"/>
      <text x="550" y="611" fontWeight="1000" textLength="206" lengthAdjust="spacingAndGlyphs" fontSize="82">1964</text>
      <text x="68" y="94" fontSize="43" fontWeight="1000" textLength="130" lengthAdjust="spacingAndGlyphs" transform="translate(15 0) skewX(-10)">LIVE!</text>
    </g>
    <Star x={1194} y={594} r={56} angle={12}/>
    <g transform={instrument}>
      <path d={body}/>
      <path d="M-20 260L-12 101L-22 48Q-36 8 3 6Q40 5 22 52L14 113L24 261Z"/>
    </g>
    <Register/>
  </g>
);

const Woodcut = () => (
  <g transform={instrument} fill={ink}>
    <g clipPath="url(#outline)">
      <path fill="url(#dots)" d="M-57 232Q-172 310 -79 399L-98 490Q-173 591 -48 700H-242V232Z"/>
      <path d="M0 223Q164 304 81 388Q56 442 111 485
       C178 602 46 667 -96 667L3 720L248 671V224Z"/>
      <path fill={red} d="M115 474Q224 600 40 660Q200 581 115 474M61 275Q157 312 103 381Q137 319 61 275"/>
      <path fill={paper} d="M-127 340Q-131 284 -46 266Q-119 299 -127 340
        M-165 565Q-173 511 -114 475Q-155 521 -165 565M-159 582Q-151 610 -127 623L-156 593Z"/>
    </g>
    {[-1,1].map(dir=><g key={dir} transform={`scale(${dir} 1)`}>
      <path d="M53 372C85 380 50 474 92 464C62 450 98 356 53 372Z"/>
      <circle cx="54" cy="380" r="10"/><circle cx="88" cy="457" r="11"/>
      <path d="M53 420L87 415L60 425Z"/>
    </g>)}
    <path d="M-6 671H8L5 761H-4Z"/>
    <path d="M-17 100L15 99L34 415Q0 406 -35 416Z"/>
    <path d="M-16 106L-24 40C-33 -8 38 -1 22 43L15 106Z"/>
    <path fill={red} d="M-16 36C-30 6 23 -1 14 30Q5 50 -9 33Q-17 19 2 17Q-10 26 0 30C17 26 5 5 -10 17Z
      M-14 45L-7 96H-11Z"/>
    {[46,61,77,91].map((y,i)=>
      <g key={y} transform={`translate(0 ${y}) scale(${i%2?1:-1} 1)`}>
        <path d="M10 -2H31V2H10Z"/><ellipse cx="31" rx="6" ry="10"/>
        <path fill={paper} d="M28 -6L30 3L31 -5Z"/>
      </g>)}
    <path fill={paper} d="M-49 466Q-5 454 49 465L41 476L43 491L25 490L22 481Q0 475 -22 482L-26 491H-44L-40 476Z"/>
    <path d="M-37 525Q0 512 37 525L11 662H-12Z"/>
    {range(4).map(i=><g key={i}>
      <path fill="none" stroke={paper} strokeWidth={2.1} d={`M${(i-1.5)*6} 101L${(i-1.5)*15} 464L${(i-1.5)*11} 540`}/>
      <circle cx={(i-1.5)*11} cy="540" r="3" fill={paper}/>
    </g>)}
  </g>
);

const KeyPlate = () => (
  <g fill={ink} color={ink} fontWeight="900">
    <g transform={typeBlock}>
      <g transform="translate(65 137)"><Title/></g>
      <text x="226" y="94" fontSize="42" letterSpacing="5" textLength="530" lengthAdjust="spacingAndGlyphs">THE LOW END TRIO</text>
      <text x="76" y="603" fontSize="58" letterSpacing="-2" textLength="443" lengthAdjust="spacingAndGlyphs">MIDNIGHT JAZZ</text>
      <text x="67" y="656" fontSize="23" letterSpacing="3" textLength="686" lengthAdjust="spacingAndGlyphs">OCT 17  /  THE LANTERN CLUB  /  NEW YORK</text>
    </g>
    <Star x={925} y={151} r={70} angle={9}/>
    <Star x={1190} y={219} r={35} angle={-7}/>
    <Star x={831} y={359} r={31} angle={-18}/>
    <path d="M886 223L814 167L824 151Z M874 237L802 224L808 209Z M1158 383L1230 339L1237 356Z M1164 400L1240 395L1237 410Z"/>
    <Woodcut/>
    <Register/>
  </g>
);

// A fixed tile of irregular ink voids keeps grain stable during the hold.
const grain = (seed:number) => {
  let state = seed;
  const next = () => (state = state * 16807 % 2147483647) / 2147483647;
  const f = (x:number) => x.toFixed(1);
  return range(2600).map(()=>`M${f(next()*211)} ${f(next()*193)}l${f(.3+next()**4*2.4)} -.3`).join("");
};
const light = grain(64);
const dark = grain(17);

const Definitions = () => (
  <defs>
    <clipPath id="outline"><path d={body}/></clipPath>
    <pattern id="dots" width="6" height="6" patternTransform="rotate(25)" patternUnits="userSpaceOnUse">
      <circle cx="3" cy="3" r="1.9" fill={ink}/>
    </pattern>
    <pattern id="screen" width="7" height="7" patternTransform="rotate(-20)" patternUnits="userSpaceOnUse">
      <circle cx="3.5" cy="3.5" r="2.3" fill={paper}/>
    </pattern>
    <pattern id="tooth" width="211" height="193" patternUnits="userSpaceOnUse" fill="none">
      <path d={light} stroke={paper} strokeWidth="1.1" opacity=".35"/>
      <path d={dark} stroke={ink} strokeWidth=".9" opacity=".19"/>
    </pattern>
    <linearGradient id="drum">
      {["#090e17","#31333a","#535457","#292c33","#10111b"].map((c,i)=>
        <stop key={i} offset={i/4} stopColor={c}/>)}
    </linearGradient>
    <linearGradient id="shade">
      <stop stopColor={ink} stopOpacity="0"/><stop offset=".5" stopColor={ink} stopOpacity=".6"/>
      <stop offset="1" stopColor={ink} stopOpacity="0"/>
    </linearGradient>
  </defs>
);

const Roller = ({x,color}:{x:number;color:string}) => (
  <g transform={`translate(${x} 0)`}>
    <rect x="-112" width="236" height="720" fill="url(#shade)"/>
    <rect x="-76" width="152" height="720" fill={ink}/>
    <rect x="-69" width="138" height="720" fill={color}/>
    <rect x="-68" width="136" height="720" fill="url(#drum)" opacity=".48"/>
    {range(18).map(i=>{
      const phase = i*Math.PI/9 + x/68;
      if (Math.cos(phase)<0) return null;
      return <path key={i} d={`M${68*Math.sin(phase)} 0v720`} stroke={paper} strokeWidth={i===0?6:1} opacity={i===0?.32:.13}/>;
    })}
    {[0,720].map(y=><g key={y} transform={`translate(0 ${y}) scale(1 ${y?-1:1})`}>
      <rect x="-81" width="162" height="77" rx="7" fill="url(#drum)" stroke={ink} strokeWidth="4"/>
      <path d="M-77 63H77M-77 69H77" stroke={paper} opacity=".42" strokeWidth="2"/>
      {range(13).map(i=><rect key={i} x={-78+i*12} y="53" width="7" height="23" fill={ink}/>)}
      <circle cy="15" r="33" fill={ink} stroke="#838078" strokeWidth="4"/>
      <g transform={`translate(0 15) rotate(${x*1.5})`}>
        <path d="M-20 0L-10 -17H10L20 0L10 17H-10Z" fill={paper}/>
        <path d="M-13 0H13" stroke={ink} strokeWidth="5"/>
      </g>
    </g>)}
  </g>
);

export const BassInRegister = () => {
  const frame = useCurrentFrame();
  const track = (times:number[],values:number[]) => interpolate(frame,times,values,{
    extrapolateLeft:"clamp", extrapolateRight:"clamp"
  });
  // Sheet coordinates. Each travelling contact line is also the print boundary.
  const first = track([0,9,43,54],[894,792,-92,-152]);
  const second = track([57,66,110,120],[-152,-85,1365,1432]);
  const drift = track([51,57,63],[1,-.1,0]);
  const lock = track([121,127,131,136],[1,-.14,.035,0]);
  const feed = track([0,45,54,59,114,124,128,136],[6,6,-3,0,0,-7,2,0]);
  return (
    <AbsoluteFill style={{backgroundColor:paper}}>
      <svg viewBox="0 0 1280 720" width="100%" height="100%"
        fontFamily="'Helvetica Neue', Helvetica, sans-serif" fontWeight="bold">
        <Definitions/>
        <clipPath id="first"><rect x={first} width="1700" height="720"/></clipPath>
        <clipPath id="second"><rect width={Math.max(0,second)} height="720"/></clipPath>
        <g transform={`translate(0 ${feed})`}>
          <Brass/>
          <g clipPath="url(#first)">
            <g transform={`translate(${-29*drift} ${18*drift})`}><Vermilion/></g>
          </g>
          <g clipPath="url(#second)">
            <g transform={`translate(${24*lock} ${-19*lock})`}><KeyPlate/></g>
          </g>
          <rect y="-10" width="1280" height="740" fill="url(#tooth)"/>
        </g>
        {frame<54 && <Roller x={first} color={red}/>}
        {frame>=57 && frame<120 && <Roller x={second} color={ink}/>}
      </svg>
    </AbsoluteFill>
  );
};
