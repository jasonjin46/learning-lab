import type { ChangeEvent } from 'react';

interface SliderControlProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  formatValue?: (v: number) => string;
  helpText?: string;
  onChange: (v: number) => void;
}

export function SliderControl({
  id,
  label,
  value,
  min,
  max,
  step,
  formatValue,
  helpText,
  onChange,
}: SliderControlProps) {
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    onChange(Number(e.target.value));
  };

  return (
    <div className="slider-field">
      <div className="slider-top">
        <label className="slider-label" htmlFor={id}>
          {label}
        </label>
        <span className="slider-value">{formatValue ? formatValue(value) : String(value)}</span>
      </div>
      <input
        id={id}
        className="slider-input"
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={handleChange}
      />
      {helpText && <span className="slider-help">{helpText}</span>}
    </div>
  );
}
