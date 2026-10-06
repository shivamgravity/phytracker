import { useModelStatus } from '../hooks/useModelStatus';
import { Loader2, WifiOff } from 'lucide-react';

/** Unobtrusive model status banner — shown at the very top of the page.
 *  Loading: visible while model downloads (~23MB first time, then cached).
 *  Error: shown persistently if the model fails to load.
 *  Ready/idle: nothing shown (no visual clutter). */
export function ModelStatusIndicator() {
  const status = useModelStatus();

  if (status === 'idle' || status === 'ready') return null;

  return (
    <div
      className={`w-full text-xs font-medium py-2 px-4 flex items-center justify-center gap-2 ${
        status === 'loading'
          ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-400 border-b border-indigo-100 dark:border-indigo-500/20 shadow-sm z-50'
          : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border-b border-amber-200 dark:border-amber-900 shadow-sm z-50'
      }`}
    >
      {status === 'loading' && (
        <>
          <Loader2 size={12} className="animate-spin flex-shrink-0" />
          <span>
            Waking up local AI engine... You can start logging tasks immediately!
          </span>
        </>
      )}
      {status === 'error' && (
        <>
          <WifiOff size={12} className="flex-shrink-0" />
          <span>
            AI categorization is currently unavailable. Your sessions will still be securely saved!
          </span>
        </>
      )}
    </div>
  );
}
