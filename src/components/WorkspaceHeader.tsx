import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Check,
  ChevronDown,
  Clock,
  Columns2,
  LayoutList,
  Loader2,
  Menu,
  PanelRightClose,
  PanelRightOpen,
  WifiOff,
} from 'lucide-react';
import { Tooltip } from './Tooltip';
import { startWindowDrag, WindowControls } from './Titlebar';
import { ExtensionPoint } from '../extensions/ExtensionContext';
import { useModelStatus } from '../hooks/useModelStatus';
import { isDesktopTauri } from '../utils/platform';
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

interface ViewOption {
  id: WorkspaceTab;
  label: string;
  description: string;
  icon: typeof LayoutList;
}

interface WorkspaceHeaderProps {
  tab: WorkspaceTab;
  onTabChange: (tab: WorkspaceTab) => void;
  viewDate: Date | null;
  isMobile: boolean;
  showSettingsTab: SettingsTab | null;
  onCloseSettings: () => void;
  onOpenMobileMenu: () => void;
}

function ViewSwitcherDropdown({
  tab,
  onTabChange,
  viewDate,
  isMobile,
}: {
  tab: WorkspaceTab;
  onTabChange: (tab: WorkspaceTab) => void;
  viewDate: Date | null;
  isMobile: boolean;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const options: ViewOption[] = [
    {
      id: 'today',
      label: viewDate ? 'Day Summary' : "Today's Work",
      description: 'Summary grouped by project',
      icon: LayoutList,
    },
    {
      id: 'timeline',
      label: 'Timeline',
      description: 'Chronological session log',
      icon: Clock,
    },
    ...(isMobile
      ? []
      : [
          {
            id: 'both' as WorkspaceTab,
            label: 'Both',
            description: 'Summary & timeline side by side',
            icon: Columns2,
          },
        ]),
  ];

  const activeOption = options.find((opt) => opt.id === tab) ?? options[0];
  const ActiveIcon = activeOption.icon;

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative pointer-events-auto">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Switch workspace view (current: ${activeOption.label})`}
        className={`flex items-center gap-1.5 h-10 md:h-9 px-3.5 rounded-full text-sm font-semibold whitespace-nowrap backdrop-blur-md border transition-all shadow-sm ${
          open
            ? 'bg-white dark:bg-slate-800 border-indigo-300 dark:border-indigo-500/50 text-slate-900 dark:text-white shadow-md'
            : 'bg-white/85 dark:bg-slate-900/80 border-slate-200/80 dark:border-slate-700/70 text-slate-800 dark:text-slate-100 hover:bg-white dark:hover:bg-slate-800/90 hover:border-slate-300 dark:hover:border-slate-600'
        }`}
      >
        <ActiveIcon size={16} className="md:w-[14px] md:h-[14px] text-indigo-600 dark:text-indigo-400 shrink-0" />
        <span className="truncate max-w-[132px] sm:max-w-none">{activeOption.label}</span>
        <ChevronDown
          size={16}
          className={`md:w-[14px] md:h-[14px] text-slate-400 dark:text-slate-500 shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180 text-slate-600 dark:text-slate-300' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Workspace view"
          className="absolute left-1/2 -translate-x-1/2 top-full mt-2 w-60 sm:w-64 p-1.5 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200/90 dark:border-slate-700/80 shadow-xl z-50 animate-in fade-in zoom-in-95 duration-150"
        >
          {options.map((opt) => {
            const Icon = opt.icon;
            const isActive = opt.id === tab;
            return (
              <button
                key={opt.id}
                type="button"
                role="menuitemradio"
                aria-checked={isActive}
                onClick={() => {
                  onTabChange(opt.id);
                  setOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left transition-colors ${
                  isActive
                    ? 'bg-indigo-50/90 dark:bg-indigo-500/15 text-slate-900 dark:text-white'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100/90 dark:hover:bg-slate-800/80'
                }`}
              >
                <div
                  className={`p-1.5 rounded-lg shrink-0 ${
                    isActive
                      ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  <Icon size={15} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs sm:text-sm font-semibold leading-tight">{opt.label}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight mt-0.5 truncate">
                    {opt.description}
                  </div>
                </div>
                {isActive && (
                  <Check size={15} className="text-indigo-600 dark:text-indigo-400 shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/** Borderless floating overlay rendered inside <main> so the view switcher is mathematically centered over the workspace content. */
export function WorkspaceHeader({
  tab,
  onTabChange,
  viewDate,
  isMobile,
  showSettingsTab,
  onCloseSettings,
  onOpenMobileMenu,
}: WorkspaceHeaderProps) {
  const modelStatus = useModelStatus();
  const desktopTauri = isDesktopTauri();
  const displayDate = new Date().toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  return (
    <header
      className="absolute top-0 left-0 right-0 z-30 pointer-events-none select-none bg-gradient-to-b from-slate-50 via-slate-50/85 to-transparent dark:from-slate-950 dark:via-slate-950/85 pb-5"
      style={
        isMobile
          ? { paddingTop: 'calc(var(--safe-area-top, 0px) + 0.5rem)' }
          : { paddingTop: '0.5rem' }
      }
    >
      {/* Invisible drag region spanning empty space on frameless desktop builds */}
      {desktopTauri && (
        <div
          data-tauri-drag-region
          onPointerDown={startWindowDrag}
          className="absolute inset-x-0 top-0 h-12 pointer-events-auto cursor-default"
        />
      )}

      <div className="relative flex items-center justify-between px-3 md:px-4 h-10 md:h-9">
        {/* Left floating context group */}
        <div className="flex items-center gap-2 shrink-0 pointer-events-auto z-10">
          {!showSettingsTab && (
            <button
              type="button"
              onClick={onOpenMobileMenu}
              aria-label="Open menu"
              className="md:hidden w-10 h-10 flex items-center justify-center rounded-full bg-white/85 dark:bg-slate-900/80 backdrop-blur-md shadow-sm text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-200/80 dark:border-slate-700/70 transition-colors"
            >
              <Menu size={21} />
            </button>
          )}

          {showSettingsTab ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onCloseSettings}
                className="flex items-center gap-1.5 h-10 md:h-auto px-3.5 md:px-3 py-1.5 text-sm md:text-xs font-medium text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white bg-white/85 dark:bg-slate-900/80 hover:bg-white dark:hover:bg-slate-800 backdrop-blur-md border border-slate-200/80 dark:border-slate-700/70 rounded-full shadow-sm transition-colors"
              >
                <ArrowLeft size={16} className="md:w-[14px] md:h-[14px]" />
                <span>App</span>
              </button>
              <span className="hidden sm:inline text-xs text-slate-400 dark:text-slate-600">/</span>
              <span className="hidden sm:inline text-xs font-semibold text-slate-600 dark:text-slate-300">
                Settings · {SETTINGS_LABELS[showSettingsTab]}
              </span>
            </div>
          ) : (
            !viewDate && modelStatus !== 'loading' && modelStatus !== 'error' && (
              <span className="hidden lg:inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-950/70 backdrop-blur-sm">
                Today · {displayDate}
              </span>
            )
          )}

          {modelStatus === 'loading' && (
            <Tooltip
              content="Waking up local AI engine... You can start logging tasks immediately!"
              position="bottom"
              delay={150}
            >
              <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50/90 dark:bg-indigo-950/70 backdrop-blur-md text-indigo-600 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-500/30 text-[11px] font-medium shadow-sm">
                <Loader2 size={11} className="animate-spin" />
                <span>Waking AI</span>
              </div>
            </Tooltip>
          )}
          {modelStatus === 'error' && (
            <Tooltip
              content="AI categorization is currently unavailable. Your sessions will still be securely saved!"
              position="bottom"
              delay={150}
            >
              <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50/90 dark:bg-amber-950/70 backdrop-blur-md text-amber-700 dark:text-amber-400 border border-amber-200/80 dark:border-amber-800/50 text-[11px] font-medium shadow-sm">
                <WifiOff size={11} />
                <span>AI Offline</span>
              </div>
            </Tooltip>
          )}
        </div>

        {/* True-centered floating view dropdown */}
        {!showSettingsTab && (
          <div className="pointer-events-none absolute inset-x-0 flex justify-center">
            <ViewSwitcherDropdown
              tab={tab}
              onTabChange={onTabChange}
              viewDate={viewDate}
              isMobile={isMobile}
            />
          </div>
        )}
      </div>
    </header>
  );
}

interface WorkspaceTopRightControlsProps {
  isMobile: boolean;
  showSettingsTab: SettingsTab | null;
  rightSidebarOpen: boolean;
  onToggleRightSidebar: () => void;
  onOpenMobileCalendar: () => void;
}

/** Floating top-right controls pinned to the window corner (above the right sidebar on desktop when open). */
export function WorkspaceTopRightControls({
  isMobile,
  showSettingsTab,
  rightSidebarOpen,
  onToggleRightSidebar,
  onOpenMobileCalendar,
}: WorkspaceTopRightControlsProps) {
  return (
    <div
      className="absolute top-0 right-0 z-[45] flex items-center gap-1 md:gap-1.5 pr-3 md:pr-2 select-none pointer-events-auto"
      style={
        isMobile
          ? { paddingTop: 'calc(var(--safe-area-top, 0px) + 0.5rem)' }
          : { paddingTop: '0.5rem' }
      }
    >
      <div className="flex items-center gap-1 md:gap-1.5 h-10 md:h-9">
        <ExtensionPoint name="NavbarRight" />
      </div>

      {!showSettingsTab && (
        <div className="hidden lg:flex items-center">
          <Tooltip content={rightSidebarOpen ? 'Close Sidebar' : 'Open Sidebar'} position="bottom" delay={200}>
            <button
              type="button"
              onClick={onToggleRightSidebar}
              aria-label={rightSidebarOpen ? 'Close Calendar Sidebar' : 'Open Calendar Sidebar'}
              className="p-2 rounded-full bg-white/75 dark:bg-slate-900/70 hover:bg-white dark:hover:bg-slate-800 backdrop-blur-md border border-slate-200/70 dark:border-slate-700/60 shadow-sm text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors"
            >
              {rightSidebarOpen ? <PanelRightClose size={16} /> : <PanelRightOpen size={16} />}
            </button>
          </Tooltip>
        </div>
      )}

      {!showSettingsTab && (
        <button
          type="button"
          onClick={onOpenMobileCalendar}
          aria-label="Open calendar"
          className="lg:hidden w-10 h-10 flex items-center justify-center rounded-full bg-white/85 dark:bg-slate-900/80 backdrop-blur-md shadow-sm text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-200/80 dark:border-slate-700/70 transition-colors"
        >
          <Calendar size={20} />
        </button>
      )}

      <WindowControls />
    </div>
  );
}
