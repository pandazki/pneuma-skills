// A club bill in four spot inks. Cut display type, a low slung bass and a
// single pizzicato note that springs out of the print as the plates lock.
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

const paper = "#fff1cf";
const flame = "#f33b21";
const honey = "#ffb810";
const blue = "#087986";
const black = "#101b29";
const rust = "#ae281c";
const W = 1280;
const H = 720;
const range = (n: number) => Array.from({length: n}, (_, i) => i);
const slope = "skewY(-4.5)";
const bass = "translate(888 480) rotate(16) translate(0 -480)";

// Small metal sorts. Each is drawn in a 20 × 30 em. Width, tracking and
// rake change with the line of type. No dependence on the host's fonts.
const sorts: Record<string, string> = {
  A: "M0 30L6 0H14L20 30H13.5L12.6 24H7L6 30ZM8 18.5H11.8L10 7Z",
  B: "M1 0H11Q19 0 19 7.5Q19 13 15 14Q20 15 20 21Q20 30 11 30H1ZM7.5 5V12H10Q12.6 12 12.6 8.5Q12.6 5 10 5ZM7.5 17V25H10Q13 25 13 21Q13 17 10 17Z",
  C: "M19.7 11H13V8Q13 4.8 10 4.8Q7.2 4.8 7.2 8V22Q7.2 25 10 25Q13 25 13 22V18H19.7V21Q19.7 30.5 10 30.5Q.4 30.5.4 21V9Q.4-.5 10-.5Q19.7-.5 19.7 9Z",
  D: "M1 0H10Q19.5 0 19.5 9V21Q19.5 30 10 30H1ZM7.6 5.5V24.5H9.6Q13 24.5 13 21V9Q13 5.5 9.6 5.5Z",
  E: "M1 0H19V5.8H7.6V11.8H17V17.5H7.6V24H19V30H1Z",
  G: "M19.5 10H13V8Q13 4.8 10 4.8Q7 4.8 7 8V22Q7 25.4 10 25.4Q13.4 25.4 13.4 21V18H10V13H19.5V30H15L14.5 27Q12.7 30.5 8 30.5Q.4 30.5.4 21V9Q.4-.5 10-.5Q19.5-.5 19.5 9Z",
  H: "M1 0H7.6V11.5H12.5V0H19V30H12.5V17.5H7.6V30H1Z",
  I: "M1 0H8V30H1Z",
  J: "M12.5 0H19V21Q19 30.5 9.5 30.5Q.2 30.5.2 21V17.6H6.7V21Q6.7 25 9.5 25Q12.5 25 12.5 21Z",
  K: "M1 0H7.5V12L13 0H20L13 13L20.5 30H13L9 19L7.5 21V30H1Z",
  L: "M1 0H7.8V24H18V30H1Z",
  M: "M1 0H10L13 16L16 0H25V30H19V10L15 30H10.6L7 10V30H1Z",
  N: "M1 0H8L13.5 17V0H19.5V30H12.5L7 14V30H1Z",
  O: "M.3 9Q.3-.6 10-.6Q19.7-.6 19.7 9V21Q19.7 30.6 10 30.6Q.3 30.6.3 21ZM7 8V22Q7 25.1 10 25.1Q13 25.1 13 22V8Q13 4.9 10 4.9Q7 4.9 7 8Z",
  R: "M1 0H11Q19.5 0 19.5 9Q19.5 15 15.3 17L20 30H13L9.5 18.4H7.6V30H1ZM7.6 5.3V13H10Q13 13 13 9Q13 5.3 10 5.3Z",
  T: "M0 0H20V6H13.4V30H6.6V6H0Z",
  U: "M.8 0H7.4V22Q7.4 25 10.1 25Q12.8 25 12.8 22V0H19.4V21Q19.4 30.5 10 30.5Q.8 30.5.8 21Z",
  W: "M0 0H6.5L8.5 19L11.5 0H17L19.8 19L22 0H28L23 30H16.5L14 13L11.5 30H5Z",
  Y: "M-.4 0H7L10.4 11L13.8 0H20.5L13.5 18V30H6.8V18Z",
  Z: "M1 0H19V5L8 24H19V30H0V25L11 6H1Z",
  1: "M0 4L8 0H12V30H5.4V7.9L0 10Z",
  4: "M0 18L9 0H17V17H20V23H17V30H10.6V23H0ZM5.5 17H10.6V6Z",
  6: "M19 8.5H12.8Q12.8 4.6 10 4.6Q6.7 4.6 6.7 12.8Q8.3 10.4 12.4 10.4Q20 10.4 20 20Q20 30.5 10.4 30.5Q0 30.5 0 17V13Q0-.5 10-.5Q19-.5 19 8.5ZM7 20Q7 25.4 10.3 25.4Q13.6 25.4 13.6 20Q13.6 15.5 10.3 15.5Q7 15.5 7 20Z",
  7: "M.5 0H19V5L9 30H1.6L12 6H.5Z",
  9: "M1 21.5H7.2Q7.2 25.4 10 25.4Q13.3 25.4 13.3 17.2Q11.7 19.6 7.6 19.6Q0 19.6 0 10Q0-.5 9.6-.5Q20-.5 20 13V17Q20 30.5 10 30.5Q1 30.5 1 21.5ZM13 10Q13 4.6 9.7 4.6Q6.4 4.6 6.4 10Q6.4 14.5 9.7 14.5Q13 14.5 13 10Z",
};
const widths: Record<string, number> = {" ": 10, I: 9, L: 18, M: 26, W: 28, 1: 13};
type LineProps = {
  words: string; x: number; y: number; w: number; h: number; gap: number;
};
const Line = ({words, x, y, w, h, gap}: LineProps) => {
  let pen = 0;
  const letters = [...words].map((c, i) => {
    const origin = pen;
    pen += (widths[c] ?? 20) + gap;
    return c !== " " && <path key={i} transform={`translate(${origin} 0)`} d={sorts[c]}/>;
  });
  return (
    <g fillRule="evenodd" transform={`translate(${x} ${y}) scale(${w / (pen - gap)} ${h / 30})`}>
      {letters}
    </g>
  );
};

