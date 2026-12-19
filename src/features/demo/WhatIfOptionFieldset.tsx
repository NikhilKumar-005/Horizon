import React from 'react';

interface WhatIfOptionFieldsetProps {
  legend: string;
  options: readonly { id: string; label: string }[];
  selectedId: string;
  onSelect: (id: string) => void;
}

export const WhatIfOptionFieldset: React.FC<WhatIfOptionFieldsetProps> = ({
  legend,
  options,
  selectedId,
  onSelect,
}) => {
  return (
    <fieldset className="space-y-2">
      <legend className="font-tech text-[0.64rem] uppercase tracking-[0.12em] text-[#EAB47A]">
        {legend}
      </legend>
      <div className="grid gap-1.5">
        {options.map((opt) => {
          const active = selectedId === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={active}
              onClick={() => onSelect(opt.id)}
              className={`min-h-[38px] rounded-xl border px-3 py-2 text-left text-xs transition-colors ${
                active
                  ? 'border-[#34D1BF] bg-[rgba(52,209,191,0.14)] text-[#F3EEE6] font-medium'
                  : 'border-[rgba(243,238,230,0.14)] bg-[rgba(7,9,15,0.55)] text-[#C5CDD8] hover:border-[rgba(243,238,230,0.32)]'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
};
