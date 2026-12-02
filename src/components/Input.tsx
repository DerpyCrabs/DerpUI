import { view, type JSX } from 'effectweb';
import { cx } from '../cx';

export type InputProps = JSX.IntrinsicElements['input'] & {
  readonly bare?: boolean;
};

export const Input = view<InputProps>((props) => {
  const { bare = false, class: className, ...rest } = props;
  return (
    <input
      {...rest}
      class={cx(
        bare ? 'derp-input-bare' : 'derp-input',
        typeof className === 'string' ? className : undefined,
      )}
    />
  );
});
