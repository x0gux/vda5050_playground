/** Carbon 입력 필드 — surface-1 배경, 포커스 시 2px 파란 밑줄 */

import type { InputHTMLAttributes } from 'react';

interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
}

export function TextInput({ label, hint, className = '', ...rest }: TextInputProps) {
  return (
    <label className={`text-input ${className}`.trim()}>
      {label !== undefined && <span className="text-input__label">{label}</span>}
      <input className="text-input__field" {...rest} />
      {hint !== undefined && <span className="text-input__hint">{hint}</span>}
    </label>
  );
}

interface SelectInputProps {
  label?: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (value: string) => void;
}

export function SelectInput({ label, value, options, onChange }: SelectInputProps) {
  return (
    <label className="text-input">
      {label !== undefined && <span className="text-input__label">{label}</span>}
      <select className="text-input__field" value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
