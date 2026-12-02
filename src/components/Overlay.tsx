import {
  createDialog,
  createMenu,
  createPopover,
  DialogPopup,
  MenuPopup,
  PopoverPopup,
  type OverlayChangeCause,
  type OverlayHandle,
} from '@effectweb/base-ui';
import { controllerView, domBinding, modelOwner, view, type JSX } from 'effectweb';
import { cx } from '../cx';
import { isKeyboardInput } from '../input-method';
import { observeOverlayMotion } from '../overlay-motion';
import { observePopupPosition } from '../overlay-position';

export type OverlayKind = 'popover' | 'menu' | 'dialog';

export type OverlayProps = {
  readonly children?: JSX.Element;
  readonly class?: string;
  readonly id?: string;
  readonly style?: JSX.IntrinsicElements['div']['style'];
  readonly 'aria-label'?: string;
  readonly 'aria-labelledby'?: string;
  readonly 'aria-describedby'?: string;
  readonly tabindex?: number;
  readonly onKeyDown?: JSX.EventHandler<HTMLElement, KeyboardEvent>;
  readonly onDismiss: (reason: OverlayChangeCause['reason']) => void;
  readonly trigger?: () => HTMLElement | null | undefined;
  readonly initialFocus?: boolean | 'surface' | (() => HTMLElement | null | undefined);
  readonly restoreFocus?: boolean;
  readonly side?: 'top' | 'bottom';
  readonly align?: 'start' | 'center' | 'end';
  readonly anchor?: { readonly getBoundingClientRect: () => DOMRect };
};

export type OverlayHostAdapter = {
  readonly observeExternalDismissal?: (observer: { readonly deactivate: () => void }) => () => void;
  readonly shouldRestoreFocus?: () => boolean;
};

function acquireOverlaySurface(element: HTMLElement) {
  const stopPosition = element.tagName === 'DIALOG' ? () => {} : observePopupPosition(element);
  const stopMotion = observeOverlayMotion(element);
  return () => {
    stopPosition();
    stopMotion();
  };
}

export const overlaySurface = (kind: OverlayKind) => domBinding(kind, acquireOverlaySurface);

/**
 * Create a conditionally-mounted Base UI overlay surface with shared positioning,
 * exit motion, and optional native-host dismissal/focus hooks.
 */
export function createOverlaySurface(kind: OverlayKind, adapter?: OverlayHostAdapter) {
  return controllerView(
    {
      controller: (props: OverlayProps) => {
        const owner = modelOwner({ props });
        const create =
          kind === 'dialog' ? createDialog : kind === 'menu' ? createMenu : createPopover;
        const handle: OverlayHandle = create({
          id: props.id,
          open: true,
          modal: kind === 'dialog',
          onOpenChange: (open, details) => {
            if (!open) owner.read().props.onDismiss(details.reason);
          },
        });
        handle.attachTrigger(props.trigger?.() ?? undefined);
        owner.own(handle.lifetime);
        if (kind !== 'dialog' && adapter?.observeExternalDismissal) {
          owner.own(
            adapter.observeExternalDismissal({
              deactivate: () => handle.hide({ reason: 'focus-out', event: new Event('blur') }),
            }),
          );
        }
        return {
          source: owner.source,
          lifetime: owner,
          handle,
          receive: (next: OverlayProps) => {
            owner.patch({ props: next });
            handle.attachTrigger(next.trigger?.() ?? undefined);
          },
        };
      },
    },
    view((model) => {
      const {
        onDismiss: _,
        trigger: __,
        initialFocus,
        restoreFocus,
        anchor,
        side = 'bottom',
        align = 'end',
        children,
        ...props
      } = model.props;
      const handle = model.actions.handle;
      const firstFocus = initialFocus === 'surface' ? () => handle.popup() : initialFocus;
      const finalFocus = () =>
        restoreFocus ?? (adapter?.shouldRestoreFocus ? adapter.shouldRestoreFocus() : isKeyboardInput());
      const surfaceClass = cx(props.class, 'shell-overlay-motion');

      if (kind === 'dialog') {
        return (
          <DialogPopup
            {...props}
            class={surfaceClass}
            use={overlaySurface(kind)}
            dialog={handle}
            initialFocus={firstFocus}
            finalFocus={finalFocus}
          >
            {children}
          </DialogPopup>
        );
      }
      if (kind === 'menu') {
        return (
          <MenuPopup
            {...props}
            class={surfaceClass}
            use={overlaySurface(kind)}
            menu={handle as ReturnType<typeof createMenu>}
            anchor={anchor}
            side={side}
            align={align}
            initialFocus={firstFocus}
            finalFocus={finalFocus}
          >
            {children}
          </MenuPopup>
        );
      }
      return (
        <PopoverPopup
          {...props}
          class={surfaceClass}
          use={overlaySurface(kind)}
          popover={handle}
          anchor={anchor}
          side={side}
          align={align}
          initialFocus={firstFocus}
          finalFocus={finalFocus}
        >
          {children}
        </PopoverPopup>
      );
    }),
  );
}

export const DerpPopover = createOverlaySurface('popover');
export const DerpMenu = createOverlaySurface('menu');
export const DerpDialog = createOverlaySurface('dialog');
