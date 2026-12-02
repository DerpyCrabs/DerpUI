import { view, type JSX } from 'effectweb';
import { cx } from '../cx';
import { Kbd } from './Kbd';

export type CommandPaletteHeaderProps = {
  readonly class?: string;
  readonly icon?: JSX.Element;
  readonly trailing?: JSX.Element;
  readonly onSubmit?: JSX.EventHandler<HTMLFormElement, SubmitEvent>;
  readonly children?: JSX.Element;
};

export const CommandPaletteHeader = view<CommandPaletteHeaderProps>((props) => {
  const classes = cx('derp-palette-header', props.class);
  if (props.onSubmit) {
    return (
      <form class={classes} onSubmit={props.onSubmit}>
        {props.icon}
        {props.children}
        {props.trailing}
      </form>
    );
  }
  return (
    <div class={classes}>
      {props.icon}
      {props.children}
      {props.trailing}
    </div>
  );
});

export type CommandPaletteListProps = JSX.IntrinsicElements['div'];

export const CommandPaletteList = view<CommandPaletteListProps>((props) => {
  const { class: className, children, ...rest } = props;
  return (
    <div
      {...rest}
      class={cx('derp-palette-list', typeof className === 'string' ? className : undefined)}
    >
      {children}
    </div>
  );
});

export type CommandPaletteOptionProps = JSX.IntrinsicElements['button'] & {
  readonly selected?: boolean;
};

export const CommandPaletteOption = view<CommandPaletteOptionProps>((props) => {
  const { selected, type = 'button', class: className, children, ...rest } = props;
  return (
    <button
      {...rest}
      type={type}
      aria-selected={selected ?? rest['aria-selected']}
      class={cx('derp-palette-option', typeof className === 'string' ? className : undefined)}
    >
      {children}
    </button>
  );
});

export type CommandPaletteFooterProps = JSX.IntrinsicElements['footer'];

export const CommandPaletteFooter = view<CommandPaletteFooterProps>((props) => {
  const { class: className, children, ...rest } = props;
  return (
    <footer
      {...rest}
      class={cx('derp-palette-footer', typeof className === 'string' ? className : undefined)}
    >
      {children}
    </footer>
  );
});

export type CommandPaletteHintProps = {
  readonly keys: string;
  readonly label: string;
  readonly class?: string;
};

export const CommandPaletteHint = view<CommandPaletteHintProps>((props) => (
  <span class={cx('derp-palette-hint', props.class)}>
    <Kbd>{props.keys}</Kbd>
    <span>{props.label}</span>
  </span>
));
