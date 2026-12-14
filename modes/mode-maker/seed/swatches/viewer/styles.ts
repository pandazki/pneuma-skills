// Keep hover feedback local to the sheet, without re-rendering the SVG
// or changing the proof until the user actually selects an ink.
const links = Array.from({ length: 8 }, (_, i) => `
  .sw-page:has(.sw-strip button:nth-child(${i + 1}):hover) .sw-leaf:nth-child(${i + 1}) .sw-slide {
    transform:translateY(-18px);
  }
  .sw-stage:has(.sw-leaf:nth-child(${i + 1}):hover) + .sw-strip button:nth-child(${i + 1})[aria-pressed=false] .sw-patch {
    outline:1px solid #76766c; outline-offset:3px;
  }
`).join("");

export default `
.sw-root {
  --sw-paper:#f8f7f1;
  --sw-ink:#181915;
  --sw-dim:#62635c;
  --sw-rule:#d2d1c8;
  --sw-mono:"SFMono-Regular",Menlo,Consolas,"Liberation Mono",monospace;
  --sw-sans:"Helvetica Neue",Helvetica,Arial,sans-serif;
  width:100%; height:100%; overflow:auto; container-type:inline-size;
  color-scheme:light; color:var(--sw-ink); background:var(--sw-paper);
  font:14px/1.3 var(--sw-sans); -webkit-font-smoothing:antialiased;
  text-align:left; isolation:isolate;
}
.sw-root *, .sw-root *::before, .sw-root *::after { box-sizing:border-box }
.sw-root :is(button,select,input) {
  margin:0; padding:0; font:inherit; color:inherit; cursor:pointer;
  border:none; border-radius:0; background:none; box-shadow:none; text-transform:none;
}
.sw-root button { transition:background-color .16s,color .16s,border-color .16s }
.sw-root button:disabled { opacity:.45; cursor:default }
.sw-root :focus-visible { outline:3px solid #3155d6; outline-offset:4px }
.sw-root svg { display:block; flex-shrink:0 }
.sw-hidden {
  position:absolute; width:1px; height:1px; overflow:hidden;
  clip-path:inset(50%); white-space:nowrap;
}
.sw-page { width:92%; max-width:1140px; margin:0 auto }
.sw-empty { padding-top:24px }
.sw-empty p { border-top:1px solid; padding-top:24px }
.sw-bar,.sw-brand,.sw-root .sw-edit,.sw-heading,.sw-heading nav,.sw-heading button,
.sw-swap,.sw-value,.sw-sample,.sw-checks,.sw-verdict,.sw-live,.sw-root footer {
  display:flex; align-items:center;
}
.sw-bar {
  justify-content:space-between; height:clamp(62px,6.8cqw,80px); border-bottom:1px solid;
}
.sw-brand { gap:8px; font-size:24px; font-weight:700; letter-spacing:-.058em }
.sw-root .sw-edit,.sw-root footer button {
  border-radius:30px; padding:0 17px; font-size:14px; letter-spacing:-.018em;
  height:37px; line-height:1; font-weight:500; gap:8px;
}
.sw-root .sw-edit,.sw-root footer button:last-child { color:white; background:var(--sw-ink) }
.sw-root .sw-edit svg { width:16px; height:16px }
.sw-root .sw-edit:hover,.sw-root footer button:last-child:hover { background:#41423d }
.sw-stage { position:relative; isolation:isolate }
.sw-heading {
  position:absolute; z-index:2; inset:0 0 auto; height:10.3em;
  justify-content:space-between; font-size:min(1cqw,12.39px); gap:16px; pointer-events:none;
}
.sw-heading h1 {
  margin:0 0 0 -.045em; color:inherit; font-family:var(--sw-sans); font-weight:700;
  line-height:1.08; letter-spacing:-.067em; white-space:nowrap; text-overflow:ellipsis; overflow:hidden;
  max-width:41%; padding-right:.06em; pointer-events:auto;
}
.sw-heading nav { gap:8px; flex-shrink:0; font-size:14px; pointer-events:auto }
.sw-heading nav span { font:500 14px var(--sw-mono); letter-spacing:-.03em; margin-right:10px }
.sw-heading nav b { color:var(--sw-dim); font-weight:400 }
.sw-heading nav button,.sw-root .sw-swap {
  flex-shrink:0; width:41px; height:41px; justify-content:center;
  border:1px solid var(--sw-ink); border-radius:50%;
}
.sw-heading nav button:first-of-type svg { transform:rotate(180deg) }
.sw-heading nav button:hover,.sw-root .sw-swap:enabled:hover {
  color:var(--sw-paper); background:var(--sw-ink); border-color:var(--sw-ink);
}
.sw-field {
  position:absolute; inset:25% 0 8%; pointer-events:none; color:#87877d;
  background:radial-gradient(circle,#49473529 .72px,transparent .94px) center/1.8cqw 1.8cqw;
}
.sw-field i {
  position:absolute; width:18px; height:18px;
  background:linear-gradient(currentColor,currentColor) center/1px 100% no-repeat,
             linear-gradient(currentColor,currentColor) center/100% 1px no-repeat;
}
.sw-field i::before { content:""; position:absolute; inset:3px; border:1px solid; border-radius:50% }
.sw-field i:nth-child(odd) { left:-1px }
.sw-field i:nth-child(even) { right:-1px }
.sw-field i:nth-child(-n+2) { top:-5px }
.sw-field i:nth-child(n+3) { bottom:-5px }
.sw-fan {
  position:relative; width:100%; height:auto; overflow:visible; user-select:none;
  filter:drop-shadow(0 9px 8px #48291028) drop-shadow(0 2px 1px #36241122);
}
.sw-leaf { cursor:pointer }
.sw-slide { transition:transform .23s cubic-bezier(.22,.76,.24,1) }
.sw-slide[data-selected=true] { transform:translateY(-12px) }
@media (hover:hover) {
  ${links}
  .sw-leaf:hover .sw-slide { transform:translateY(-18px) }
}
.sw-strip { display:flex; gap:clamp(9px,1.2cqw,16px) }
.sw-strip button { min-width:0; flex:1; text-align:left }
.sw-patch {
  display:grid; place-items:center; height:clamp(40px,4.6cqw,58px); border-radius:5px;
  box-shadow:inset 0 0 0 1px #1617120c; margin-bottom:10px;
}
.sw-patch svg { width:23px; height:23px; stroke-width:2.5 }
.sw-strip button:hover .sw-patch { outline:1px solid #76766c; outline-offset:3px }
.sw-strip button[aria-pressed=true] .sw-patch { outline:2px solid var(--sw-ink); outline-offset:3px }
.sw-strip strong,.sw-strip code,.sw-value strong,.sw-live span {
  display:block; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;
}
.sw-strip strong { font-size:clamp(14px,1.6cqw,18px); font-weight:600; letter-spacing:-.028em; line-height:1.2 }
.sw-strip code {
  margin-top:3px; color:#54554e; font:clamp(12px,1.4cqw,16px)/1.2 var(--sw-mono);
  background:none; padding:0; user-select:text; letter-spacing:-.015em;
}
.sw-proof {
  display:grid; align-items:center; grid-template-columns:9.6% 40% 1fr; column-gap:2.4%;
  margin-top:clamp(18px,2cqw,28px); border-top:1px solid var(--sw-ink);
  padding:clamp(15px,1.6cqw,24px) 0;
}
.sw-sample {
  border-radius:6px; font-size:clamp(30px,3.7cqw,46px); height:clamp(53px,5.5cqw,72px);
  font-weight:600; letter-spacing:-.065em; line-height:1; justify-content:center;
  box-shadow:inset 0 0 0 1px #16171414;
}
.sw-pair { display:grid; grid-template-columns:1fr auto 1.12fr; align-items:center; gap:6% }
.sw-menu { display:block; min-width:0; position:relative; cursor:pointer; border-radius:3px }
.sw-root .sw-label {
  display:block; font:600 clamp(10.5px,1.15cqw,13px)/15px var(--sw-mono);
  text-transform:uppercase; letter-spacing:.072em; color:var(--sw-dim); white-space:nowrap;
}
.sw-value { margin-top:7px; gap:8px; height:24px }
.sw-value i {
  flex-shrink:0; width:15px; height:15px; border-radius:50%;
  box-shadow:inset 0 0 0 1px #16171424;
}
.sw-value strong { font-size:clamp(15px,1.75cqw,20px); font-weight:600; letter-spacing:-.025em }
.sw-value svg { width:16px; height:16px; stroke-width:2.1; margin-left:-2px }
.sw-menu select { position:absolute; inset:0; width:100%; height:100%; opacity:0 }
.sw-menu select option,.sw-menu select optgroup { background:white; color:var(--sw-ink) }
.sw-menu:hover strong { text-decoration:underline; text-underline-offset:3px }
.sw-menu:focus-within { outline:3px solid #3155d6; outline-offset:4px }
.sw-root .sw-swap { width:34px; height:34px; border-color:#c1c1b6 }
.sw-swap svg { width:18px; height:18px }
.sw-results {
  display:grid; align-items:start; grid-template-columns:38% 1fr; border-left:1px solid var(--sw-rule);
  padding-left:8%; height:48px;
}
.sw-ratio strong {
  display:block; font-size:clamp(26px,3.2cqw,40px); line-height:1;
  font-weight:600; letter-spacing:-.06em; margin-top:3px; font-variant-numeric:tabular-nums;
}
.sw-aa { position:relative }
.sw-aa button.sw-label { display:flex; align-items:center; gap:6px }
.sw-aa button.sw-label:hover { color:var(--sw-ink) }
.sw-aa button.sw-label svg { width:14px; height:14px }
.sw-help {
  position:absolute; z-index:3; right:0; bottom:calc(100% + 9px); padding:14px 17px; width:min(275px,78cqw);
  background:var(--sw-ink); color:white; border-radius:8px; font-size:13px; line-height:1.55;
  box-shadow:0 4px 14px #0002;
}
.sw-checks { gap:clamp(12px,1.55cqw,22px); margin-top:8px }
.sw-verdict {
  white-space:nowrap; font-size:clamp(13px,1.47cqw,18px); font-weight:500;
  letter-spacing:-.02em; gap:6px; line-height:22px;
}
.sw-verdict svg { width:17px; height:17px; padding:2px; border-radius:50%; background:#ba3723; color:white; stroke-width:3 }
.sw-verdict[data-pass=true] svg { background:#107552 }
.sw-root dialog {
  width:min(430px,95%); max-height:95%; overflow:auto; margin:auto; padding:25px;
  border:1px solid var(--sw-rule); background:var(--sw-paper); color:inherit;
  border-radius:16px; box-shadow:0 18px 60px #1d1d1833;
}
.sw-root dialog::backdrop { background:#1c1c184d; backdrop-filter:blur(4px) }
.sw-root h2 { font-weight:700; font-size:28px; letter-spacing:-.05em; margin:0 0 18px }
.sw-root fieldset { border:0; margin:0; padding:0; min-width:0 }
.sw-root .sw-row {
  display:grid; grid-template-columns:40px 1fr 100px; align-items:center; gap:10px; margin-top:7px;
}
.sw-root .sw-row.sw-label { margin-top:16px }
.sw-root input {
  min-width:0; width:100%; padding:8px 10px; font:15px/19px var(--sw-sans); letter-spacing:normal;
  border:1px solid var(--sw-rule); color:var(--sw-ink); border-radius:6px; background:white; cursor:text;
}
.sw-root fieldset>label input { display:block; margin-top:6px; font-weight:600 }
.sw-root input[type=color] { cursor:pointer; padding:0; height:37px; overflow:hidden; border:0 }
.sw-root input[type=color]::-webkit-color-swatch-wrapper { padding:0 }
.sw-root input[type=color]::-webkit-color-swatch { border:1px solid #0002; border-radius:6px }
.sw-row input:last-child { font:14px/19px var(--sw-mono) }
.sw-root input[aria-invalid=true] { border-color:#bd3321 }
.sw-root [role=alert]:not(:empty) { color:#a12213; margin-top:14px }
.sw-live { margin-top:17px; padding-top:14px; border-top:1px solid var(--sw-rule); gap:10px }
.sw-live .sw-sample { width:46px; height:33px; font-size:22px; flex-shrink:0 }
.sw-live b { margin-left:auto; font-size:19px; letter-spacing:-.05em }
.sw-root footer { margin-top:20px; gap:10px; justify-content:flex-end }
.sw-root footer button:first-child { border:1px solid #bdbdb4 }
@container (max-width:880px) {
  .sw-proof { grid-template-columns:9% 41% 1fr; gap:1.8% }
  .sw-results { padding-left:5%; grid-template-columns:35% 1fr }
  .sw-pair { gap:4% }
  .sw-checks { gap:9px }
  .sw-verdict { gap:4px }
  .sw-verdict svg { width:15px; height:15px }
}
@container (max-width:760px) {
  .sw-heading nav { gap:6px }
  .sw-heading nav span { font-size:13px; margin-right:5px }
  .sw-heading nav button { width:36px; height:36px }
  .sw-field { background-size:14px 14px }
  .sw-field i { width:14px; height:14px }
  .sw-strip { flex-wrap:wrap; gap:16px 12px }
  .sw-strip button { flex:1 0 20% }
  .sw-proof { grid-template-columns:16% 1fr; gap:17px 5% }
  .sw-pair { gap:9%; grid-template-columns:1fr auto 1fr }
  .sw-results { grid-column:1/-1; border:none; border-top:1px solid var(--sw-rule);
    padding:15px 0 0; grid-template-columns:1fr auto; height:auto }
  .sw-root .sw-label { font-size:11px }
  .sw-checks { gap:18px }
  .sw-verdict { font-size:14px; gap:6px }
}
@container (max-width:560px) {
  .sw-brand { font-size:21px; gap:5px }
  .sw-brand svg { width:32px }
  .sw-root .sw-edit { padding:0 12px; height:34px; font-size:13px }
  .sw-stage { padding-top:47px; margin:0 -3cqw 10px }
  .sw-heading { inset:0 3cqw auto; height:72px; font-size:clamp(5px,1.15cqw,7px); gap:6px }
  .sw-heading h1 { max-width:66% }
  .sw-heading nav button { width:33px; height:33px }
  .sw-field { top:39%; left:3cqw; right:3cqw; background:none }
  .sw-pair { gap:3% }
  .sw-root .sw-swap { width:29px; height:29px }
  .sw-value { gap:5px }
  .sw-value i { width:12px; height:12px }
  .sw-root dialog { padding:18px }
}
@container (max-width:440px) {
  .sw-heading nav span { display:none }
  .sw-strip { gap:14px 9px }
  .sw-strip strong { font-size:13px }
  .sw-strip code { font-size:11px }
  .sw-proof { gap:15px 3.5% }
  .sw-pair { gap:3% }
  .sw-value strong { font-size:14px }
  .sw-checks { gap:10px }
  .sw-verdict { font-size:13px; gap:4px }
  .sw-root .sw-label { letter-spacing:.03em; font-size:10px }
}
@container (max-width:350px) {
  .sw-strip button { flex-basis:28% }
  .sw-proof { grid-template-columns:1fr }
  .sw-proof>.sw-sample { height:44px }
  .sw-checks { gap:2px; align-items:flex-start; flex-direction:column; margin-top:4px }
  .sw-root .sw-row { grid-template-columns:32px 1fr 86px; gap:6px }
  .sw-root footer button { padding:0 12px }
}
@media (prefers-reduced-motion:reduce) {
  .sw-slide,.sw-root button { transition:none }
}
`;
