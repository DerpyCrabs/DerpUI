import { view, type JSX } from 'effectweb';
import { cx } from '../cx';

export type KbdProps = JSX.IntrinsicElements['kbd'];

export const Kbd = view<KbdProps>((props) => {
  const { class: className, children, ...rest } = props;
  return (
    <kbd {...rest} class={cx('derp-kbd', typeof className === 'string' ? className : undefined)}>
      {children}
    </kbd>
  );
});