// Cut the four big blocks separately, with different stress in the two S's.
const Headline = () => (
  <g fillRule="evenodd" transform="translate(0 23) scale(1 .94)">
    <path d="M46 171L127 164C175 159 195 182 195 231L196 272
      Q197 321 166 333Q207 346 206 404L206 458
      Q206 525 146 529L57 535Z
      M108 218L111 312L120 311Q138 309 137 285L136 240Q136 215 118 217Z
      M112 364L115 478L129 477Q147 475 146 451L144 391Q144 361 125 363Z"/>
    <path d="M207 533L247 158L325 161L371 530L306 531L301 464
      L272 466L268 533Z M274 410L298 409L285 249Z"/>
    <path d="M511 269L454 278L454 232Q453 208 440 209
      Q424 210 426 237C428 298 508 321 511 400L513 456
      C516 516 481 539 437 538Q369 538 368 461L368 410
      L425 400L425 458Q426 482 441 480Q455 479 454 454
      C451 373 369 361 368 270L368 234Q367 155 439 154Q511 153 511 227Z"/>
    <path d="M665 272L608 276L609 231Q610 209 595 209
      Q580 209 580 236C581 298 664 316 663 410L662 462
      Q660 540 585 537Q515 535 518 457L521 407
      L578 401L577 461Q577 481 591 482Q606 483 605 452
      C605 383 521 359 522 276L523 228
      C524 168 554 153 599 154Q670 154 667 223Z"/>
  </g>
);

const Spark = ({x, y, r, turn = 0}: {x: number; y: number; r: number; turn?: number}) => (
  <path transform={`translate(${x} ${y}) rotate(${turn}) scale(${r / 40})`}
    d="M-1-48L5-11L26-29L11-5L40-2L11 4L30 27L5 10L1 46L-5 10L-28 29L-11 5L-42 0L-10-5L-33-28L-6-11Z"/>
);

const Live = () => (
  <g transform="translate(48 61) rotate(-3)" fill={flame}>
    <path d="M0 64L18 3L36 0L16 51L46 44L43 58L3 68Z
      M47 57L63 9L78 7L60 56Z M81 8L96 9L87 43L113 5L127 7L84 57L72 55Z
      M107 56L132 7L163 8L160 18L140 19L134 29L154 27L149 37L130 38L125 46L150 45L145 56Z
      M160 42L177 4L195 6L170 44Z M153 58L158 47L169 48L165 59Z"/>
    <path d="M-4 80Q59 61 172 68L152 70L167 71Q54 73 1 87L16 81Z"/>
  </g>
);
const Underprint = () => (
  <g transform={slope} fill={flame}>
    <Live/>
    <g transform="translate(10 13)"><Headline/></g>
    <path d="M43 566L472 562L461 566L482 565L470 631L61 637L39 638L48 632Z"/>
    <g fill={paper} transform="translate(38 0) skewX(-3.5)">
      <Line words="MIDNIGHT JAZZ" x={63} y={580} w={389} h={43} gap={4}/>
    </g>
    <path d="M196 652L200 661L210 664L200 667L196 677L192 668L182 664L192 661Z
      M494 652L498 661L508 664L498 667L494 677L490 668L480 664L490 661Z"/>
  </g>
);
const Imprint = () => (
  <g transform={slope} fill={black}>
    <Headline/>
    <Line words="1964" x={493} y={568} w={164} h={62} gap={1.7}/>
    <Line words="OCT 17" x={50} y={654} w={118} h={21} gap={4.7}/>
    <Line words="THE LANTERN CLUB" x={224} y={654} w={241} h={21} gap={4.7}/>
    <Line words="NEW YORK" x={522} y={654} w={142} h={21} gap={4.7}/>
  </g>
);

// The scroll, fingerboard, stopping hand and strings share a local axis
// that turns about the bridge. The plucking hand pivots at the cuff.
const outline = `M-23 232C-68 262-160 260-140 354L-133 378L-118 372
  C-88 407-117 452-165 449L-155 464
  C-267 582-131 675-5 670C158 671 246 568 151 461
  L161 446C114 448 92 404 118 371L131 377
  C185 264 70 266 20 232Z`;
const rib = `M43 245C88 275 126 309 83 377Q61 425 106 469
 C184 584 68 675-79 659C75 703 208 601 167 494L151 461L161 446
 C114 448 92 404 118 371L131 377C178 277 90 270 43 245Z`;
const shade = `M-140 353Q-154 281-47 252Q-122 299-91 370L-122 397L-119 373L-133 378Z
 M-147 458Q-90 449-88 398Q-81 425-117 478
 Q-184 561-94 635C-177 595-193 529-147 458Z`;
const neck = "M-16 109L-24 46C-32-3 37-2 25 47L16 111L36 398Q0 389-36 398Z";
const tail = "M-36 516Q0 505 36 516L10 639L6 679L-8 679L-13 638Z";
const hole = `M48 384C62 372 83 380 79 414C76 437 65 466 90 476
 C105 482 106 458 91 458Q79 458 85 471
 C72 454 100 429 90 393C83 368 52 361 45 376Z`;
const Pegs = ({proof = false}: {proof?: boolean}) => (
  <>
    {[49, 67, 83, 99].map((y, i) => (
      <g key={y} transform={`translate(0 ${y}) scale(${i % 2 ? 1 : -1} 1)`}>
        <path d="M12-3L30-4L31 3H14Z"/>
        <path d="M27 1Q27-14 36-12Q45-12 44 0Q45 13 35 12Q26 11 27 1Z"/>
        <path fill={honey} d="M30 0Q30-10 36-9L33 5Z"/>
        <circle cx="9" r="4" fill={proof ? flame : blue}/>
      </g>
    ))}
  </>
);

