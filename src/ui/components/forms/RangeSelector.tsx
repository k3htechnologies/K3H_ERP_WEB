import { THEME } from "@/core/constants/theme";
import React, { useState, useEffect } from "react";

export type RangeSelectorOption = {
  id: string | number;
  name: string;
};

export interface RangeSelectorProps {
  label?: string;
  required?: boolean;
  value: number | string;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  options?: RangeSelectorOption[];
  minLabel?: string;
  maxLabel?: string;
  prefix?: string;
  suffix?: string;
  disabled?: boolean;
  error?: string;
  className?: string;
  inputMode?: boolean;
}

export const RangeSelector: React.FC<RangeSelectorProps> = ({
  label,
  required = false,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  options,
  minLabel,
  maxLabel,
  prefix,
  suffix,
  disabled = false,
  error,
  className = "",
  inputMode = false,
}) => {
  const [localInput, setLocalInput] = useState<string>(String(value ?? ""));
  const theme = THEME

  useEffect(() => {
    setLocalInput(String(value ?? ""));
  }, [value]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const cleanDigits = raw.replace(/[^0-9]/g, "");
    setLocalInput(cleanDigits);

    if (cleanDigits !== "") {
      const num = Number(cleanDigits);
      onChange(num);
    }
  };

  const handleInputBlur = () => {
    let num = Number(localInput || min);
    if (num < min) num = min;
    if (num > max) num = max;
    setLocalInput(String(num));
    onChange(num);
  };

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const num = Number(e.target.value);
    setLocalInput(String(num));
    onChange(num);
  };

  return (
    <div className={`w-full mb-3 ${className}`}>
      {label && (
        <div className="flex items-center justify-between mb-1.5">
          <label style={{
            display: 'block',
            fontSize: theme.fontSize.sm,
            fontWeight: theme.fontWeight.medium,
            color: theme.colors.text,
            marginBottom: theme.spacing.sm,
          }}>
            {label} {required && <span style={{ color: theme.colors.error, marginLeft: '4px' }}>*</span>}
          </label>

          {inputMode && (
            <div className="flex items-center bg-gray-50 border border-gray-200 focus-within:border-blue-500 focus-within:bg-white rounded-md px-2 py-0.5 transition-colors shadow-xs">
              {prefix && (
                <span className="text-xs font-bold text-gray-600 mr-1 select-none">
                  {prefix}
                </span>
              )}
              <input
                type="text"
                inputMode="numeric"
                value={localInput}
                onChange={handleInputChange}
                onBlur={handleInputBlur}
                disabled={disabled}
                className="w-16 sm:w-20 bg-transparent text-xs font-bold text-gray-800 text-right focus:outline-none"
              />
              {suffix && (
                <span className="text-xs font-bold text-gray-600 ml-1 select-none">
                  {suffix}
                </span>
              )}
            </div>
          )}
        </div>
      )}

      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={Number(value || min)}
        onChange={handleSliderChange}
        disabled={disabled}
        className="w-full accent-blue-600 cursor-pointer h-2 bg-gray-200 rounded-lg"
      />

      {options && options.length > 0 ? (
        <div className="flex justify-between text-[11px] text-gray-500 mt-1">
          {options.map((o) => (
            <span key={String(o.id)}>{o.name}</span>
          ))}
        </div>
      ) : minLabel || maxLabel ? (
        <div className="flex justify-between text-[11px] text-gray-500 mt-1">
          <span>{minLabel || ""}</span>
          <span>{maxLabel || ""}</span>
        </div>
      ) : null}

      {error && (
        <p className="text-red-500 text-xs mt-1 font-medium">{error}</p>
      )}
    </div>
  );
};

export default RangeSelector;
