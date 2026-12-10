/**
 * film-band — dark band: eyebrow, heading, a 16:9 film frame (poster, play mark, running
 * time) and a note under it.
 * Contract: design/components/film-band.json
 *
 * Template-slotted: text before the heading → eyebrow, heading → title, the picture →
 * frame poster, a running time (m:ss) → the frame's time badge, any other text → note.
 * The play mark is decorative (the source button has no behaviour).
 */

const PLAY = '<svg viewBox="0 0 24 24" width="32" height="32" aria-hidden="true">'
  + '<path d="M8 5v14l11-7z"/></svg>';

function div(className, nodes = []) {
  const el = document.createElement('div');
  el.className = className;
  el.append(...nodes);
  return el;
}

export default function decorate(block) {
  if (block.querySelector(':scope > .film-band-inner')) return;
  const nodes = [];
  block.querySelectorAll(':scope > div > div').forEach((cell) => nodes.push(...cell.children));
  const heading = nodes.find((el) => /^H[1-6]$/.test(el.tagName));
  const at = heading ? nodes.indexOf(heading) : -1;

  const frame = div('film-band-frame');
  const shade = div('film-band-shade');
  const play = document.createElement('button');
  play.type = 'button';
  play.className = 'film-band-play';
  play.setAttribute('aria-label', 'Play the film');
  play.innerHTML = PLAY;
  const inner = div('film-band-inner');
  const glow = div('film-band-glow');

  let media = null;
  let time = null;
  nodes.forEach((el, i) => {
    if (el === heading) inner.append(div('film-band-title', [el]));
    else if (!media && el.querySelector('picture, img')) {
      media = div('film-band-media', [el]);
      frame.append(media);
      inner.append(frame);
    } else if (!time && /^\d{1,2}:\d{2}$/.test(el.textContent.trim())) time = el;
    else if (i < at) inner.append(div('film-band-eyebrow', [el]));
    else inner.append(div('film-band-note', [el]));
  });
  if (!media) inner.append(frame);
  frame.append(shade, play);
  if (time) frame.append(div('film-band-time', [time]));
  block.replaceChildren(glow, inner);
}
