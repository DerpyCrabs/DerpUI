import { view, type JSX } from 'effectweb';
import { cx } from '../cx';

export type ButtonVariant = 'default' | 'primary' | 'ghost';

export type ButtonProps = JSX.IntrinsicElements['button'] & {
  readonly variant?: ButtonVariant;
};

export const Button = view<ButtonProps>((props) => {
  const { variant = 'default', type = 'button', class: className, children, ...rest } = props;
  return (
    <button
      {...rest}
      type={type}
      class={cx(
        'derp-button',
        variant !== 'default' && variant,
        typeof className === 'string' ? className : undefined,
      )}
    >
      {children}
    </button>
  );
});

export type IconButtonProps = JSX.IntrinsicElements['button'] & {
  readonly tone?: 'default' | 'danger';
};

export const IconButton = view<IconButtonProps>((props) => {
  const { tone = 'default', type = 'button', class: className, children, ...rest } = props;
  return (
    <button
      {...rest}
      type={type}
      data-tone={tone === 'danger' ? 'danger' : undefined}
      class={cx(
        'derp-icon-button',
        tone === 'danger' && 'derp-close-button',
        typeof className === 'string' ? className : undefined,
      )}
    >
      {children}
    </button>
  );
});
