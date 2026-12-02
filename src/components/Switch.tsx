import { view, type JSX } from 'effectweb';
import { cx } from '../cx';

export type SwitchProps = Omit<JSX.IntrinsicElements['input'], 'type' | 'role'> & {
  readonly checked?: boolean;
};

export const Switch = view<SwitchProps>((props) => {
  const { class: className, ...rest } = props;
  return (
    <input
      {...rest}
      type="checkbox"
      role="switch"
      class={cx('derp-switch', typeof className === 'string' ? className : undefined)}
    />
  );
});

export type SwitchTrackProps = {
  readonly checked?: boolean;
  readonly class?: string;
};

/** Decorative switch track for menu rows implemented as `<button role="switch" aria-checked={...}>`. */
export const SwitchTrack = view<SwitchTrackProps>((props) => (
  <span
    class={cx('derp-switch-track', props.class)}
    data-checked={props.checked ? 'true' : 'false'}
    aria-hidden="true"
  />
));
