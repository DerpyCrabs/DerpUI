import { view, type JSX } from 'effectweb';

export type PreferenceSectionProps = {
  readonly title: string;
  readonly description?: string;
  readonly children?: JSX.Element;
};

export const PreferenceSection = view<PreferenceSectionProps>((props) => (
  <section class="pref-section">
    <header>
      <h2>{props.title}</h2>
      {props.description ? <p>{props.description}</p> : null}
    </header>
    <div class="pref-section-body">{props.children}</div>
  </section>
));

export type PreferenceFieldProps = {
  readonly id: string;
  readonly label: string;
  readonly description?: string;
  readonly error?: string;
  readonly children?: JSX.Element;
};

export const PreferenceField = view<PreferenceFieldProps>((props) => (
  <div class="pref-field">
    <label for={props.id}>{props.label}</label>
    <div class="pref-field-control">
      {props.children}
      {props.error ? (
        <p id={`${props.id}-error`} class="pref-error" role="alert">
          {props.error}
        </p>
      ) : null}
      {props.description ? (
        <p id={`${props.id}-description`} class="pref-description">
          {props.description}
        </p>
      ) : null}
    </div>
  </div>
));

export type PreferenceCheckboxProps = {
  readonly id: string;
  readonly label: string;
  readonly description?: string;
  readonly checked: boolean;
  readonly disabled?: boolean;
  readonly onChange: (checked: boolean) => void;
};

export const PreferenceCheckbox = view<PreferenceCheckboxProps>((props) => (
  <div class="pref-check-row">
    <input
      id={props.id}
      type="checkbox"
      checked={props.checked}
      disabled={props.disabled}
      aria-describedby={props.description ? `${props.id}-description` : undefined}
      onChange={(event) => props.onChange(event.currentTarget.checked)}
    />
    <div>
      <label for={props.id}>{props.label}</label>
      {props.description ? <p id={`${props.id}-description`}>{props.description}</p> : null}
    </div>
  </div>
));
