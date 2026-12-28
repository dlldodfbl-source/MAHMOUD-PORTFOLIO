import { flushSync } from 'react-dom';
import { getLanguage, setLanguage } from './i18n';

let transitioning = false;

// Keep the live page in normal flow on touch devices: only composite opacity.
async function fadeLanguage(next) {
  const started = performance.now();
  const root = document.documentElement;
  const scrollX = window.scrollX, scrollY = window.scrollY;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const portal = document.createElement('div');
  portal.className = 'language-portal language-portal-fade';
  portal.setAttribute('aria-hidden', 'true');
  const animations = [];
  const blockScroll = event => {
    if (event.type !== 'keydown' || ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) event.preventDefault();
  };
  const fade = async (from, to, duration) => {
    const animation = portal.animate([{ opacity: from }, { opacity: to }], {
      duration, easing: 'ease-in-out', fill: 'forwards',
    });
    animations.push(animation);
    await animation.finished;
  };
  try {
    root.dataset.languageTransition = 'covering';
    window.addEventListener('wheel', blockScroll, { passive: false });
    window.addEventListener('touchmove', blockScroll, { passive: false });
    window.addEventListener('keydown', blockScroll);
    if (!reduced) {
      document.body.append(portal);
      await fade(0, 1, 120);
    }
    // React text and LanguageDocument's layout effect update lang/dir together,
    // once, behind the opaque cover. No fixed page or secondary flip animation.
    flushSync(() => setLanguage(next));
    window.scrollTo({ left: scrollX, top: scrollY, behavior: 'instant' });
    root.dataset.languageTransition = 'incoming';
    // Include the translation/layout commit in the ~360ms budget, retaining a
    // visible fade out even on slower devices instead of adding a second delay.
    if (!reduced) await fade(1, 0, Math.max(80, 360 - (performance.now() - started)));
  } finally {
    animations.forEach(animation => animation.cancel());
    portal.remove();
    window.scrollTo({ left: scrollX, top: scrollY, behavior: 'instant' });
    delete root.dataset.languageTransition;
    window.removeEventListener('wheel', blockScroll);
    window.removeEventListener('touchmove', blockScroll);
    window.removeEventListener('keydown', blockScroll);
  }
}

