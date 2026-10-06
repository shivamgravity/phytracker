import { createContext, useContext, useState, ReactNode, useRef, useEffect } from 'react';
import { AlertCircle, X, HelpCircle, CheckCircle } from 'lucide-react';

interface DialogOptions {
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'danger' | 'info' | 'warning';
  defaultValue?: string;
}

interface DialogContextType {
  confirm: (options: DialogOptions | string) => Promise<boolean>;
  prompt: (options: DialogOptions | string) => Promise<string | null>;
}

const DialogContext = createContext<DialogContextType | undefined>(undefined);

export function DialogProvider({ children }: { children: ReactNode }) {
  const [dialog, setDialog] = useState<{
    type: 'confirm' | 'prompt';
    options: DialogOptions;
    resolve: (value: any) => void;
  } | null>(null);
  
  const [promptValue, setPromptValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (dialog?.type === 'prompt') {
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [dialog]);

  const confirm = (options: DialogOptions | string): Promise<boolean> => {
    return new Promise((resolve) => {
      const opts = typeof options === 'string' ? { message: options } : options;
      setDialog({ type: 'confirm', options: opts, resolve });
    });
  };

  const prompt = (options: DialogOptions | string): Promise<string | null> => {
    return new Promise((resolve) => {
      const opts = typeof options === 'string' ? { message: options } : options;
      setPromptValue(opts.defaultValue || '');
      setDialog({ type: 'prompt', options: opts, resolve });
    });
  };

  const handleClose = (value: any) => {
    if (dialog) {
      dialog.resolve(value);
      setDialog(null);
    }
  };

  return (
    <DialogContext.Provider value={{ confirm, prompt }}>
      {children}
      {dialog && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200"
          onClick={(e) => { if (e.target === e.currentTarget) handleClose(dialog.type === 'prompt' ? null : false); }}
        >
          <div className="bg-surface-panel border border-border-panel rounded-xl shadow-2xl p-6 w-full max-w-sm mx-4 animate-in zoom-in-95 duration-200">
             <div className="flex items-start justify-between mb-4">
               <div className="flex items-center gap-3">
                 {dialog.options.type === 'danger' && <AlertCircle className="text-red-500" size={24} />}
                 {dialog.options.type === 'info' && <CheckCircle className="text-blue-500" size={24} />}
                 {dialog.options.type === 'warning' && <HelpCircle className="text-amber-500" size={24} />}
                 <h3 className="text-lg font-semibold text-content-main">
                   {dialog.options.title || (dialog.type === 'prompt' ? 'Input Required' : 'Confirm')}
                 </h3>
               </div>
               <button onClick={() => handleClose(dialog.type === 'prompt' ? null : false)} className="text-content-muted hover:text-content-main transition-colors">
                 <X size={20} />
               </button>
             </div>
             <p className="text-content-muted text-sm mb-6 whitespace-pre-wrap leading-relaxed">{dialog.options.message}</p>
             
             {dialog.type === 'prompt' && (
                <input 
                  ref={inputRef}
                  type="text" 
                  value={promptValue}
                  onChange={e => setPromptValue(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') handleClose(promptValue);
                    if (e.key === 'Escape') handleClose(null);
                  }}
                  className="w-full bg-surface-panel text-content-main border border-slate-400 dark:border-slate-600 rounded-lg px-4 py-2.5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none mb-6"
                />
             )}
             
             <div className="flex gap-3 justify-end">
               <button onClick={() => handleClose(dialog.type === 'prompt' ? null : false)} className="px-4 py-2.5 text-sm font-medium text-content-muted hover:text-content-main hover:bg-surface-panel rounded-lg transition-colors">
                 {dialog.options.cancelText || 'Cancel'}
               </button>
               <button 
                 onClick={() => handleClose(dialog.type === 'prompt' ? promptValue : true)}
                 className={`px-5 py-2.5 text-sm font-medium text-white rounded-lg transition-colors ${dialog.options.type === 'danger' ? 'bg-red-600 hover:bg-red-700' : 'bg-btn-primary-bg hover:bg-btn-primary-hover'}`}
               >
                 {dialog.options.confirmText || (dialog.type === 'prompt' ? 'OK' : 'Confirm')}
               </button>
             </div>
          </div>
        </div>
      )}
    </DialogContext.Provider>
  );
}

export function useDialog() {
  const context = useContext(DialogContext);
  if (!context) throw new Error('useDialog must be used within DialogProvider');
  return context;
}