const BassColor = () => (
  <g transform={bass} fill={flame}>
    <path d={outline}/>
    <path d={neck} fill={rust}/>
    <Pegs proof/>
    <path fill={paper} d="M-16 41Q-27 13 5 15Q28 21 13 41Q16 22-3 24Q-15 24-16 41Z"/>
    <path fill={rust} d={tail}/>
    <path d="M-12 109L-26 392L-15 111Z M11 109L29 392L15 111Z" fill={paper}/>
    <path fill={rust} d={rib}/>
    <path fill="url(#redDots)" d={shade}/>
    <path fill={paper} d="M-134 344Q-140 289-56 269Q-116 296-134 344Z
      M-172 546Q-175 496-115 461Q-161 502-172 546Z
      M-168 563L-153 588L-163 578Z
      M-109 316L-122 331L-118 319Z"/>
  </g>
);

const Fingerboard = () => (
  <g transform={bass} fill={blue}>
    <path d={neck}/>
    <path d={tail}/>
    <path d="M-7 661H7V773H-7Z"/>
    <path d={rib}/>
    <path d={shade} fill="url(#seaDots)"/>
    <path fill={honey} d="M-15 38Q-26 12 9 17Q28 28 10 46Q21 23-4 25Q-12 27-15 38Z"/>
    {[-1,1].map(side => (
      <path key={side} transform={`translate(2 3) scale(${side} 1)`} d={hole}/>
    ))}
  </g>
);

const BassKey = ({pull}: {pull: number}) => (
  <g transform={bass} fill={black}>
    <path fill="url(#inkDots)" d="M-98 626Q42 659 111 556Q90 655-35 660Z M-38 392L-22 256L-65 361Z"/>
    <path d="M-4 669H6L4 766H-3Z"/>
    <path fill={paper} d="M151 461C228 538 185 609 98 651C173 620 246 555 151 461Z
      M128 378C109 403 128 430 158 440Q109 436 128 378Z"/>
    <path d="M83 263Q163 292 112 371Q75 408 125 459
      C181 528 142 640 18 663Q188 644 186 545Q186 498 151 461L161 446
      C114 448 92 404 118 371L131 377Q169 294 83 263Z"/>
    <path fill={flame} d="M142 470C200 547 158 614 82 639Q186 579 142 470Z
      M121 361Q142 318 111 291Q151 313 121 361Z"/>
    <path d="M-116 370Q-84 421-142 451Q-75 433-116 370Z
      M-121 630Q-52 663 35 652L12 670Q-66 675-121 630Z"/>
    {[-1,1].map(side => (
      <g key={side} transform={`scale(${side} 1)`}>
        <path d={hole}/>
        <circle cx="54" cy="381" r="12"/>
        <circle cx="91" cy="468" r="12"/>
        <path d="M64 429L94 420L87 427L95 429L68 432L76 428Z"/>
        <path d="M87 419Q93 394 77 380" fill="none" stroke={rust} strokeWidth="2"/>
      </g>
    ))}
    <path d={neck}/>
    <path d="M-23 47Q-37 12-4 10Q27 7 26 35Q27 62-2 59Z"/>
    <path d="M-18 40C-29 12 13 5 19 28Q23 52 2 51C-18 49-15 22 2 24
      Q13 25 10 37Q7 28 0 32Q-8 39 4 43Q19 43 12 26Q6 14-10 23Z
      M-17 55L-9 94L-8 60Z" fill={flame}/>
    <path d="M-21 35Q-18 11 7 16Q-13 16-21 35Z" fill={paper}/>
    <Pegs/>
    <path fill={paper} d="M-18 111L18 109L17 114L-17 115Z"/>
    <path d="M-49 473Q0 456 51 473L43 485L44 502L25 501L23 493Q0 485-23 493L-26 502H-44L-42 486Z"/>
    <path fill={paper} fillRule="evenodd" d="M-53 469Q-2 452 51 468L43 476Q35 490 44 495L27 495
      Q25 481 0 482Q-25 482-27 495L-46 496Q-34 483-53 469Z
      M-33 475L-25 471L-30 481Z M30 480L26 471L34 475Z"/>
    <path d={tail}/>
    <path fill={blue} d="M-30 521L-16 563L-22 519Z M-12 586L0 633L-7 631Z"/>
    {range(4).map(i => {
      const start = (i - 1.5) * 6.4;
      const end = (i - 1.5) * 16;
      const bend = i === 1 ? pull : 0;
      const stop = start + (end - start) * (90 / 357);
      return (
        <g key={i}>
          <path fill="none" stroke={paper} strokeWidth={2.8 - i * .29}
            d={`M${start} 111L${stop} 201L${start + (end - start) * (276 / 357) + bend} 387L${end} 468L${end * .77} 533`}/>
          <circle cx={end * .77} cy="533" r={3.5 - i * .35} fill={honey}/>
        </g>
      );
    })}
  </g>
);

const face = `M1046 128L1052 175L1024 221L1047 215L1042 229L1051 232
  L1048 243L1059 245Q1060 279 1095 253L1123 236L1133 262
  L1205 221L1161 168L1157 89Z`;
const hair = `M1049 158L1028 113L1038 119L1028 92L1044 101
  C1044 78 1117 29 1166 59Q1204 69 1201 115L1196 108
  L1194 142L1191 135L1184 173L1169 182L1158 160
  C1166 138 1142 129 1135 153L1137 179L1127 182L1109 131
  L1115 110Q1096 132 1052 140Z`;
