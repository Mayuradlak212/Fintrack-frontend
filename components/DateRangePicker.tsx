import React from 'react';
import { CalendarDays, X } from 'lucide-react';

interface DateRange {
  from: string; // 'YYYY-MM-DD'
  to: string;   // 'YYYY-MM-DD'
}

interface DateRangePickerProps {
  value: DateRange;
  onChange: (range: DateRange) => void;
}

export default function DateRangePicker({ value, onChange }: DateRangePickerProps) {
  const hasFilter = value.from || value.to;

  const inputCls =
    'bg-white/[0.03] border border-white/[0.09] rounded-xl text-xs text-txt-primary outline-none ' +
    'focus:ring-2 focus:ring-accent/40 focus:border-accent transition-all py-2 px-3 ' +
    'placeholder:text-txt-muted [color-scheme:dark] cursor-pointer flex-1 sm:flex-initial min-w-[125px]';

  return (
    <div
      className={`flex flex-wrap sm:flex-nowrap items-center gap-2 p-1.5 bg-bg-card border rounded-xl w-full sm:w-auto transition-colors ${
        hasFilter ? 'border-accent/35' : 'border-white/[0.07]'
      }`}
    >
      <CalendarDays size={13} className={`ml-1.5 shrink-0 ${hasFilter ? 'text-accent-light' : 'text-txt-muted'}`} />

      {/* From */}
      <input
        type="date"
        value={value.from}
        max={value.to || undefined}
        onChange={e => onChange({ ...value, from: e.target.value })}
        className={inputCls}
        title="From date"
        aria-label="From date"
      />

      <span className="text-txt-muted text-xs shrink-0">→</span>

      {/* To */}
      <input
        type="date"
        value={value.to}
        min={value.from || undefined}
        onChange={e => onChange({ ...value, to: e.target.value })}
        className={inputCls}
        title="To date"
        aria-label="To date"
      />

      {/* Clear */}
      {hasFilter && (
        <button
          type="button"
          onClick={() => onChange({ from: '', to: '' })}
          className="p-1.5 mr-0.5 rounded-lg text-txt-muted hover:text-debit-light hover:bg-red-500/10 transition-all cursor-pointer shrink-0"
          title="Clear date filter"
          aria-label="Clear date filter"
        >
          <X size={13} />
        </button>
      )}
    </div>
  );
}
