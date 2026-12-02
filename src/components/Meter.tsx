import { view } from 'effectweb';
import { cx } from '../cx';

export type MeterLevel = 'ok' | 'warn' | 'crit';

export function meterLevel(
  value: number | null | undefined,
  warnAt = 80,
  critAt = 90,
): MeterLevel | undefined {
  if (value == null || !Number.isFinite(value)) return undefined;
  if (value >= critAt) return 'crit';
  if (value >= warnAt) return 'warn';
  return 'ok';
}

export type MeterProps = {
  readonly value?: number | null;
  readonly min?: number;
  readonly max?: number;
  readonly warnAt?: number;
  readonly critAt?: number;
  readonly size?: 'md' | 'sm';
  readonly indeterminate?: boolean;
  readonly 'aria-label'?: string;
  readonly class?: string;
  readonly role?: 'meter' | 'progressbar';
};

export const Meter = view<MeterProps>((props) => {
  const {
    value,
    min = 0,
    max = 100,
    warnAt = 80,
    critAt = 90,
    size = 'md',
    indeterminate = false,
    class: className,
    role = 'meter',
  } = props;
  const span = max - min;
  const ratio =
    !indeterminate && value != null && Number.isFinite(value) && span > 0
      ? Math.max(0, Math.min(100, ((value - min) / span) * 100))
      : null;
  const level = ratio == null ? undefined : meterLevel(ratio, warnAt, critAt);

  return (
    <div
      role={role}
      aria-label={props['aria-label']}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={ratio == null ? undefined : Math.round(value!)}
      data-size={size === 'sm' ? 'sm' : undefined}
      data-level={level}
      class={cx('derp-meter', className)}
    >
      <div
        class="derp-meter-fill"
        data-level={level}
        data-indeterminate={indeterminate || ratio == null ? 'true' : undefined}
        style={ratio == null ? undefined : { width: `${ratio}%` }}
      />
    </div>
  );
});