const shades = `M1026 180L1110 139L1144 143L1145 149L1116 148
  Q1121 180 1095 187Q1076 194 1068 170L1061 174
  Q1064 197 1052 202Q1039 207 1033 188L1029 188Z`;
const coat = `M940 312L1026 287L1107 249L1202 197
  L1232 214Q1310 228 1320 267V755H933L987 567Z`;
const shirt = "M1075 285L1198 202L1101 371L1025 323Z";
const bow = "M1089 299L1076 278L1103 280L1129 255L1140 289L1109 286Z";

// The same head pivot belongs to every separation, so the figure can
// mark the beat without disturbing the registration of the sunglasses.
type Pose = {nod: number};
const head = (nod: number) =>
  `translate(${26 + 6 * nod} ${3 + 4 * nod}) rotate(${-5.5 * nod} 1150 165)`;

const PlayerColor = ({nod}: Pose) => (
  <g fill={flame}>
    <path d={coat}/>
    <path fill="url(#redDots)" d="M1010 401L1300 368V752H942Z"/>
    <path d={shirt} fill={paper}/>
    <path d={bow} transform="translate(2 12)"/>
    <g transform={head(nod)}>
      <path d={face}/>
      <path d={hair} fill="url(#redDots)"/>
      <path d={shades} fill={rust}/>
      <path d="M1080 166L1087 161L1084 179Z M1046 227L1083 222L1056 232Z" fill={paper}/>
      <path d="M1085 197L1118 174L1129 197L1091 235Z" fill="url(#redDots)"/>
      <path d="M1036 211L1054 183L1049 205Z M1066 246L1081 242L1069 250Z" fill={paper}/>
    </g>
  </g>
);

const PlayerBlue = ({nod}: Pose) => (
  <g fill={blue}>
    <path d={coat}/>
    <path d={shirt} fill={paper}/>
    <path d={bow} transform="translate(2 12)" fill={flame}/>
    <g transform={head(nod)}>
      <path d={hair}/>
      <path d={shades}/>
      <path d="M1118 197L1094 255L1154 210Z" fill="url(#seaDots)"/>
    </g>
  </g>
);

const PlayerKey = ({nod}: Pose) => (
  <g fill={black}>
    {/* Wide lapel, narrow pinstripes, silk bow. */}
    <path d={coat} transform="translate(4 4)"/>
    <path fill={blue} d="M1218 203L1133 343L1235 261L1207 257L1254 226Z
      M1084 267L1038 343L1002 293Z M1159 370L1224 294L1207 340L1281 296L1251 334Z"/>
    <path fill={paper} d="M1220 213L1149 319L1224 219Z M1247 228L1202 257L1237 260L1209 255Z"/>
    <path d={shirt} fill={paper}/>
    <path d="M1101 291L1117 317L1217 200L1204 190Z" fill={paper}/>
    <path d="M1109 296L1119 318L1186 237L1117 305Z"/>
    <path d="M1109 324L1105 343" fill="none" stroke={blue} strokeWidth="2"/>
    <g transform="translate(2 12)">
      <path d={bow}/>
      <path d="M1078 281L1097 283L1086 287L1092 290L1088 295Z M1107 281L1128 264L1134 283L1119 282L1129 277Z" fill={flame}/>
      <path d="M1100 280L1105 278L1108 285L1104 286Z" fill={honey}/>
    </g>
    <path d="M1223 511L1172 747H984L1115 533Z" fill={blue}/>
    <path d="M1170 537L1092 733H1060L1136 530Z M1306 514L1232 584L1263 585L1187 714L1218 576Z"/>
    <path d="M1236 512L1201 549L1264 529L1208 566L1181 564Z" fill={blue}/>
    <path fill="url(#inkDots)" d="M1252 510L1210 749H1000L1100 600Z"/>
    <path d="M1030 572L1160 546L1061 584L1119 577L1004 602Z"/>
    <path d="M1113 548L1048 738 M1182 561L1123 742 M1196 565L1141 743
      M1214 573L1162 744 M1244 568L1202 748 M1282 563L1242 743"
      stroke={paper} fill="none" strokeWidth="2"/>
    {/* Tilted profile. Red paper cuts are left open at the jaw and ear. */}
    <g transform={head(nod)}>
      <path d="M1161 163L1185 193L1124 249L1117 231L1068 261L1108 220L1086 227L1131 175Z"/>
      <path d={hair} transform="translate(2 -3)"/>
      <path d="M1047 116C1084 82 1120 62 1157 72L1139 65Q1168 64 1183 86
        Q1144 58 1079 106L1091 92Z" fill={blue}/>
      <path d="M1056 114L1110 81L1088 101Z M1161 71L1176 82L1170 73Z" fill={paper}/>
      <path d="M1143 167Q1136 145 1151 144Q1166 146 1151 169L1150 162L1144 163L1151 151Q1145 149 1143 167Z"/>
      <path d="M1149 139Q1164 144 1161 159L1167 146L1163 138Z" fill={honey}/>
      <path d="M1080 200L1127 182L1093 213Z" fill="url(#inkDots)"/>
      <path d="M1065 161Q1082 133 1099 137Z M1051 155L1031 174L1052 163Z"/>
      <path d={shades}/>
      <path d="M1074 166L1084 161L1081 181L1078 179Z
        M1087 160L1091 158L1087 181L1084 182Z
        M1037 183L1043 180L1043 196L1040 192Z" fill={paper}/>
      <path d="M1105 155Q1106 173 1094 179L1103 157Z" fill={blue}/>
      <path d="M1057 190L1032 216L1058 209L1022 223Z M1042 225L1064 211L1087 217L1043 229Z
        M1049 232L1085 223L1061 236Z M1059 245L1074 250L1104 224L1085 246L1101 241L1063 282L1061 266L1054 271Z"/>
      <path d="M1058 231L1076 226L1063 231Z" fill={paper}/>
    </g>
  </g>
);

