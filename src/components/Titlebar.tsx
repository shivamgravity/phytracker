import { Minus, Square, X as CloseIcon } from 'lucide-react';
import { Tooltip } from './Tooltip';

export function Titlebar() {
  const isTauri = typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
  const isMobile = typeof navigator !== 'undefined' && /android|iphone|ipad|ipod/i.test(navigator.userAgent);
  if (!isTauri || isMobile) return null;

  const handleMinimize = async () => {
    try {
      const { getCurrentWindow } = await import('@tauri-apps/api/window');
      await getCurrentWindow().minimize();
    } catch (e) { console.error('Failed to minimize', e); }
  };

  const handleMaximize = async () => {
    try {
      const { getCurrentWindow } = await import('@tauri-apps/api/window');
      await getCurrentWindow().toggleMaximize();
    } catch (e) { console.error('Failed to maximize', e); }
  };

  const handleClose = async () => {
    try {
      const { getCurrentWindow } = await import('@tauri-apps/api/window');
      await getCurrentWindow().close();
    } catch (e) { console.error('Failed to close', e); }
  };

  const handleDrag = async (e: React.PointerEvent) => {
    // Only trigger drag on primary mouse click
    if (e.isPrimary && e.buttons === 1) {
      try {
        const { getCurrentWindow } = await import('@tauri-apps/api/window');
        await getCurrentWindow().startDragging();
      } catch (err) { console.error('Failed to drag', err); }
    }
  };

  return (
    <div className="shrink-0 h-8 w-full bg-surface-panel border-b border-border-panel/60 flex justify-between items-center select-none z-[60]">
      <div 
        data-tauri-drag-region 
        onPointerDown={handleDrag}
        className="flex-1 h-full cursor-default" 
      />
      <div className="flex h-full shrink-0">
        <Tooltip content="Minimize" position="bottom" delay={300}>
          <button 
            onClick={handleMinimize} 
            className="px-4 h-full text-content-muted hover:text-content-main hover:bg-surface-panel transition-colors flex items-center justify-center"
          >
            <Minus size={16} />
          </button>
        </Tooltip>
        <Tooltip content="Maximize" position="bottom" delay={300}>
          <button 
            onClick={handleMaximize} 
            className="px-4 h-full text-content-muted hover:text-content-main hover:bg-surface-panel transition-colors flex items-center justify-center"
          >
            <Square size={13} />
          </button>
        </Tooltip>
        <Tooltip content="Close" position="bottom" delay={300}>
          <button 
            onClick={handleClose} 
            className="px-4 h-full text-content-muted hover:text-white hover:bg-red-500 transition-colors flex items-center justify-center"
          >
            <CloseIcon size={16} />
          </button>
        </Tooltip>
      </div>
    </div>
  );
}
