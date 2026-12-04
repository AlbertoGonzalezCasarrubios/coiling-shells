/**
 * Sliding indicators: in each group of buttons where one is active (render mode,
 * views, orientation, language, tabs and the other segmented controls) a single
 * pill sits under the active button and slides to the next one when it changes,
 * like the segmented controls of iOS and macOS. The buttons keep their state in
 * aria-pressed, aria-selected or the class `active`, so the pill only follows them:
 * it never changes what a button does. With reduced motion it moves at once
 * (base.css).
 */
import { qsa } from './util.js';

const isOn = (b) =>
  b.getAttribute('aria-pressed') === 'true' || b.getAttribute('aria-selected') === 'true' || b.classList.contains('active');

/**
 * Puts a sliding pill in a group of buttons.
 * @param {HTMLElement} group  the container (it becomes the pill's positioning box)
 * @param {string} buttons  selector of its buttons, relative to the group
 * @param {boolean} accent  an accent-coloured pill (the main switches) or a neutral one
 */
function slidingPill(group, buttons, accent) {
  if (group.querySelector(':scope > .seg-pill')) return;
  const pill = document.createElement('span');
  pill.className = accent ? 'seg-pill accent' : 'seg-pill';
  pill.setAttribute('aria-hidden', 'true');
  group.prepend(pill);
  group.classList.add('has-pill', accent ? 'pill-accent' : 'pill-neutral');

  let shown = false;
  let again = 0;
  const place = () => {
    const btn = qsa(buttons, group).find(isOn);
    // No active button (e.g. the view after turning the shell by hand), or the group is hidden
    if (!btn || !btn.offsetParent) {
      pill.style.opacity = '0';
      // (only when it changes: the observer below watches classes too)
      if (group.classList.contains('pill-ready')) group.classList.remove('pill-ready');
      shown = false;
      return;
    }
    // The first time it appears it is placed without sliding from the corner
    if (!shown) pill.classList.add('no-slide');
    // Measured in fractions of a pixel (offsetWidth rounds, which left a sliver of the
    // button uncovered). While a dialog opens it is scaled, and then the whole pixels
    // do until it is placed again when the animation is over.
    const g = group.getBoundingClientRect(),
      r = btn.getBoundingClientRect();
    if (Math.abs(g.width - group.offsetWidth) > 1) {
      pill.style.width = `${btn.offsetWidth}px`;
      pill.style.height = `${btn.offsetHeight}px`;
      pill.style.transform = `translate(${btn.offsetLeft}px, ${btn.offsetTop}px)`;
      clearTimeout(again);
      again = setTimeout(place, 150);
    } else {
      pill.style.width = `${r.width}px`;
      pill.style.height = `${r.height}px`;
      pill.style.transform = `translate(${r.left - g.left - group.clientLeft}px, ${r.top - g.top - group.clientTop}px)`;
    }
    pill.style.opacity = '1';
    if (!group.classList.contains('pill-ready')) group.classList.add('pill-ready');
    if (!shown) {
      void pill.offsetWidth; // apply the position before the transition is enabled again
      pill.classList.remove('no-slide');
      shown = true;
    }
  };
  new MutationObserver(place).observe(group, {
    subtree: true,
    attributes: true,
    attributeFilter: ['aria-pressed', 'aria-selected', 'class', 'hidden'],
  });
  // Shown, hidden, resized or relabelled (another language): placed again
  new ResizeObserver(place).observe(group);
  qsa(buttons, group).forEach((b) => new ResizeObserver(place).observe(b));
  place();
}

/** Connects the sliding pills to every group of buttons of the page. */
export function initPills() {
  for (const g of qsa('#mode, #wzMode, .lang')) slidingPill(g, ':scope > button', true);
  for (const g of qsa('.views')) slidingPill(g, ':scope > button[data-view]', true);
  for (const g of qsa('.views .orient')) slidingPill(g, ':scope > button', true);
  for (const g of qsa('.segmented:not(#mode):not(#wzMode)')) slidingPill(g, ':scope > button', false);
  for (const g of qsa('.tabs')) slidingPill(g, ':scope > button', false);
}
