import { flushSync } from 'react-dom';
import { getLanguage, setLanguage } from './i18n';

let transitioning = false;

async function fadeLanguage(nextLanguage, button) {
  if (
    window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches
  ) {
    setLanguage(nextLanguage);
    return;
  }

  const rect = (
    button?.querySelector('svg') || button
  )?.getBoundingClientRect();

  const x = rect
    ? rect.left + rect.width / 2
    : window.innerWidth / 2;

  const y = rect
    ? rect.top + rect.height / 2
    : window.innerHeight / 2;

  const scrollX = window.scrollX;
  const scrollY = window.scrollY;
  const root = document.documentElement;

  const portal = document.createElement('div');

  portal.className = 'language-portal-mobile';
  portal.setAttribute('aria-hidden', 'true');

  portal.style.setProperty('--portal-x', `${x}px`);
  portal.style.setProperty('--portal-y', `${y}px`);

  const character = document.createElement('span');

  character.className = 'language-mobile-character';
  character.textContent = nextLanguage === 'ar' ? 'ع' : 'A';
  character.lang = nextLanguage;

  portal.appendChild(character);

  const wait = ms =>
    new Promise(resolve => setTimeout(resolve, ms));

  const nextFrame = () =>
    new Promise(resolve =>
      requestAnimationFrame(() =>
        requestAnimationFrame(resolve)
      )
    );

  try {
    root.dataset.languageTransition = 'covering';

    document.body.appendChild(portal);

    await nextFrame();

    portal.classList.add('is-opening');

    await wait(550);

    portal.classList.add('is-character-visible');

    await wait(450);

    flushSync(() => setLanguage(nextLanguage));

    window.scrollTo({
      left: scrollX,
      top: scrollY,
      behavior: 'instant',
    });

    await nextFrame();
    await wait(150);

    portal.classList.add('is-closing');

    await wait(450);
  } finally {
    portal.remove();

    delete root.dataset.languageTransition;
  }
}

// Desktop — Preserve original cinematic flip animation.

export async function transitionLanguage(next, button) {
  if (transitioning || next === getLanguage()) return;

  transitioning = true;

  const touchDevice = window.matchMedia(
    '(max-width: 1024px), (hover: none), (pointer: coarse)'
  ).matches;

  if (touchDevice) {
    try {
      await fadeLanguage(next, button);
    } finally {
      transitioning = false;
    }

    return;
  }

  const started = performance.now();
  const root = document.documentElement;

  const content = document.querySelector('.portfolio-content');

  const viewport = content?.querySelector(
    '.portfolio-flip-viewport'
  );

  const page = viewport?.querySelector(
    '.portfolio-flip-page'
  );

  const pageDocument = page?.querySelector(
    '.portfolio-flip-document'
  );

  const reduced = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  const mobile = window.matchMedia(
    '(max-width: 650px)'
  ).matches;

  const scrollX = window.scrollX;
  const scrollY = window.scrollY;

  const rect = (
    button.querySelector('svg') || button
  ).getBoundingClientRect();

  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;

  const radius = Math.hypot(
    Math.max(x, innerWidth - x),
    Math.max(y, innerHeight - y)
  ) + 4;

  const portal = document.createElement('div');

  portal.className = 'language-portal';
  portal.setAttribute('aria-hidden', 'true');

  const circle = document.createElement('div');

  circle.className = 'language-portal-circle';

  Object.assign(circle.style, {
    width: radius * 2 + 'px',
    height: radius * 2 + 'px',
    left: x - radius + 'px',
    top: y - radius + 'px',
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

    const priority =
      element.style.getPropertyPriority(property);

    restore.push(() =>
      old
        ? element.style.setProperty(property, old, priority)
        : element.style.removeProperty(property)
    );

    element.style.setProperty(property, value);
  };

  const play = (
    element,
    frames,
    duration,
    options = {}
  ) => {
    if (!element) return Promise.resolve();

    const animation = element.animate(frames, {
      duration,
      easing: 'cubic-bezier(.65,0,.25,1)',
      fill: 'both',
      ...options,
    });

    animations.push(animation);

    return animation.finished;
  };

  const blockScroll = event => {
    if (
      event.type !== 'keydown' ||
      [
        'ArrowUp',
        'ArrowDown',
        'PageUp',
        'PageDown',
        'Home',
        'End',
        ' ',
      ].includes(event.key)
    ) {
      event.preventDefault();
    }
  };

  const flat = {
    transform: 'rotateY(0deg) translateZ(0px)',
  };

  const turned = sign => ({
    transform:
      'rotateY(' +
      direction * sign * (mobile ? 58 : 72) +
      'deg) translateZ(-' +
      (mobile ? 40 : 90) +
      'px)',
  });

  const switchLanguage = () => {
    flushSync(() => setLanguage(next));

    window.scrollTo({
      left: scrollX,
      top: scrollY,
      behavior: 'instant',
    });
  };

  try {
    root.dataset.languageTransition = 'covering';

    document.body.append(portal);

    window.addEventListener('wheel', blockScroll, {
      passive: false,
    });

    window.addEventListener('touchmove', blockScroll, {
      passive: false,
    });

    window.addEventListener('keydown', blockScroll);

    if (reduced) {
      await play(
        portal,
        [{ opacity: 0 }, { opacity: 1 }],
        80
      );

      switchLanguage();

      await play(
        portal,
        [{ opacity: 1 }, { opacity: 0 }],
        120
      );

      return;
    }

    await Promise.all([
      play(
        character,
        [
          {
            opacity: 0,
            transform: 'scale(.78)',
          },
          {
            opacity: 1,
            transform: 'scale(1)',
          },
        ],
        250,
        { delay: 130 }
      ),

      play(
        circle,
        [
          { transform: 'scale(0)' },
          { transform: 'scale(1)' },
        ],
        380
      ),
    ]);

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

      play(
        character,
        [
          { transform: 'scale(1)' },
          { transform: 'scale(1.035)' },
        ],
        360
      ),
    ]);

    switchLanguage();

    root.dataset.languageTransition = 'incoming';

    const incomingDuration = Math.max(
      360,
      1320 - (performance.now() - started)
    );

    await Promise.all([
      play(
        page,
        [turned(1), flat],
        incomingDuration,
        {
          easing: 'cubic-bezier(.25,.45,.2,1)',
        }
      ),

      play(
        circle,
        [
          { transform: 'scale(1)' },
          { transform: 'scale(0)' },
        ],
        incomingDuration * .82,
        {
          delay: incomingDuration * .04,
        }
      ),

      play(
        character,
        [
          {
            opacity: 1,
            transform: 'scale(1.035)',
          },
          {
            opacity: 0,
            transform: 'scale(1.12)',
          },
        ],
        incomingDuration * .52,
        {
          delay: incomingDuration * .04,
        }
      ),
    ]);
  } finally {
    animations.forEach(animation => animation.cancel());

    restore.reverse().forEach(reset => reset());

    portal.remove();

    delete root.dataset.languageTransition;

    window.scrollTo({
      left: scrollX,
      top: scrollY,
      behavior: 'instant',
    });

    window.removeEventListener('wheel', blockScroll);
    window.removeEventListener('touchmove', blockScroll);
    window.removeEventListener('keydown', blockScroll);

    transitioning = false;
  }
}