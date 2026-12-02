import { describe, expect, test } from 'bun:test';
import { Window } from 'happy-dom';
import { cx } from '../src/cx.ts';
import { isKeyboardInput, setInputMethod, watchInputMethod } from '../src/input-method.ts';
import { meterLevel } from '../src/components/Meter.tsx';
import { clampFixedMenuPosition } from '../src/overlay-position.ts';

describe('@derpycrabs/ui utilities', () => {
  test('cx joins truthy class names cleanly', () => {
    expect(cx('derp-button', false, undefined, null, 'primary', '')).toBe('derp-button primary');
  });

  test('meterLevel classifies ok, warn (>=80), and crit (>=90)', () => {
    expect(meterLevel(null)).toBeUndefined();
    expect(meterLevel(undefined)).toBeUndefined();
    expect(meterLevel(0)).toBe('ok');
    expect(meterLevel(79.9)).toBe('ok');
    expect(meterLevel(80)).toBe('warn');
    expect(meterLevel(89.9)).toBe('warn');
    expect(meterLevel(90)).toBe('crit');
    expect(meterLevel(100)).toBe('crit');
  });

  test('watchInputMethod syncs data-input-method and .keyboard-nav on keydown/pointerdown', () => {
    const win = new Window();
    const doc = win.document as unknown as Document;
    const watcher = watchInputMethod(doc, { initial: 'pointer' });

    expect(doc.documentElement.dataset.inputMethod).toBe('pointer');
    expect(doc.documentElement.classList.contains('keyboard-nav')).toBe(false);
    expect(isKeyboardInput(doc)).toBe(false);

    // Modifier keys alone should not switch to keyboard mode
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Shift' }) as unknown as Event);
    expect(isKeyboardInput(doc)).toBe(false);

    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Tab' }) as unknown as Event);
    expect(doc.documentElement.dataset.inputMethod).toBe('keyboard');
    expect(doc.documentElement.classList.contains('keyboard-nav')).toBe(true);
    expect(doc.body.classList.contains('keyboard-nav')).toBe(true);
    expect(isKeyboardInput(doc)).toBe(true);

    doc.dispatchEvent(new win.Event('pointerdown') as unknown as Event);
    expect(doc.documentElement.dataset.inputMethod).toBe('pointer');
    expect(doc.documentElement.classList.contains('keyboard-nav')).toBe(false);
    expect(doc.body.classList.contains('keyboard-nav')).toBe(false);

    setInputMethod(doc, 'keyboard');
    expect(isKeyboardInput(doc)).toBe(true);

    watcher.dispose();
    win.close();
  });

  test('clampFixedMenuPosition keeps fixed menu inside viewport and flips above anchor when near bottom', () => {
    const win = new Window({ width: 800, height: 600 });
    const doc = win.document as unknown as Document;
    Object.defineProperty(doc.documentElement, 'clientWidth', { value: 800 });
    Object.defineProperty(doc.documentElement, 'clientHeight', { value: 600 });

    const below = clampFixedMenuPosition(
      { preferredLeft: 100, width: 200, height: 120, flip: { anchorTop: 40, anchorBottom: 70, gap: 6 } },
      doc,
    );
    expect(below).toEqual({ left: 100, top: 76 });

    const flipped = clampFixedMenuPosition(
      { preferredLeft: 700, width: 200, height: 120, flip: { anchorTop: 520, anchorBottom: 550, gap: 6 } },
      doc,
    );
    expect(flipped).toEqual({ left: 592, top: 394 });

    win.close();
  });
});
