export default `
.sw-root {
  height:100%; width:100%; overflow:auto; container-type:inline-size;
  background:#f7f6f0; color:#1b1b18; color-scheme:light;
  font: 14px/1.3 "Helvetica Neue",Helvetica,Arial,sans-serif;
  --line:#c9c8be; --mono: "SFMono-Regular",Consolas,"Liberation Mono",monospace;
}
.sw-root * { box-sizing:border-box }
.sw-root button,.sw-root select,.sw-root input {
  font:inherit; color:inherit; background:none; cursor:pointer; border:0; padding:0; margin:0;
}
.sw-root :focus-visible { outline:3px solid #2444ca; outline-offset:3px }
.sw-root button:disabled { opacity:.45; cursor:default }
.sw-page { max-width:1250px; margin:auto; padding:0 5cqw 28px }
.sw-root header,.sw-heading,.sw-root section,.sw-root nav,.sw-brand,.sw-edit,.sw-root nav button,
.sw-pair>div,.sw-score,.sw-root footer { display:flex; align-items:center }
.sw-root header,.sw-heading { justify-content:space-between; gap:10px }
.sw-root header { padding:18px 0; border-bottom:1.5px solid }
.sw-brand { font-size:22px; letter-spacing:-1.05px; font-weight:700; gap:9px }
.sw-root .sw-edit,.sw-root footer button,.sw-root nav button {
  border:1px solid #a6a59e; border-radius:32px; justify-content:center;
  font-size:13px; font-weight:500; padding:8px 15px; gap:8px;
}
.sw-root .sw-edit:hover,.sw-root nav button:hover,.sw-root footer button:last-child {
  background:#1b1b18; color:white; border-color:#1b1b18
}
.sw-heading { padding:clamp(18px,3cqw,36px) 0 8px }
.sw-root h1 { margin:0; font-size:clamp(34px,6.6cqw,80px); line-height:1; letter-spacing:-.066em; font-weight:600; overflow-wrap:anywhere }
.sw-root nav { gap:7px; flex-shrink:0 }
.sw-root nav span { font:14px var(--mono); margin-right:10px }
.sw-root nav b { color:#706f68; font-weight:400 }
.sw-root nav button { width:38px; height:38px; padding:0 }
.sw-stage {
  position:relative; display:grid; grid-template-columns:minmax(0,1fr); place-items:center; margin:12px 0 22px;
  background:radial-gradient(circle,#37332422 .75px, transparent 1px) center/16px 16px;
}
.sw-stage i { position:absolute; width:13px; height:13px;
  background:linear-gradient(#797970,#797970) center/1px 100% no-repeat,linear-gradient(#797970,#797970) center/100% 1px no-repeat }
.sw-stage i:nth-child(odd){left:0}
.sw-stage i:nth-child(even){right:0}
.sw-stage i:nth-child(-n+2){top:0}
.sw-stage i:nth-child(n+3){bottom:0}
.sw-fan { display:block; width:100%; height:auto; max-height:clamp(295px,calc(100vh - 400px),545px);
  overflow:visible; filter:drop-shadow(0px 9px 7px #392a1624) }
.sw-leaf { cursor:pointer }
.sw-slide { transition:transform .22s ease }
.sw-leaf:hover .sw-slide { transform:translateY(-7px) }
@media(prefers-reduced-motion:reduce){.sw-slide{transition:none}}
.sw-strip { display:flex; gap:clamp(6px,1.1cqw,16px) }
.sw-strip button { flex:1; min-width:0; text-align:left }
.sw-strip span { display:block; height:clamp(34px,4.8cqw,55px); border-radius:4px; box-shadow:inset 0 0 0 1px #0001; margin-bottom:10px }
.sw-strip button:hover span { outline:1px solid #666; outline-offset:2px }
.sw-strip button[aria-pressed=true] span { outline:2px solid #191915; outline-offset:3px }
.sw-strip strong,.sw-strip code { display:block; white-space:nowrap; text-overflow:ellipsis; overflow:hidden }
.sw-strip strong { font-size:clamp(12px,1.55cqw,16px); letter-spacing:-.03em; font-weight:600 }
.sw-strip code { margin-top:3px; color:#55564f; font:clamp(11px,1.42cqw,14px) var(--mono) }
.sw-root section { border-top:1px solid var(--line); padding-top:20px; margin-top:25px; gap:16px }
.sw-sample { padding:8px 14px; font-size:30px; letter-spacing:-2px; font-weight:600; border-radius:5px; box-shadow:inset 0 0 0 1px #0001 }
.sw-root small { font: bold 11px var(--mono); text-transform:uppercase; letter-spacing:.1em; color:#64645e; display:block; margin-bottom:5px }
.sw-pair { min-width:0 }
.sw-pair>div { gap:6px; font-size:16px; letter-spacing:-.025em }
.sw-pair strong { overflow:hidden; text-overflow:ellipsis; white-space:nowrap }
.sw-root select { appearance:auto; max-width:140px; font-weight:600; border-bottom:1px solid #777 }
.sw-score { margin-left:auto; gap:20px; flex-shrink:0 }
.sw-score strong { font-size:clamp(25px,4cqw,46px); letter-spacing:-.06em; font-weight:500; font-variant-numeric:tabular-nums }
.sw-score>div { border-left:1px solid var(--line); padding-left:20px; font-weight:600 }
.sw-root dialog { padding:24px; margin:auto; border:1px solid var(--line); background:#f7f6f0; color:inherit; border-radius:12px; width:min(420px,96%); max-height:94%; overflow:auto }
.sw-root dialog::backdrop { background:#19191566 }
.sw-root h2 { font-size:26px; letter-spacing:-1px; margin:0 0 18px }
.sw-root fieldset { border:0; padding:0; margin:0; min-width:0 }
.sw-row { display:grid; grid-template-columns:40px 1fr 100px; gap:9px; margin-top:10px }
.sw-root input { min-width:0; width:100%; padding:8px; border:1px solid var(--line); border-radius:5px; cursor:text; background:white }
.sw-root input[type=color] { cursor:pointer; padding:2px; height:100% }
.sw-row input:last-child { font-family:var(--mono) }
.sw-root input[aria-invalid=true] { border-color:#b11712 }
.sw-root [role=alert] { margin-top:12px; color:#9a1713 }
.sw-root footer { margin-top:20px; gap:10px; justify-content:flex-end }
@container (max-width:680px) {
  .sw-page { padding-inline:4cqw }
  .sw-stage { margin:16px 0 20px }
  .sw-fan { width:108% }
  .sw-strip { flex-wrap:wrap; gap:14px 11px }
  .sw-strip button { flex:1 0 20% }
  .sw-root section { gap:10px; flex-wrap:wrap }
  .sw-score { gap:10px }
  .sw-score>div { padding-left:10px }
  .sw-pair>div { font-size:14px }
  .sw-root select { max-width:100px }
  .sw-root nav span { font-size:12px; margin-right:2px }
  .sw-root nav button { width:32px; height:32px }
}
@container (max-width:470px) {
  .sw-root nav span { display:none }
  .sw-score { width:100%; margin:4px 0 0; justify-content:space-between }
  .sw-score>div { border:0; display:flex; gap:8px; align-items:center }
  .sw-score small { margin:0 }
  .sw-strip button { flex-basis:26% }
  .sw-pair { flex:1 }
  .sw-root .sw-edit { padding:7px 10px }
}
`;