const StopHand = () => (
  <g transform={bass} fill={black}>
    <path d="M-73 249L-94 185L-69 150L-24 131L-13 138L-20 205L-37 245Z"/>
    <path d="M-78 254L-106 211L-69 189L-54 232Z" fill={paper}/>
    <path d="M-119 278L-116 225L-76 206L-57 248Q-102 258-119 278Z"/>
    <path d="M-111 232L-96 224L-115 265Z" fill={blue}/>
    <path d="M15 211L24 163Q39 156 36 176L29 203Z"/>
    <path fill={flame} d="M22 199L27 167Q34 168 32 177Z"/>
    <path d="M-91 189L-66 149L-25 130L13 139Q17 156-4 155
      L-27 150L-44 161L-4 156L18 166Q20 178 6 180L-18 175
      L-44 183L-14 179L9 190Q12 206-16 198L-29 197
      L-43 204L-21 202L-9 212Q-10 223-38 220L-64 235Z"/>
    <path fill={flame} d="M-86 189L-64 154L-27 135L9 142
      Q10 152-3 151L-28 145L-61 166L-17 160L13 168
      Q12 177 0 174L-19 170L-62 188L-15 183L4 191Q4 198-14 193
      L-31 192L-59 208L-24 206L-14 212L-41 216L-64 228Z"/>
    <path fill={honey} d="M-81 184L-62 156L-32 142L-58 161Z
      M-59 174L-24 164L-50 177Z M-53 194L-33 188L-53 199Z"/>
    <path d="M-74 190L-64 198L-68 184Z M-67 207L-46 214L-62 216Z"/>
    <path fill={paper} d="M-29 137L-9 141L-27 141Z M-15 162L6 168L-11 166Z"/>
  </g>
);

const Sleeve = () => (
  <g transform="translate(7 -15)" fill={black}>
    <path d="M1288 280L1300 444Q1290 504 1211 493L1059 459L1005 435L1021 342
      L1094 351L1217 345Z"/>
    <path d="M1263 271L1212 346L1079 351L1179 358L1150 370L1244 349L1221 343Z" fill={blue}/>
    <path fill={paper} d="M1215 350L1115 355L1223 354L1246 337Z
      M1236 362L1170 379L1229 369Z M1249 473L1151 460L1222 474Z"/>
    <path d="M1076 435L1274 484L1154 478L1240 516L1072 463Z" fill={blue}/>
    <path d="M1094 442L1201 473L1134 463L1187 482L1076 453Z"/>
    <path fill="url(#seaDots)" d="M1295 337L1203 435L1122 440L1278 474Z"/>
    <path d="M1069 353L1016 349L1006 434L1059 454Z" fill={paper}/>
    <path d="M1059 377L1051 445L1021 434L1047 437Z" fill={blue}/>
    <path d="M1028 411L1041 414L1038 427L1025 424Z"/>
    <path d="M1027 410L1037 412L1035 421L1025 419Z" fill={honey}/>
    {[1090,1119,1149].map((cx, i) => (
      <g key={cx} transform={`translate(${cx} ${417 + i * 6})`}>
        <circle r="8" fill={blue}/>
        <path fill={honey} d="M-8-1Q-5-11 5-5L-3-3L-6 5Z"/>
      </g>
    ))}
  </g>
);

const Pluck = ({reach}: {reach: number}) => (
  <g transform={`translate(1029 354) scale(${1 - reach / 123} 1) translate(-1021 -369)`} fill={black}>
    <path d="M955 430L967 443Q977 449 1002 420L999 407Z"/>
    <path d="M963 431L969 437Q975 441 994 418Z" fill={flame}/>
    <path d="M1025 356L989 347L951 321L927 332Q919 344 937 350
      L949 346L964 355L936 363L896 394Q884 408 899 417L915 412
      L910 422Q909 441 927 436L944 425Q942 447 960 439L981 424L1014 424Z"/>
    <path fill={flame} d="M1021 359L986 351L951 326L931 335Q930 345 941 343
      L951 341L976 356L938 367L898 396Q891 404 899 411L930 389L953 383
      L927 400L915 421Q914 431 923 431L945 411L968 403L950 424
      Q946 437 958 434L979 419L1011 418Z"/>
    <path fill={honey} d="M935 335L952 328L973 345L950 333Z M903 397L941 368
      L967 365L940 375Z M922 416L938 395L956 390Z M963 416L975 406L990 404Z"/>
    <path d="M1016 372L992 402L1007 405L1011 418L970 424L997 415L971 415Z" fill="url(#inkDots)"/>
    <path d="M998 360L986 369L1006 396L993 370Z M957 383L969 372L966 381Z
      M970 401L984 388L982 398Z M932 406L942 406L926 415Z"/>
    <path d="M899 400L924 385L902 404Z M918 421L935 411L922 424Z M945 333L951 330L956 333Z" fill={paper}/>
  </g>
);

// The paired notes and the single flag answer different beats.
const Music = ({hit, echo}: {hit: number; echo: number}) => (
  <g fill={black}>
    <g transform={`translate(828 ${130 - 22 * hit}) rotate(${12 - hit * 13}) scale(${1 + hit * .12})`}>
      <path d="M-32 39L-30-28L41-62L40 8L33 9L33-39L-23-13L-24 38Z"/>
      <path d="M-24 31C-39 20-69 43-60 53C-52 64-21 52-24 31Z
        M40 2C25-7-3 13 5 24C13 34 43 23 40 2Z"/>
      <path d="M-55 45L-38 36L-51 45Z M9 17L23 8L15 16Z" fill={paper}/>
    </g>
    <g transform={`translate(917 ${88 - 17 * echo}) rotate(${-11 + echo * 19}) scale(${1 + echo * .25})`}>
      <path d="M-1 12V-32L19-10L5-16V16C1 28-23 31-20 20Q-18 12-1 12Z"/>
    </g>
    <g transform={`translate(764 300) scale(${1 + hit * .28})`}>
      <path d="M16-15L-35-64L-21-72Z M7 3L-55-10L-50-25Z M6 22L-41 44L-46 29Z"/>
    </g>
    <path d="M715 264L698 253L706 245Z" fill={flame}/>
    <path d="M735 368L765 339L746 375Z" fill={flame}/>
    {hit > 0 && (
      <g transform={bass} fill={paper}>
        <g transform={`translate(-35 426) scale(${hit})`}>
          <path d="M0 4L-19-11L-17-21Z M-3 9L-22 13L-27 7Z"/>
        </g>
      </g>
    )}
  </g>
);

