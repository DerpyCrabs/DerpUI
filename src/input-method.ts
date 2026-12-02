export type InputMethod = 'keyboard' | 'pointer';

const MODIFIER_KEYS = new Set(['Shift', 'Control', 'Alt', 'Meta']);

/**
 * Set the active input method on a document.
 * Syncs both `data-input-method` (canonical) and `.keyboard-nav` (legacy compat).
 */
export function setInputMethod(doc: Document, method: InputMethod): void {
  const keyboard = method === 'keyboard';
  doc.documentElement.dataset.inputMethod = method;
  doc.documentElement.classList.toggle('keyboard-nav', keyboard);
  doc.body?.classList.toggle('keyboard-nav', keyboard);
}

/** Whether the document is currently in keyboard navigation mode. */
export function isKeyboardInput(doc: Document = globalThis.document): boolean {
  return (
    doc.documentElement.dataset.inputMethod === 'keyboard' ||
    doc.documentElement.classList.contains('keyboard-nav') ||
    !!doc.body?.classList.contains('keyboard-nav')
  );
}

export interface WatchInputMethodOptions {
  readonly initial?: InputMethod;
  readonly onChange?: (method: InputMethod) => void;
}

/**
 * Track pointer vs keyboard navigation on a document so focus rings only appear
 * during keyboard navigation.
 */
export function watchInputMethod(
  doc: Document = globalThis.document,
  options?: WatchInputMethodOptions,
) {
  const controller = new AbortController();
  const listenerOptions = { capture: true, signal: controller.signal };
  let current: InputMethod =
    options?.initial ?? (isKeyboardInput(doc) ? 'keyboard' : 'pointer');

  const apply = (method: InputMethod) => {
    current = method;
    setInputMethod(doc, method);
    options?.onChange?.(method);
  };

  apply(current);

  doc.addEventListener('pointerdown', () => apply('pointer'), listenerOptions);
  doc.addEventListener(
    'keydown',
    (event) => {
      if (MODIFIER_KEYS.has(event.key)) return;
      apply('keyboard');
    },
    listenerOptions,
  );

  return {
    get current() {
      return current;
    },
    set: apply,
    dispose: () => controller.abort(),
  };
}
