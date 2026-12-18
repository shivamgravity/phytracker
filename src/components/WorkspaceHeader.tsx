import { Calendar, Menu, PanelRightClose, PanelRightOpen, Loader2, WifiOff, ArrowLeft } from 'lucide-react';
import { Tooltip } from './Tooltip';
import { DragSpacer, WindowControls } from './Titlebar';
import { ExtensionPoint } from '../extensions/ExtensionContext';
import { useModelStatus } from '../hooks/useModelStatus';
import { SettingsTab } from './SettingsView';

export type WorkspaceTab = 'today' | 'timeline' | 'both';

const SETTINGS_LABELS: Record<SettingsTab, string> = {
  menu: 'Settings',
  account: 'Profile',
  analytics: 'Analytics',
  preferences: 'Preferences',
  subscription: 'Subscription',
  diagnostics: 'Diagnostics',
};

interface Props {
  tab: WorkspaceTab;
  onTabChange: (tab: WorkspaceTab) => void;
  viewDate: Date | null;
  onResetDate: () => void;
  isMobile: boolean;
  showSettingsTab: SettingsTab | null;
  onCloseSettings: () => void;
  rightSidebarOpen: boolean;
  onToggleRightSidebar: () => void;
  onOpenMobileMenu: () => void;
  onOpenMobileCalendar: () => void;
}

export function WorkspaceHeader({
  tab,
  onTabChange,
  viewDate,
  onResetDate,
  isMobile,
  showSettingsTab,
  onCloseSettings,
  rightSidebarOpen,
  onToggleRightSidebar,
  onOpenMobileMenu,
  onOpenMobileCalendar,
}: Props) {
  const modelStatus = useModelStatus();
  const displayDate = (viewDate ?? new Date()).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  return (
    <header
      className="shrink-0 w-full bg-slate-50/90 dark:bg-slate-950/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 flex items-center px-3 md:pl-4 md:pr-0 select-none z-30 min-h-[3rem] md:h-12"
      style={isMobile ? { paddingTop: 'calc(var(--safe-area-top, 0px) + 0.5rem)', paddingBottom: '0.5rem' } : undefined}
    >
      {/* Left context group */}
      <div className="flex items-center gap-2 shrink-0">
        {!showSettingsTab && (
          <button
            onClick={onOpenMobileMenu}
            aria-label="Open menu"
            className="md:hidden p-2 rounded-full bg-white dark:bg-slate-800 shadow-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 border border-slate-200 dark:border-slate-700 transition-colors"
          >
            <Menu size={18} />
          </button>
        )}

        {showSettingsTab ? (
          <div className="flex items-center gap-2">
            <button
              onClick={onCloseSettings}
              className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-slate-200/60 dark:bg-slate-800/70 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-md transition-colors"
            >
              <ArrowLeft size={14} />
              <span>App</span>
            </button>
            <span className="hidden sm:inline text-xs text-slate-400 dark:text-slate-600">/</span>
            <span className="hidden sm:inline text-xs font-semibold text-slate-700 dark:text-slate-200">
              Settings · {SETTINGS_LABELS[showSettingsTab]}
            </span>
          </div>
        ) : (
          <div className="hidden md:flex items-center gap-2">
            {viewDate ? (
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/80 dark:border-indigo-500/30">
                <Calendar size={13} className="text-indigo-600 dark:text-indigo-400" />
                <span className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                  {displayDate}
                </span>
                <button
                  onClick={onResetDate}
                  className="ml-1 text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-300 hover:text-indigo-800 dark:hover:text-white underline underline-offset-2"
                >
                  Today
                </button>
              </div>
            ) : (
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Today · {displayDate}
              </span>
            )}
          </div>
        )}

        {modelStatus === 'loading' && (
          <Tooltip content="Waking up local AI engine... You can start logging tasks immediately!" position="bottom" delay={150}>
            <div className="hidden sm:flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-500/20 text-[11px] font-medium">
              <Loader2 size={11} className="animate-spin" />
              <span>Waking AI</span>
            </div>
          </Tooltip>
        )}
        {modelStatus === 'error' && (
          <Tooltip content="AI categorization is currently unavailable. Your sessions will still be securely saved!" position="bottom" delay={150}>
            <div className="hidden sm:flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border border-amber-200/80 dark:border-amber-800/50 text-[11px] font-medium">
              <WifiOff size={11} />
              <span>AI Offline</span>
            </div>
          </Tooltip>
        )}
      </div>

      <DragSpacer />

      {/* Center view switcher */}
      {!showSettingsTab && (
        <div className="flex bg-slate-200/90 dark:bg-slate-800/80 rounded-full p-0.5 shadow-inner border border-slate-300/80 dark:border-slate-700 shrink-0">
          {(['today', 'timeline', ...(isMobile ? [] : ['both'])] as WorkspaceTab[]).map((t) => (
            <button
              key={t}
              onClick={() => onTabChange(t)}
              className={`px-3.5 sm:px-4 py-1 text-xs sm:text-sm font-semibold capitalize transition-all rounded-full ${
                tab === t
                  ? 'bg-white dark:bg-slate-950 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {t === 'today' ? (viewDate ? 'Day Summary' : "Today's Work") : t}
            </button>
          ))}
        </div>
      )}

      <DragSpacer />

      {/* Right actions + desktop window controls */}
      <div className="flex items-center gap-1.5 h-full shrink-0 md:pr-2">
        <div className="flex items-center gap-1.5">
          <ExtensionPoint name="NavbarRight" />
        </div>

        {!showSettingsTab && (
          <div className="hidden lg:flex items-center">
            <Tooltip content={rightSidebarOpen ? 'Close Sidebar' : 'Open Sidebar'} position="bottom" delay={200}>
              <button
                onClick={onToggleRightSidebar}
                aria-label={rightSidebarOpen ? 'Close Calendar Sidebar' : 'Open Calendar Sidebar'}
                className="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors rounded-lg hover:bg-slate-200/70 dark:hover:bg-slate-800/80"
              >
                {rightSidebarOpen ? <PanelRightClose size={18} /> : <PanelRightOpen size={18} />}
              </button>
            </Tooltip>
          </div>
        )}

        {!showSettingsTab && (
          <button
            onClick={onOpenMobileCalendar}
            aria-label="Open calendar"
            className="lg:hidden p-2 rounded-full bg-white dark:bg-slate-800 shadow-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 border border-slate-200 dark:border-slate-700 transition-colors"
          >
            <Calendar size={18} />
          </button>
        )}

        <WindowControls />
      </div>
    </header>
  );
}
