const front = document.querySelector('.front');
const story = document.querySelector('.story');
const paper = document.querySelector('main');
const title = document.title;
const sheets = [...front.querySelectorAll('article')];
const headings = sheets.map(sheet => sheet.querySelector('h2, h3').textContent);
const viewer = document.querySelector('dialog');
const pan = viewer.querySelector('.pan');
const zoom = viewer.querySelector('.zoom');
const illustration = pan.querySelector('img');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let returnTo = null;
let frontY = 0;
let index = -1;

function setReport(i) {
  const report = reports[i];
  const sheet = sheets[i];
  const next = (i + 1) % reports.length;
  document.title = headings[i] + ' — The Gazette';
  story.querySelector('h2').textContent = headings[i];
  story.querySelector('.byline b').textContent = report.reporter;
  story.querySelector('.credit em').textContent = report.desk;
  const picture = sheet.querySelector('.plate img').cloneNode();
  story.querySelector('.plate').replaceChildren(picture);
  story.querySelector('figcaption span').textContent =
    report.caption || sheet.querySelector('figcaption').textContent;
  document.querySelectorAll('.next').forEach(link => {
    link.href = '#' + reports[next].slug;
    link.setAttribute('aria-label', 'Next story, ' + headings[next]);
  });
  const copy = story.querySelector('.copy');
  copy.replaceChildren(...Array.from(sheet.querySelectorAll('p'), p => p.cloneNode(true)));
  if (!copy.querySelector('.initial')) {
    const first = copy.firstChild.firstChild;
    const initial = document.createElement('span');
    initial.className = 'initial';
    initial.textContent = first.data[0];
    first.deleteData(0, 1);
    first.before(initial);
  }
  for (const paragraph of report.copy) {
    const block = document.createElement(typeof paragraph === 'string' ? 'p' : 'h3');
    block.innerHTML = paragraph.heading || paragraph;
    copy.append(block);
  }
}

function unfold() {
  if (reduceMotion.matches) return;
  paper.classList.remove('unfold');
  void paper.offsetHeight;
  paper.classList.add('unfold');
}
paper.addEventListener('animationend', event => {
  if (event.animationName === 'open-sheet') paper.classList.remove('unfold');
});

function show(i, y, restoreFocus) {
  if (viewer.open) viewer.close();
  const reading = i >= 0;
  const changed = index !== i;
  index = i;
  if (reading) setReport(i);
  else document.title = title;
  document.body.classList.toggle('reading', reading);
  front.hidden = reading;
  story.hidden = !reading;
  window.scrollTo(0, y);
  if (changed && y === 0) unfold();
  if (reading) story.querySelector('h2').focus({preventScroll:true});
  else if (restoreFocus && returnTo) returnTo.focus({preventScroll:true});
  else document.querySelector('.mast h1 a').focus({preventScroll:true});
}

function currentReport() {
  return reports.findIndex(report => '#' + report.slug === location.hash);
}

// Keep the reader's place on the front even after several inside pages.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.defaultPrevented || event.button !== 0 ||
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (link.hash === '#top' || (index === -1 && link.hash === '#front')) {
    document.querySelector('.mast h1 a').focus({preventScroll:true});
    window.scrollTo({top:0, behavior:reduceMotion.matches ? 'instant' : 'smooth'});
    return;
  }
  if (index === -1) {
    frontY = scrollY;
    returnTo = link;
  }
  history.replaceState({ ...history.state, y:scrollY, frontY }, '');
  const toFront = link.hash === '#front';
  const y = toFront ? frontY : 0;
  history.pushState({y,frontY}, '', link.hash);
  show(currentReport(), y, toFront);
});
window.addEventListener('popstate', () => {
  frontY = history.state?.frontY ?? frontY;
  show(currentReport(), history.state?.y ?? 0, true);
});
if (currentReport() !== -1) show(currentReport(), 0, false);
else unfold();

function setFit(fit) {
  pan.classList.toggle('fit', fit);
  zoom.textContent = fit ? 'Enlarge' : 'Fit to page';
  pan.scrollLeft = (pan.scrollWidth - pan.clientWidth) / 2;
  pan.scrollTop = (pan.scrollHeight - pan.clientHeight) / 2;
}
function inspectPlate() {
  const src = story.querySelector('.plate img');
  illustration.src = src.src;
  illustration.alt = src.alt;
  illustration.width = src.naturalWidth || src.width;
  illustration.height = src.naturalHeight || src.height;
  viewer.showModal();
  setFit(false);
  pan.focus();
}
story.querySelector('.enlarge').addEventListener('click', inspectPlate);
story.querySelector('.plate').addEventListener('click', inspectPlate);
viewer.querySelector('.close').addEventListener('click', () => viewer.close());
zoom.addEventListener('click', () => setFit(!pan.classList.contains('fit')));
viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
});
pan.addEventListener('click', () => {
  if (pan.classList.contains('fit')) setFit(false);
});
let drag;
pan.addEventListener('pointerdown', event => {
  if (event.pointerType !== 'mouse' || event.button !== 0 || pan.classList.contains('fit')) return;
  drag = {x:event.clientX + pan.scrollLeft, y:event.clientY + pan.scrollTop};
  pan.setPointerCapture(event.pointerId);
  pan.classList.add('dragging');
});
pan.addEventListener('pointermove', event => {
  if (!drag) return;
  pan.scrollLeft = drag.x - event.clientX;
  pan.scrollTop = drag.y - event.clientY;
});
pan.addEventListener('lostpointercapture', () => {
  drag = null;
  pan.classList.remove('dragging');
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !viewer.open && index >= 0) {
    document.querySelector('.mast .prev').click();
  }
});