const Register = ({color}: {color: string}) => (
  <g stroke={color} strokeWidth="1.35" fill="none">
    {[23, W - 23].map(x => [23, H - 23].map(y => (
      <g key={x + "-" + y} transform={`translate(${x} ${y})`}>
        <circle r="6.7"/><path d="M-12 0H12M0-12V12"/>
      </g>
    )))}
  </g>
);

const AmberPlate = () => (
  <g fill={honey}>
    <circle cx="966" cy="288" r="246"/>
    <circle cx="966" cy="288" r="246" fill="url(#sunDots)"/>
    <g transform={slope}>
      <path d="M250 135L666 131L652 142L257 141Z"/>
      <g transform="translate(16 18)" fill="url(#goldDots)"><Headline/></g>
    </g>
    <Spark x={719} y={647} r={32} turn={-9}/>
    <Register color={honey}/>
  </g>
);

// Broad shadow shapes survive the first pull before the fingers and
// pinstripes are cut in by the key block.
const Arms = ({tone, screen}: {tone: string; screen: string}) => (
  <g fill={tone}>
    <g transform={bass}>
      <path d="M-111 269L-110 228L-77 210L-85 185L-62 152L-31 139
        L7 145L-29 148L-56 166L-9 164L11 171L-22 172L-56 186
        L-22 185L2 192L-32 195L-60 209L-19 211L-60 224L-55 247Z"/>
      <path fill={paper} d="M-88 219L-76 210L-70 219Z"/>
    </g>
    <path fill={screen} d="M1079 323L1296 307L1293 475L1030 431Z"/>
    <path d="M1103 342L1280 324L1223 338Z M1077 425L1258 468L1177 463Z" fill={paper}/>
    <path d="M1027 344L991 335L959 311L939 319L959 322L985 341
      L947 355L906 389L962 365L929 401L978 379L961 410L988 395L1016 400Z"/>
    <path d="M1038 343L1068 349L1060 416L1027 408Z" fill={paper}/>
  </g>
);

const RedPlate = ({nod}: Pose) => (
  <g fill={flame}>
    <Underprint/>
    <PlayerColor nod={nod}/>
    <BassColor/>
    <Arms tone={rust} screen="url(#redDots)"/>
    <Spark x={737} y={77} r={47} turn={9}/>
    <Spark x={1242} y={165} r={18} turn={-8}/>
    <Register color={flame}/>
  </g>
);

const BluePlate = ({nod}: Pose) => (
  <g fill={blue}>
    <g transform={slope}>
      <g transform="translate(-3 2)"><Headline/></g>
      <Line words="THE LOW END TRIO" x={259} y={85} w={409} h={38} gap={4.6}/>
    </g>
    <g clipPath="url(#outsideBass)"><PlayerBlue nod={nod}/></g>
    <Fingerboard/>
    <Arms tone={blue} screen="url(#seaDots)"/>
    <Register color={blue}/>
  </g>
);

const BlackPlate = ({pull, reach, hit, echo, nod}: Pose & {
  pull: number; reach: number; hit: number; echo: number;
}) => (
  <>
    <Imprint/>
    <g clipPath="url(#outsideBass)"><PlayerKey nod={nod}/></g>
    <BassKey pull={pull}/>
    <StopHand/>
    <Sleeve/>
    <Pluck reach={reach}/>
    <Music hit={hit} echo={echo}/>
    {hit > 0 && <g transform={head(nod)} fill={paper}>
      <Spark x={1084} y={166} r={19 * hit} turn={-11}/>
    </g>}
    <Register color={black}/>
    <g transform="translate(1257 697)" stroke={paper} strokeWidth="1.35" fill="none">
      <circle r="6.7"/><path d="M-12 0H12M0-12V12"/>
    </g>
  </>
);

// Texture lives in paper space. Generate the plates once, including the
// irregular dry flecks. No new noise is sampled on a seek or re-render.
const flecks = (seed: number, count: number, span: number) => {
  let state = seed;
  const sample = () => (state = (state * 48271) % 2147483647) / 2147483647;
  const fmt = (n: number) => n.toFixed(1);
  return range(count).map(() => {
    const run = .2 + span * sample() ** 5;
    return `M${fmt(sample() * 223)} ${fmt(sample() * 211)}l${fmt(run)} ${fmt(run * (sample() - .58))}`;
  }).join("");
};
const chalk = flecks(1964, 3080, 2.8);
const soot = flecks(1017, 2730, 1.8);
const fibers = flecks(631, 163, 7);
const nicks = flecks(513, 186, 3.4);
const screens: [string, string, number, number, number][] = [
  ["inkDots", black, 5, 1.48, 30],
  ["seaDots", blue, 5.5, 1.55, -26],
  ["redDots", rust, 5, 1.98, -26],
  ["goldDots", honey, 4.5, 1.75, 25],
];
// A single repeat runs the full height of the sun. The apertures open
// progressively, leaving the upper edge solid and the lower half airy.
const SunScreen = () => (
  <pattern id="sunDots" width="13" height="620" x="0" y="-20"
    patternUnits="userSpaceOnUse" patternTransform="rotate(-14 966 288)">
    {range(42).map(i => {
      const radius = Math.min(2.95, i * .146);
      return (
        <g key={i} fill={paper} transform={`translate(0 ${182 + i * 10})`}>
          <circle cx="3.25" cy="2.5" r={radius}/>
          <circle cx="9.75" cy="7.5" r={radius}/>
        </g>
      );
    })}
  </pattern>
);