// Animate the live React tree inside a fixed viewport; retain all route state.
export async function transitionLanguage(next, button) {
  if (transitioning || next === getLanguage()) return;
  transitioning = true;
  // Reuse the gallery/tablet breakpoint and the site's hover/touch detection.
  if (window.matchMedia('(max-width: 850px), (hover: none), (pointer: coarse)').matches) {
    try { await fadeLanguage(next); }
    finally { transitioning = false; }
    return;
  }
  const started = performance.now();
  const root = document.documentElement;
  const content = document.querySelector('.portfolio-content');
  const viewport = content?.querySelector('.portfolio-flip-viewport');
  const page = viewport?.querySelector('.portfolio-flip-page');
  const pageDocument = page?.querySelector('.portfolio-flip-document');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = window.matchMedia('(max-width: 650px)').matches;
  const scrollX = window.scrollX, scrollY = window.scrollY;
  const rect = (button.querySelector('svg') || button).getBoundingClientRect();
  const x = rect.left + rect.width / 2, y = rect.top + rect.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 4;
  // A viewport-sized shell contains the circle's diameter and RTL overflow.
  const portal = document.createElement('div');
  portal.className = 'language-portal';
  portal.setAttribute('aria-hidden', 'true');
  const circle = document.createElement('div');
  circle.className = 'language-portal-circle';
  Object.assign(circle.style, {
    width: radius * 2 + 'px', height: radius * 2 + 'px',
    left: x - radius + 'px', top: y - radius + 'px',
  });
  const character = document.createElement('span');
  character.className = 'language-portal-character';
  character.textContent = next === 'ar' ? 'ع' : 'A';
  character.lang = next;
  portal.append(circle, character);
  const direction = next === 'ar' ? 1 : -1;
  const animations = [];
  const restore = [];
  const style = (element, property, value) => {
    if (!element) return;
    const old = element.style.getPropertyValue(property);
    const priority = element.style.getPropertyPriority(property);
    restore.push(() => old ? element.style.setProperty(property, old, priority) : element.style.removeProperty(property));
    element.style.setProperty(property, value);
  };
  const play = (element, frames, duration, options = {}) => {
    if (!element) return Promise.resolve();
    const animation = element.animate(frames, {
      duration, easing: 'cubic-bezier(.65,0,.25,1)', fill: 'both', ...options,
    });
    animations.push(animation);
    return animation.finished;
  };
  const blockScroll = event => {
    if (event.type !== 'keydown' || ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) event.preventDefault();
  };
  const flat = { transform: 'rotateY(0deg) translateZ(0px)' };
  const turned = sign => ({
    transform: 'rotateY(' + direction * sign * (mobile ? 58 : 72) + 'deg) translateZ(-' + (mobile ? 40 : 90) + 'px)',
  });
  const switchLanguage = () => {
    flushSync(() => setLanguage(next));
    window.scrollTo({ left: scrollX, top: scrollY, behavior: 'instant' });
  };
  try {
    root.dataset.languageTransition = 'covering';
    document.body.append(portal);
    window.addEventListener('wheel', blockScroll, { passive: false });
    window.addEventListener('touchmove', blockScroll, { passive: false });
    window.addEventListener('keydown', blockScroll);
    if (reduced) {
      await play(portal, [{ opacity: 0 }, { opacity: 1 }], 80);
      switchLanguage();
      await play(portal, [{ opacity: 1 }, { opacity: 0 }], 120);
      return;
    }
    await Promise.all([
      play(character, [{ opacity: 0, transform: 'scale(.78)' }, { opacity: 1, transform: 'scale(1)' }], 250, { delay: 130 }),
      play(circle, [{ transform: 'scale(0)' }, { transform: 'scale(1)' }], 380),
    ]);

    // Freeze only the visible presentation. Preserve the document's flow height
    // and clip the perspective surface without transforming the navbar.
    const bounds = content?.getBoundingClientRect();
    if (bounds && viewport && page && pageDocument) {
      style(content, 'height', bounds.height + 'px');
      style(viewport, 'position', 'fixed');
      style(viewport, 'inset', '0');
      style(viewport, 'overflow', 'clip');
      style(viewport, 'perspective', '1200px');
      style(viewport, 'perspective-origin', '50% 50%');
      style(page, 'position', 'absolute');
      style(page, 'left', bounds.left + 'px');
      style(page, 'top', '0');
      style(page, 'width', bounds.width + 'px');
      style(page, 'height', '100%');
      style(page, 'overflow', 'clip');
      style(page, 'transform-origin', '50% 50%');
      style(page, 'will-change', 'transform');
      style(pageDocument, 'position', 'absolute');
      style(pageDocument, 'left', '0');
      style(pageDocument, 'top', bounds.top + 'px');
      style(pageDocument, 'width', '100%');
    }
    root.dataset.languageTransition = 'outgoing';
    await Promise.all([
      play(page, [flat, turned(-1)], 360),
      play(character, [{ transform: 'scale(1)' }, { transform: 'scale(1.035)' }], 360),
    ]);
    switchLanguage();
    root.dataset.languageTransition = 'incoming';
    // Keep the complete transition close to 1320ms even when translating the
    // live page takes a frame or two. Always retain a visible incoming rotation.
    const incomingDuration = Math.max(360, 1320 - (performance.now() - started));
    await Promise.all([
      play(page, [turned(1), flat], incomingDuration, { easing: 'cubic-bezier(.25,.45,.2,1)' }),
      play(circle, [{ transform: 'scale(1)' }, { transform: 'scale(0)' }], incomingDuration * .82, { delay: incomingDuration * .04 }),
      play(character, [{ opacity: 1, transform: 'scale(1.035)' }, { opacity: 0, transform: 'scale(1.12)' }], incomingDuration * .52, { delay: incomingDuration * .04 }),
    ]);
  } finally {
    animations.forEach(animation => animation.cancel());
    restore.reverse().forEach(reset => reset());
    portal.remove();
    delete root.dataset.languageTransition;
    window.scrollTo({ left: scrollX, top: scrollY, behavior: 'instant' });
    window.removeEventListener('wheel', blockScroll);
    window.removeEventListener('touchmove', blockScroll);
    window.removeEventListener('keydown', blockScroll);
    transitioning = false;
  }
}
