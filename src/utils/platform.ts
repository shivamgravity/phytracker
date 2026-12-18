export function isTauriRuntime(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

export function isMobilePlatform(): boolean {
  if (typeof window === 'undefined') return false;
  if ('AndroidStatusBarBridge' in window) return true;
  if (typeof navigator !== 'undefined' && /android|iphone|ipad|ipod/i.test(navigator.userAgent)) {
    return true;
  }
  // Fallback for Android tablets or WebViews reporting a desktop User-Agent
  if (
    isTauriRuntime() &&
    window.matchMedia?.('(pointer: coarse)').matches &&
    window.innerWidth < 1024
  ) {
    return true;
  }
  return false;
}

export function isDesktopTauri(): boolean {
  return isTauriRuntime() && !isMobilePlatform();
}
