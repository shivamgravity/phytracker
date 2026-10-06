import { useState, useRef, useEffect } from 'react';
import { MAX_DESCRIPTION_LENGTH } from '../config';
import { ArrowUp } from 'lucide-react';

export function SessionInput({ onStart }: { onStart: (desc: string) => void }) {
  const [desc, setDesc] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  const handleStart = () => {
    if (desc.trim()) {
      onStart(desc.trim());
      setDesc('');
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto'; // Reset height on submit
      }
    }
  };

  useEffect(() => {
    // Focus the input when mounted on desktop to be ready
    if (window.innerWidth > 768 && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, []);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const newHeight = Math.min(textareaRef.current.scrollHeight, 120);
      textareaRef.current.style.height = `${newHeight}px`;
    }
  }, [desc]);

  return (
    <div className="relative flex items-end bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[28px] shadow-[0_8px_30px_rgb(0,0,0,0.12)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.4)] p-1.5 pl-6 transition-all focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-indigo-500">
      <textarea
        ref={textareaRef}
        rows={1}
        className="flex-1 bg-transparent text-slate-900 dark:text-white outline-none placeholder:text-slate-400 text-sm sm:text-base pr-4 py-3 resize-none overflow-y-auto custom-scrollbar min-h-[44px] leading-normal"
        placeholder="What are you working on?"
        maxLength={MAX_DESCRIPTION_LENGTH}
        value={desc}
        onChange={e => setDesc(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleStart();
          }
        }}
      />
      
      <div className="flex items-center gap-3 pb-[1px] sm:pb-[2px]">
        <span className="text-xs text-slate-400 hidden sm:block mb-[10px]">
          {desc.length}/{MAX_DESCRIPTION_LENGTH}
        </span>
        <button
          onClick={handleStart}
          disabled={!desc.trim()}
          className="shrink-0 flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-200 disabled:dark:bg-slate-800 disabled:text-slate-400 disabled:cursor-not-allowed text-white transition-all transform active:scale-95"
          title="Start Session"
        >
          <ArrowUp size={20} strokeWidth={3} />
        </button>
      </div>
    </div>
  );
}
