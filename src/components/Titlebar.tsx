import { Minus, Square, X as CloseIcon } from 'lucide-react';
import { Tooltip } from './Tooltip';
import { isDesktopTauri } from '../utils/platform';

export async function startWindowDrag(e: React.PointerEvent) {
  if (!isDesktopTauri()) return;
  if (e.isPrimary && e.buttons === 1) {
    try {
      const { getCurrentWindow } = await import('@tauri-apps/api/window');
      await getCurrentWindow().startDragging();
    } catch (err) {
      console.error('Failed to drag window', err);
    }
  }
}

export function DragSpacer({ className = '' }: { className?: string }) {
  if (!isDesktopTauri()) {
    return <div className={`flex-1 ${className}`} />;
  }

  return (
    <div
      data-tauri-drag-region
      onPointerDown={startWindowDrag}
      className={`flex-1 h-full cursor-default select-none ${className}`}
    />
  );
}

export function WindowControls() {
  if (!isDesktopTauri()) return null;

  const handleMinimize = async () => {
    try {
      const { getCurrentWindow } = await import('@tauri-apps/api/window');
      await getCurrentWindow().minimize();
    } catch (e) {
      console.error('Failed to minimize', e);
    }
  };

  const handleMaximize = async () => {
    try {
      const { getCurrentWindow } = await import('@tauri-apps/api/window');
      await getCurrentWindow().toggleMaximize();
    } catch (e) {
      console.error('Failed to maximize', e);
    }
  };

  const handleClose = async () => {
    try {
      const { getCurrentWindow } = await import('@tauri-apps/api/window');
      await getCurrentWindow().close();
    } catch (e) {
      console.error('Failed to close', e);
    }
  };

  return (
    <div className="flex items-center h-full shrink-0 border-l border-slate-200/80 dark:border-slate-800/80 ml-1 pl-1">
      <Tooltip content="Minimize" position="bottom" delay={300}>
        <button
          onClick={handleMinimize}
          aria-label="Minimize"
          className="w-10 h-full text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800/80 transition-colors flex items-center justify-center"
        >
          <Minus size={15} />
        </button>
      </Tooltip>
      <Tooltip content="Maximize" position="bottom" delay={300}>
        <button
          onClick={handleMaximize}
          aria-label="Maximize"
          className="w-10 h-full text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800/80 transition-colors flex items-center justify-center"
        >
          <Square size={12} />
        </button>
      </Tooltip>
      <Tooltip content="Close" position="bottom" delay={300}>
        <button
          onClick={handleClose}
          aria-label="Close"
          className="w-10 h-full text-slate-500 dark:text-slate-400 hover:text-white hover:bg-red-500 transition-colors flex items-center justify-center"
        >
          <CloseIcon size={15} />
        </button>
      </Tooltip>
    </div>
  );
}
