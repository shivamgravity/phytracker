import { X, Sparkles, ShieldCheck, Clock, CheckCircle2 } from 'lucide-react';

interface Props {
  onClose: () => void;
}

export function HowItWorksModal({ onClose }: Props) {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div 
        className="bg-surface-panel border border-border-panel rounded-2xl w-full max-w-md shadow-2xl flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-4 rounded-t-2xl border-b border-border-panel flex items-center justify-between">
          <h2 className="font-semibold text-content-main flex items-center gap-2">
             <Sparkles size={18} className="text-indigo-700 dark:text-indigo-400" />
             How it Works
          </h2>
          <button 
            onClick={onClose}
            className="text-content-muted hover:text-content-main transition-colors p-1"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6 flex flex-col gap-6">
          <div className="text-sm text-content-muted">
            Welcome to PhyTracker! Here is a quick guide on how to get the most out of your private workspace:
          </div>

          <div className="flex gap-4">
            <div className="mt-1 flex-shrink-0">
              <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-500/20 border border-indigo-300 dark:border-indigo-500/30 flex items-center justify-center text-indigo-700 dark:text-indigo-400">
                <Sparkles size={16} />
              </div>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-content-main">Smart AI Categorization</h3>
              <p className="text-xs text-content-muted mt-1 leading-relaxed">
                Just type what you are doing and hit Enter to start a task, and click Stop when you're done. The local AI will automatically analyze your description and assign it to the correct project based on your history and custom rules.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="mt-1 flex-shrink-0">
              <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-500/20 border border-emerald-300 dark:border-emerald-500/30 flex items-center justify-center text-emerald-700 dark:text-emerald-400">
                <ShieldCheck size={16} />
              </div>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-content-main">100% Private & Local</h3>
              <p className="text-xs text-content-muted mt-1 leading-relaxed">
                Your data never leaves your computer. The AI categorization runs locally in your browser, and all your timeline data is safely stored in your browser's local database.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="mt-1 flex-shrink-0">
              <div className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-500/20 border border-amber-300 dark:border-amber-500/30 flex items-center justify-center text-amber-700 dark:text-amber-400">
                <Clock size={16} />
              </div>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-content-main">Edit Anytime</h3>
              <p className="text-xs text-content-muted mt-1 leading-relaxed">
                Forgot to log a task? Open the "Timeline" tab to manually insert past tasks, or click on any existing task to edit its time, project, or description.
              </p>
            </div>
          </div>

        </div>
        
        <div className="p-4 bg-surface-app rounded-b-2xl border-t border-border-panel flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 text-sm font-medium bg-btn-primary-bg hover:bg-btn-primary-hover text-btn-primary-text rounded-lg transition-colors flex items-center gap-2"
          >
            <CheckCircle2 size={16} /> Got it!
          </button>
        </div>
      </div>
    </div>
  );
}
