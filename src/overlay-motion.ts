import './overlay-motion.css';

const IGNORED_ATTRS = new Set(['tabindex', 'aria-activedescendant', 'data-highlighted']);

/** Keep only an inert visual ghost during unmount; focus and dismissal stay synchronous. */
export function observeOverlayMotion(element: HTMLElement): () => void {
  let bounds = element.getBoundingClientRect();
  let content: HTMLElement | undefined;
  let backdrop = 'transparent';
  let frame = 0;
  let contentDirty = true;

  const measure = () => {
    frame = 0;
    const next = element.getBoundingClientRect();
    if (
      next.width &&
      next.height &&
      (element.matches(':popover-open') || element.matches('dialog[open]'))
    ) {
      bounds = next;
      if (contentDirty) {
        content = element.cloneNode(true) as HTMLElement;
        contentDirty = false;
      }
      backdrop = getComputedStyle(element, '::backdrop').backgroundColor;
    }
  };

  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(measure);
  };

  const mutations = new MutationObserver((records) => {
    const relevant = records.filter(
      (record) => !IGNORED_ATTRS.has(record.attributeName ?? ''),
    );
    if (!relevant.length) return;
    if (
      relevant.some(
        (record) =>
          record.type !== 'attributes' ||
          (record.target !== element && !IGNORED_ATTRS.has(record.attributeName ?? '')),
      )
    ) {
      contentDirty = true;
    }
    schedule();
  });

  mutations.observe(element, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
  });

  const resize = new ResizeObserver(schedule);
  resize.observe(element);
  schedule();

  return () => {
    cancelAnimationFrame(frame);
    if (element.isConnected) measure();
    resize.disconnect();
    mutations.disconnect();
    if (
      typeof matchMedia === 'function' &&
      matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    if (!bounds.width || !content) return;

    const doc = element.ownerDocument;
    const ghost = doc.createElement('div');
    ghost.className = element.className;
    ghost.append(...Array.from(content.childNodes));
    ghost.style.setProperty('--shell-exit-backdrop', backdrop);
    ghost.classList.add('shell-overlay-exit');
    ghost.setAttribute('aria-hidden', 'true');
    ghost.inert = true;

    for (const child of ghost.querySelectorAll('[id], [autofocus], [aria-live]')) {
      child.removeAttribute('id');
      child.removeAttribute('autofocus');
      child.removeAttribute('aria-live');
    }

    Object.assign(ghost.style, {
      position: 'fixed',
      inset: 'auto',
      margin: '0',
      left: `${bounds.left}px`,
      top: `${bounds.top}px`,
      width: `${bounds.width}px`,
      height: `${bounds.height}px`,
      boxSizing: 'border-box',
      pointerEvents: 'none',
    });

    ghost.popover = 'manual';
    doc.body.append(ghost);
    if (typeof ghost.showPopover === 'function') ghost.showPopover();
    const remove = () => ghost.remove();
    ghost.addEventListener('animationend', (event) => {
      if (event.target === ghost) remove();
    });
    setTimeout(remove, 220);
  };
}
