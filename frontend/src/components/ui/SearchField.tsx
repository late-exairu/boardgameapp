import type { InputHTMLAttributes } from 'react';
import { Icon } from './Icon';
import styles from './SearchField.module.css';

interface SearchFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  /** Accessible name; the design has no visible label. */
  label: string;
}

export function SearchField({ label, className, ...inputProps }: SearchFieldProps) {
  return (
    <label className={[styles.field, className].filter(Boolean).join(' ')}>
      <Icon name="search" tint />
      <span className="visually-hidden">{label}</span>
      <input type="search" className={`${styles.input} t-body-l`} {...inputProps} />
    </label>
  );
}

interface SelectChipProps<Value extends string> {
  label: string;
  value: Value;
  options: ReadonlyArray<{ value: Value; label: string }>;
  onChange: (value: Value) => void;
}

/** Rounded "Recently added ⌄" chip — a native select, so keyboard and screen readers just work. */
export function SelectChip<Value extends string>({ label, value, options, onChange }: SelectChipProps<Value>) {
  return (
    <label className={styles.chip}>
      <span className="visually-hidden">{label}</span>
      <select
        className={`${styles.select} t-label`}
        value={value}
        onChange={(event) => onChange(event.target.value as Value)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <Icon name="chevronDown" tint className={styles.chevron} />
    </label>
  );
}
