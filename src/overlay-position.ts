export type ClampFixedMenuArgs = {
  readonly preferredLeft: number;
  readonly width: number;
  readonly height: number;
  readonly edge?: number;
  readonly flip: {
    readonly anchorTop: number;
    readonly anchorBottom: number;
    readonly gap: number;
  };
};

/** Keep anchored top-layer popovers inside the viewport after placement. */
export function observePopupPosition(element: HTMLElement, inset = 8): () => void {
  const win = element.ownerDocument.defaultView ?? window;
  const update = () => {
    if (!element.matches(':popover-open')) return;
    const viewport = element.ownerDocument.documentElement;
    const dimensions = [
      ['left', element.offsetWidth, viewport.clientWidth],
      ['top', element.offsetHeight, viewport.clientHeight],
    ] as const;
    for (const [property, size, extent] of dimensions) {
      const position = parseFloat(element.style[property]);
      if (!Number.isFinite(position)) continue;
      const constrained = Math.max(inset, Math.min(position, extent - size - inset));
      if (position !== constrained) element.style[property] = `${constrained}px`;
    }
    mutations.takeRecords();
  };

  const mutations = new MutationObserver(update);
  mutations.observe(element, { attributes: true, attributeFilter: ['style'] });
  const resize = new ResizeObserver(update);
  resize.observe(element);
  element.addEventListener('toggle', update);
  win.addEventListener('resize', update);
  update();

  return () => {
    mutations.disconnect();
    resize.disconnect();
    element.removeEventListener('toggle', update);
    win.removeEventListener('resize', update);
  };
}

/** Clamp top-left for a `position: fixed` menu so it stays inside the layout viewport. */
export function clampFixedMenuPosition(
  args: ClampFixedMenuArgs,
  doc: Document = globalThis.document,
): { left: number; top: number } {
  const edge = args.edge ?? 8;
  const root = doc.documentElement;
  const win = doc.defaultView;
  const vw = root?.clientWidth || win?.innerWidth || 0;
  const vh = root?.clientHeight || win?.innerHeight || 0;
  const pw = Math.max(1, args.width);
  const ph = Math.max(1, args.height);
  const { anchorTop, anchorBottom, gap } = args.flip;

  let top = anchorBottom + gap;
  if (top + ph > vh - edge) top = anchorTop - ph - gap;
  if (top + ph > vh - edge) top = vh - ph - edge;
  if (top < edge) top = edge;

  let left = args.preferredLeft;
  if (left > vw - pw - edge) left = vw - pw - edge;
  if (left < edge) left = edge;

  return { left, top };
}