const Textures = () => (
  <defs>
    <clipPath id="outsideBass">
      <path transform={bass} clipRule="evenodd" d={outline + "M-1200-800H1400V1600H-1200Z"}/>
    </clipPath>
    {screens.map(([id, color, d, r, angle]) => (
      <pattern key={id} id={id} width={d} height={d} patternUnits="userSpaceOnUse"
        patternTransform={`rotate(${angle})`}>
        <circle cx={d / 2} cy={d / 2} r={r} fill={color}/>
      </pattern>
    ))}
    <SunScreen/>
    <pattern id="stock" width="223" height="211" patternUnits="userSpaceOnUse"
      fill="none" strokeLinecap="round">
      <path d={soot} stroke="#5c381c" strokeWidth=".85" opacity=".18"/>
      <path d={chalk} stroke={paper} strokeWidth="1.1" opacity=".31"/>
      <path d={fibers} stroke={black} strokeWidth=".6" opacity=".22"/>
      <path d={nicks} stroke={paper} strokeWidth="1.6" opacity=".52"/>
    </pattern>
    <linearGradient id="pressure">
      <stop stopColor={black} stopOpacity=".92"/>
      <stop offset=".09" stopColor={black} stopOpacity=".5"/>
      <stop offset=".32" stopColor={black} stopOpacity=".04"/>
      <stop offset=".47" stopColor={paper} stopOpacity=".26"/>
      <stop offset=".59" stopColor={paper} stopOpacity=".09"/>
      <stop offset=".8" stopColor={black} stopOpacity=".42"/>
      <stop offset="1" stopColor={black} stopOpacity=".91"/>
    </linearGradient>
    <linearGradient id="shadow">
      <stop stopColor={black} stopOpacity="0"/>
      <stop offset=".26" stopColor={black} stopOpacity=".4"/>
      <stop offset=".65" stopColor={black} stopOpacity=".59"/>
      <stop offset="1" stopColor={black} stopOpacity="0"/>
    </linearGradient>
    <linearGradient id="lathe">
      {["#222932", "#817c69", "#eee1ba", "#88846e", "#393d3a", "#182330"].map((c, i) => (
        <stop key={i} offset={i / 5} stopColor={c}/>
      ))}
    </linearGradient>
    <pattern id="knurl" width="8" height="7" patternUnits="userSpaceOnUse">
      <path d="M0 2H5M4 5H8" stroke={paper} opacity=".33" strokeWidth="1"/>
    </pattern>
  </defs>
);

// A travelling ink cylinder between two machined bearings. The seam and
// knurled collars roll at the same surface speed as the paper feed.
const Bearing = ({turn, color, top}: {turn: number; color: string; top: boolean}) => (
  <g transform={top ? "translate(0 0)" : "translate(0 720) scale(1 -1)"}>
    <path d="M-63-4H65V101H-63Z" fill={black}/>
    <path d="M-58 70H59V95H-58Z" fill="url(#lathe)"/>
    {range(24).map(i => {
      const a = turn + Math.PI * i / 12;
      return Math.cos(a) <= 0 ? null : (
        <path key={i} d={`M${56 * Math.sin(a)} 70v25`}
          stroke={black} strokeWidth={7 * Math.cos(a)}/>
      );
    })}
    <path d="M-57 91H57" stroke={paper} opacity=".5" strokeWidth="2"/>
    <path fill={black} d="M-84-3H84V55L66 76H-66L-84 55Z"/>
    <path fill="#39424a" d="M-79-2H78V49L60 70H-60L-79 51Z"/>
    <path fill="#d2caa9" d="M-75-3H75V45L58 63H-57L-75 45Z"/>
    <path fill="#a59e84" d="M-74 39L-54 53H56L75 35L75 45L58 63H-57L-74 45Z"/>
    {[-1, 1].map(s => (
      <g key={s} transform={`translate(${s * 58} 26)`}>
        <circle r="10" fill={black}/>
        <circle r="7" cy="-1" fill="url(#lathe)"/>
        <path d="M-5 2L5-4" stroke={black} strokeWidth="2.5"/>
      </g>
    ))}
    <g transform={`translate(0 21) rotate(${turn * (top ? 1 : -1) * 180 / Math.PI})`}>
      <circle r="42" fill={black}/>
      <circle r="36" fill="none" stroke="#978c6d" strokeWidth="5" strokeDasharray="4 3.07"/>
      <circle r="29" fill={color} stroke={paper} strokeWidth="2"/>
      <path fill={black} d="M-24 0L-12-21H12L24 0L12 21H-12Z"/>
      <circle r="14" fill="#a49e83"/>
      <path fill={paper} d="M-13-4Q-6-21 10-10L13-4Z"/>
      <path d="M-11 0H11" stroke={black} strokeWidth="5"/>
    </g>
  </g>
);

