import { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';

interface TimeSelectProps {
  value: string;
  options: { value: string; label: string }[];
  onChange: (val: string) => void;
}

export function TimeSelect({ value, options, onChange }: TimeSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen && listRef.current) {
       setTimeout(() => {
           const selectedBtn = listRef.current?.querySelector('[data-selected="true"]') as HTMLElement;
           if (selectedBtn) {
             selectedBtn.scrollIntoView({ block: 'center' });
           }
       }, 0);
    }
  }, [isOpen]);

  const selectedOption = options.find(o => o.value === value) || options[0];

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between bg-surface-panel text-content-main border border-slate-400 dark:border-slate-600 rounded-lg px-2 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-colors hover:bg-slate-300 dark:hover:bg-slate-700/80"
      >
        <span>{selectedOption?.label || value}</span>
        <ChevronDown size={14} className="text-content-muted" />
      </button>

      {isOpen && (
        <div 
          ref={listRef}
          className="absolute z-50 w-full mt-1 bg-surface-panel border border-border-panel rounded-lg shadow-xl max-h-48 overflow-y-auto custom-scrollbar"
        >
          <div className="p-1 flex flex-col gap-0.5">
            {options.map((opt) => (
              <button
                key={opt.value}
                type="button"
                data-selected={opt.value === value}
                onClick={() => { onChange(opt.value); setIsOpen(false); }}
                className={`w-full text-left px-2 py-1.5 text-sm rounded-md transition-colors hover:bg-indigo-100 dark:bg-indigo-500/20 ${opt.value === value ? 'bg-indigo-500/30 text-indigo-700 dark:text-indigo-300 font-medium' : 'text-content-muted'}`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