const Roller = ({x, color}: {x: number; color: string}) => {
  const turn = x / 56;
  return (
    <g transform={`translate(${x} 0)`}>
      <rect x="-101" width="224" height={H} fill="url(#shadow)"/>
      <rect x="-65" y="39" width="130" height="643" fill={black}/>
      <rect x="-59" y="59" width="118" height="610" fill={color}/>
      <rect x="-59" y="59" width="118" height="610" fill="url(#stock)" opacity=".52"/>
      {range(24).map(i => {
        const a = i * Math.PI / 12 + turn;
        if (Math.cos(a) <= 0) return null;
        return (
          <path key={i} d={`M${Math.sin(a) * 56} 74V645`} stroke={paper}
            strokeWidth={(i === 0 ? 6 : 1.25) * Math.cos(a)}
            opacity={i === 0 ? .39 : .12} strokeDasharray={i === 0 ? "16 4" : undefined}/>
        );
      })}
      <rect x="-60" y="72" width="120" height="578" fill="url(#pressure)"/>
      <path d="M-49 95V625M48 95V625" stroke={black} opacity=".4" strokeWidth="3"/>
      <path d="M-26 95V625M-21 95V625" stroke={paper} opacity=".28" strokeWidth="2"/>
      {[102, 604].map(y => (
        <rect key={y} x="-57" y={y} width="114" height="14" fill="url(#knurl)"/>
      ))}
      <Bearing top turn={turn} color={color}/>
      <Bearing top={false} turn={turn} color={color}/>
    </g>
  );
};

// A short run-up, constant printing speed and a coast to rest outside
// the trim. The contact point is also the moving clip edge for that ink.
const travel = (frame: number, from: number, to: number, start: number, stop: number) => {
  const t = interpolate(frame, [from, to], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const ramp = .18;
  const run = t < ramp ? t * t / (2 * ramp)
    : t > 1 - ramp ? 1 - ramp - (1 - t) ** 2 / (2 * ramp)
    : t - ramp / 2;
  return start + (stop - start) * run / (1 - ramp);
};

// The vermilion master is already on the bed at frame zero. The gold
// fills its knockouts, then petrol blue and the key run in opposite directions.
export const BassInRegister = () => {
  const frame = useCurrentFrame();
  const track = (frames: number[], values: number[]) => interpolate(frame, frames, values, {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const goldX = travel(frame, 0, 26, 751, -138);
  const blueX = travel(frame, 29, 73, -138, W + 138);
  const keyX = travel(frame, 77, 122, W + 138, -138);
  const goldShift = track([21, 24, 27, 30], [1, .17, -.065, 0]);
  const blueShift = track([67, 69, 72, 75, 77], [1, .76, -.12, .035, 0]);
  const keyShift = track([115, 118, 121, 124, 127], [1, .87, -.11, .035, 0]);
  const feedX = track([0, 21, 24, 28, 67, 71, 76, 116, 120, 124, 127],
    [0, -2, -6, 0, 2, 6, 0, -2, -7, 2, 0]);
  const feedY = track([0, 22, 25, 29, 69, 72, 77, 117, 121, 124, 128],
    [3, 3, -4, 0, 0, 4, 0, 0, -6, 1, 0]);

  // Two syncopated attacks. While the string is loaded it follows the
  // fingertip. On release it vibrates freely and damps back to a straight line.
  const stroke = (at: number) => {
    const age = frame - at;
    const tension = track([at - 7, at - 4, at - 1], [0, 2, 10]);
    const ring = age >= 0 && age < 16
      ? 8 * Math.exp(-age / 4) * Math.cos((age + 1) * 2.24) : 0;
    return {
      bend: age < 0 ? tension : ring,
      reach: track([at - 7, at - 4, at - 1, at + 1, at + 4, at + 8], [0, 2, 10, 18, 6, 0]),
      hit: track([at - 2, at, at + 2, at + 6, at + 10, at + 13], [0, .66, 1, .3, -.06, 0]),
    };
  };
  const a = stroke(128);
  const b = stroke(141);
  const nod = track([122, 127, 132, 137, 140, 145, 150, 154, 157],
    [0, -.23, 1, 0, -.14, .68, .16, -.035, 0]);

  return (
    <AbsoluteFill style={{backgroundColor: paper}}>
      <svg viewBox="0 0 1280 720" width="100%" height="100%"
        xmlns="http://www.w3.org/2000/svg" role="img" aria-label="BASS — The Low End Trio. Midnight Jazz, October 17, 1964 at the Lantern Club, New York.">
        <Textures/>
        <defs>
          <clipPath id="amberPass"><rect x={goldX - feedX} y="-40" width="1600" height="800"/></clipPath>
          <clipPath id="bluePass"><rect x="-100" y="-40" width={Math.max(0, 100 + blueX - feedX)} height="800"/></clipPath>
          <clipPath id="keyPass"><rect x={keyX - feedX} y="-40" width="1600" height="800"/></clipPath>
        </defs>
        <rect width={W} height={H} fill={paper}/>
        <g transform={`translate(${feedX} ${feedY})`}>
          <g clipPath="url(#amberPass)">
            <g transform={`translate(${22 * goldShift} ${12 * goldShift})`}><AmberPlate/></g>
          </g>
          <RedPlate nod={nod}/>
          {blueX > -32 && (
            <g clipPath="url(#bluePass)">
              <g transform={`translate(${-17 * blueShift} ${14 * blueShift}) rotate(${-.32 * blueShift} 640 360)`}>
                <BluePlate nod={nod}/>
              </g>
            </g>
          )}
          {keyX < W + 32 && (
            <g clipPath="url(#keyPass)">
              <g transform={`translate(${16 * keyShift} ${-13 * keyShift}) rotate(${.42 * keyShift} 640 360)`}>
                <BlackPlate nod={nod} pull={a.bend + .8 * b.bend} reach={a.reach + .8 * b.reach}
                  hit={a.hit + .48 * b.hit} echo={b.hit + .24 * a.hit}/>
              </g>
            </g>
          )}
          <rect x="-30" y="-30" width="1340" height="780" fill="url(#stock)"/>
        </g>
        {frame < 26 && <Roller x={goldX} color={honey}/>}
        {frame >= 29 && frame < 73 && <Roller x={blueX} color={blue}/>}
        {frame >= 77 && frame < 122 && <Roller x={keyX} color={black}/>}
      </svg>
    </AbsoluteFill>
  );
};
