import { useState, useCallback, useEffect } from 'react';
import { SessionInput } from './components/SessionInput';
import { ActiveSession } from './components/ActiveSession';
import { WorkSummary } from './components/WorkSummary';
import { Timeline } from './components/Timeline';
import { Statistics } from './components/Statistics';
import { ModelStatusIndicator } from './components/ModelStatus';
import { RecentSessionToast } from './components/RecentSessionToast';
import { SessionDetailsPanel } from './components/SessionDetailsPanel';
import { CalendarSidebar } from './components/CalendarSidebar';
import { useSession } from './hooks/useSession';
import { useDashboard } from './hooks/useDashboard';
import { FeedbackModal } from './components/FeedbackModal';
import { ContactModal } from './components/ContactModal';
import { WorkSession } from './data/types';
import { Calendar, X, Menu, PanelRightOpen, PanelRightClose } from 'lucide-react';
import './index.css';
type Tab = 'today' | 'timeline' | 'both';

import { ManualSessionModal } from './components/ManualSessionModal';
import { Tooltip } from './components/Tooltip';
import { ProjectSidebar } from './components/ProjectSidebar';
import { CollapsedSidebar } from './components/CollapsedSidebar';
import { SettingsView, SettingsTab as STab } from './components/SettingsView';

import { HowItWorksModal } from './components/HowItWorksModal';
import { Titlebar } from './components/Titlebar';

import { ExtensionProvider } from './extensions/ExtensionContext';
import { PhyTrackerPlugin } from './extensions/types';

interface AppProps {
  plugins?: PhyTrackerPlugin[];
}

export default function App({ plugins = [] }: AppProps) {
  const [tab, setTab] = useState<Tab>('today');
  const [viewDate, setViewDate] = useState<Date | null>(null);
  const [selectedSession, setSelectedSession] = useState<WorkSession | null>(null);
  const [showManualEntry, setShowManualEntry] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [showContact, setShowContact] = useState(false);
  const [dismissedWarning, setDismissedWarning] = useState(false);
  
  const [showSettingsTab, setShowSettingsTab] = useState<STab | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [leftSidebarOpen, setLeftSidebarOpen] = useState(true);
  const [rightSidebarOpen, setRightSidebarOpen] = useState(true);
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    if (isMobile && tab === 'both') {
      setTab('today');
    }
  }, [isMobile, tab]);
  const [showHelp, setShowHelp] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileCalendarOpen, setMobileCalendarOpen] = useState(false);
  const [isDark, setIsDark] = useState(() => {
    if (typeof document !== 'undefined') {
       return document.documentElement.classList.contains("dark");
    }
    return false;
  });

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    if (next) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("phytracker-theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("phytracker-theme", "light");
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined' && (window as any).AndroidStatusBarBridge) {
      try {
        (window as any).AndroidStatusBarBridge.setStatusBarDarkIcons(!isDark);
      } catch (e) {
        // ignore on other platforms
      }
    }
  }, [isDark]);

  const { projects, allProjects, activeProjects, sessions, reload } = useDashboard(viewDate);

  const handleSessionUpdate = useCallback(() => {
    reload();
  }, [reload]);

  useEffect(() => {
    if (typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window) {
      document.documentElement.style.fontSize = '18px';
    }
  }, []);

  useEffect(() => {
      if (selectedSession) {
          const fresh = sessions.find(s => s.id === selectedSession.id);
          if (fresh) setSelectedSession(fresh);
      }
  }, [sessions, selectedSession]);

  const { activeSession, startSession, stopSession, createManualSession } = useSession(handleSessionUpdate);

  const headerDateString = viewDate ? viewDate.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }) : null;

  return (
    <ExtensionProvider plugins={plugins}>
      <div className="h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 font-sans overflow-hidden">
        <Titlebar />
        <ModelStatusIndicator />
        
        {/* Full Height App Container (Row) */}
        <div className="flex-1 flex overflow-hidden relative">
          {/* Left Sidebar (Projects Hub) */}
          {leftSidebarOpen ? (
          <div className="hidden md:flex animate-in slide-in-from-left duration-200">
             <ProjectSidebar 
               projects={allProjects}
               onChanged={reload}
               activeSettingsTab={showSettingsTab === 'menu' ? 'account' : showSettingsTab}
               onOpenSettings={setShowSettingsTab}
               onCloseSettings={() => setShowSettingsTab(null)}
               onOpenHelp={() => setShowHelp(true)}
               onOpenFeedback={() => setShowFeedback(true)}
               onOpenSupport={() => setShowContact(true)}
               isDark={isDark}
               toggleTheme={toggleTheme}
               onCollapse={() => setLeftSidebarOpen(false)}
             />
          </div>
          ) : (
            <CollapsedSidebar 
              projects={allProjects}
              onChanged={reload}
              isDark={isDark}
              isSettingsView={showSettingsTab !== null}
              activeSettingsTab={showSettingsTab === 'menu' ? 'account' : showSettingsTab}
              onOpen={() => setLeftSidebarOpen(true)}
              onOpenProfile={() => setShowSettingsTab('account')}
              onNewProject={() => { setLeftSidebarOpen(true); setShowSettingsTab(null); }}
              onCloseSettings={() => setShowSettingsTab(null)}
              onOpenSettings={(tab) => setShowSettingsTab(tab)}
              onOpenHelp={() => setShowHelp(true)}
              onOpenFeedback={() => setShowFeedback(true)}
              onOpenSupport={() => setShowContact(true)}
              toggleTheme={toggleTheme}
            />
          )}

          {/* Center Pane (The "Chat" / Workspace) */}
          <main className="flex-1 flex flex-col min-w-0 bg-slate-50 dark:bg-slate-950 relative h-full">
            
            {/* Mobile Header Buttons (Floating) */}

            

            {showSettingsTab ? (
              <SettingsView 
                 activeTab={showSettingsTab}
                 onTabChange={setShowSettingsTab}
                 onClose={() => setShowSettingsTab(null)}
                 onOpenHelp={() => setShowHelp(true)}
                 onOpenFeedback={() => setShowFeedback(true)}
                 onOpenSupport={() => setShowContact(true)}
                 isDark={isDark}
                 toggleTheme={toggleTheme}
                 isMobile={isMobile}
              />
            ) : (
              <>
                {/* Warning Banner */}

            {!dismissedWarning && typeof window !== 'undefined' && !('__TAURI_INTERNALS__' in window) && (
              <div className="bg-amber-100 dark:bg-amber-900/30 border-b border-amber-300 dark:border-amber-500/20 text-amber-700 dark:text-amber-200/80 text-[11px] sm:text-xs py-2 px-4 flex items-center justify-center relative shrink-0">
                <span className="font-medium text-center pr-6">Running in web mode. Data will be lost if cookies are cleared. Download the App for secure storage.</span>
                <button 
                  onClick={() => setDismissedWarning(true)}
                  className="absolute right-4 p-1 hover:bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400/80 hover:text-amber-700 dark:text-amber-300 rounded-md transition-colors"
                >
                  <X size={14} />
                </button>
              </div>
            )}



            {/* Navigation Tabs (Top of Center Pane) */}
            <div 
              className="shrink-0 bg-gradient-to-b from-slate-200/90 via-slate-100/75 to-slate-50/60 dark:from-slate-950/95 dark:via-slate-950/80 dark:to-slate-950/60 backdrop-blur-md pb-3 px-4 flex justify-center z-10 relative shadow-sm"
              style={{ paddingTop: 'calc(var(--safe-area-top, 0px) + 0.75rem)' }}
            >
              
              {!showSettingsTab && (
                <div className="md:hidden absolute left-4 bottom-3">
                   <button onClick={() => setMobileMenuOpen(true)} className="p-2 rounded-full bg-white dark:bg-slate-800 shadow-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 border border-slate-200 dark:border-slate-700 transition-colors">
                      <Menu size={18} />
                   </button>
                </div>
              )}

              {!showSettingsTab && !rightSidebarOpen && (
                <div className="absolute right-4 bottom-3 hidden lg:flex animate-in fade-in duration-200">
                  <Tooltip content="Open Sidebar" position="left" delay={200}>
                    <button onClick={() => setRightSidebarOpen(true)} className="p-2 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors rounded-lg bg-slate-200/50 dark:bg-slate-800/50 hover:bg-slate-200 dark:hover:bg-slate-800">
                      <PanelRightOpen size={20} />
                    </button>
                  </Tooltip>
                </div>
              )}
              
              {!showSettingsTab && (
                <div className="absolute right-4 bottom-3 md:hidden">
                   <button onClick={() => setMobileCalendarOpen(true)} className="p-2 rounded-full bg-white dark:bg-slate-800 shadow-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 border border-slate-200 dark:border-slate-700 transition-colors">
                      <Calendar size={18} />
                   </button>
                </div>
              )}
              <div className="flex bg-slate-200 dark:bg-slate-800/80 rounded-full p-1 shadow-inner border border-slate-300 dark:border-slate-700">
                {(['today', 'timeline', ...(isMobile ? [] : ['both'])] as Tab[]).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTab(t)}
                    className={`px-5 py-1.5 text-sm font-semibold capitalize transition-all rounded-full ${
                      tab === t
                        ? 'bg-white dark:bg-slate-950 text-indigo-600 dark:text-indigo-400 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    {t === 'today' ? (viewDate ? 'Day Summary' : "Today's Work") : t}
                  </button>
                ))}
              </div>
            </div>
            
            {/* Historical Date Banner */}
            {viewDate && (
               <div className="shrink-0 bg-indigo-50 dark:bg-indigo-900/20 border-y border-indigo-200 dark:border-indigo-500/30 px-4 py-2.5 flex items-center justify-between shadow-inner z-0 relative">
                 <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-2 flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="text-indigo-600 dark:text-indigo-400" size={16} />
                      <span className="text-[13px] font-bold text-indigo-800 dark:text-indigo-300">Viewing {headerDateString}</span>
                    </div>
                    <span className="text-xs text-indigo-600 dark:text-indigo-400 hidden sm:inline mx-1 opacity-60">•</span>
                    <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400/90 truncate max-w-[200px] sm:max-w-none">
                      You can log missed work manually
                    </span>
                 </div>
                 <button 
                   onClick={() => setViewDate(null)}
                   className="shrink-0 ml-3 text-[11px] font-bold uppercase tracking-wider bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded-full shadow-sm transition-colors"
                 >
                   Back to Today
                 </button>
               </div>
            )}
            
            {/* Scrollable Feed */}
            <div className={`flex-1 flex flex-col ${tab === 'both' ? 'lg:overflow-hidden overflow-y-auto' : 'overflow-y-auto'} custom-scrollbar`}>
              {tab === 'both' ? (
                <div className="flex-1 flex flex-col lg:flex-row max-w-7xl mx-auto w-full lg:overflow-hidden">
                  <div className="flex-1 min-w-0 lg:overflow-y-auto custom-scrollbar p-4 sm:p-6 lg:[direction:rtl]">
                    <div className="lg:[direction:ltr]">
                      <WorkSummary 
                        projects={projects}  
                        sessions={sessions} 
                        onRefresh={reload} 
                        onSelectSession={(s) => setSelectedSession(s)}
                      />
                      {/* Explicit physical spacer so content never hides behind the input box */}
                      <div className="h-[250px] shrink-0 w-full" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0 lg:overflow-y-auto custom-scrollbar p-4 sm:p-6 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800">
                    <Timeline 
                      sessions={sessions} 
                      projects={allProjects} 
                      onSelectSession={(s) => setSelectedSession(s)}
                      onAddManualSession={() => setShowManualEntry(true)}
                    />
                    {/* Explicit physical spacer so content never hides behind the input box */}
                    <div className="h-[250px] shrink-0 w-full" />
                  </div>
                </div>
              ) : (
                <div className="p-4 sm:p-6 w-full shrink-0">
                  <div className="max-w-3xl mx-auto w-full flex flex-col">
                    {tab === 'today' && (
                      <WorkSummary 
                        projects={projects}  
                        sessions={sessions} 
                        onRefresh={reload} 
                        onSelectSession={(s) => setSelectedSession(s)}
                      />
                    )}
                    {tab === 'timeline' && (
                      <Timeline 
                        sessions={sessions} 
                        projects={allProjects} 
                        onSelectSession={(s) => setSelectedSession(s)}
                        onAddManualSession={() => setShowManualEntry(true)}
                      />
                    )}
                    {/* Explicit physical spacer so content never hides behind the input box */}
                    <div className="h-[250px] shrink-0 w-full" />
                  </div>
                </div>
              )}
            </div>

            {/* Floating Bottom Input (The ChatGPT Box) */}
            {!viewDate && (
              <div 
                className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-slate-50 via-slate-50 to-transparent dark:from-slate-950 dark:via-slate-950 pt-10 px-4 pointer-events-none"
                style={{ paddingBottom: 'calc(var(--safe-area-bottom, 0px) + 1.5rem)' }}
              >
                <div className="max-w-3xl mx-auto pointer-events-auto">
                  {activeSession ? (
                    <ActiveSession session={activeSession} onStop={stopSession} />
                  ) : (
                    <div>
                      <div className="flex items-center gap-2 mb-3 ml-2 overflow-x-auto custom-scrollbar pb-1">
                        <button onClick={() => startSession("💬 Meeting")} className="whitespace-nowrap px-3 py-1.5 text-xs font-medium bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-full transition-colors text-slate-600 dark:text-slate-300 shadow-sm">
                          💬 Meeting
                        </button>
                        <button onClick={() => startSession("📝 Planning")} className="whitespace-nowrap px-3 py-1.5 text-xs font-medium bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-full transition-colors text-slate-600 dark:text-slate-300 shadow-sm">
                          📝 Planning
                        </button>
                        <button onClick={() => startSession("✉️ Emails")} className="whitespace-nowrap px-3 py-1.5 text-xs font-medium bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-full transition-colors text-slate-600 dark:text-slate-300 shadow-sm">
                          ✉️ Emails
                        </button>
                      </div>
                      <SessionInput onStart={startSession} />
                    </div>
                  )}
                </div>
              </div>
            )}
            </>
            )}
          </main>

          {/* Right Sidebar (Context/Calendar) */}
          {!showSettingsTab && rightSidebarOpen && (
          <aside className="hidden lg:flex flex-col w-[300px] shrink-0 border-l border-slate-200 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-900/20 h-full overflow-y-auto custom-scrollbar animate-in slide-in-from-right duration-200">
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
              <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Calendar & Stats</span>
              <Tooltip content="Close Sidebar" position="left" delay={200}>
              <button 
                onClick={() => setRightSidebarOpen(false)} 
                className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-md hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
              >
                <PanelRightClose size={18} />
              </button>
            </Tooltip>
            </div>
            <div className="p-4 flex flex-col gap-6">
              <CalendarSidebar selectedDate={viewDate} onSelectDate={setViewDate} />
              <Statistics projects={projects} sessions={sessions} activeSession={activeSession} date={viewDate} />
            </div>


          </aside>
          )}
          
          <RecentSessionToast sessions={sessions} activeProjects={activeProjects} allProjects={allProjects} onChanged={reload} />
          
          <SessionDetailsPanel 
            session={selectedSession} 
            projects={activeProjects} 
            onClose={() => setSelectedSession(null)} 
            onChanged={() => reload()} 
          />

          {showManualEntry && (
            <ManualSessionModal
              date={viewDate || new Date()}
              sessions={sessions}
              onClose={() => setShowManualEntry(false)}
              onSave={createManualSession}
            />
          )}

          
          {showHelp && <HowItWorksModal onClose={() => setShowHelp(false)} />}
          {showFeedback && <FeedbackModal onClose={() => setShowFeedback(false)} />}
          {showContact && <ContactModal onClose={() => setShowContact(false)} />}

          {/* Mobile Left Sidebar Drawer */}
          {mobileMenuOpen && (
            <div className="fixed inset-0 z-50 md:hidden flex">
              <div 
                className="fixed inset-0 bg-slate-900/25 dark:bg-black/50 backdrop-blur-[2px] transition-opacity" 
                onClick={() => setMobileMenuOpen(false)} 
              />
              <div 
                className="relative w-[280px] max-w-[85vw] h-full bg-slate-100 dark:bg-slate-900 shadow-2xl animate-in slide-in-from-left duration-200 flex flex-col"
                style={{ paddingTop: 'var(--safe-area-top, 0px)', paddingBottom: 'var(--safe-area-bottom, 0px)' }}
              >
                <ProjectSidebar 
                   projects={allProjects}
                   onChanged={reload}
                   activeSettingsTab={showSettingsTab === 'menu' ? 'account' : showSettingsTab}
                   onOpenSettings={(tab) => { setShowSettingsTab(tab === 'account' ? 'menu' : tab); setMobileMenuOpen(false); }}
                   onCloseSettings={() => setShowSettingsTab(null)}
                   onOpenHelp={() => { setMobileMenuOpen(false); setShowHelp(true); }}
                   onOpenFeedback={() => { setMobileMenuOpen(false); setShowFeedback(true); }}
                   onOpenSupport={() => { setMobileMenuOpen(false); setShowContact(true); }}
                   isDark={isDark}
                   toggleTheme={toggleTheme}
                />
              </div>
            </div>
          )}

          {/* Mobile Right Sidebar Drawer */}
          {mobileCalendarOpen && (
            <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
              <div 
                className="fixed inset-0 bg-slate-900/25 dark:bg-black/50 backdrop-blur-[2px] transition-opacity" 
                onClick={() => setMobileCalendarOpen(false)} 
              />
              <div 
                className="relative w-[320px] max-w-[85vw] h-full bg-slate-50 dark:bg-slate-900 shadow-2xl animate-in slide-in-from-right duration-200 flex flex-col"
                style={{ paddingTop: 'var(--safe-area-top, 0px)', paddingBottom: 'var(--safe-area-bottom, 0px)' }}
              >
                <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
                  <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Calendar & Stats</span>
                  <button onClick={() => setMobileCalendarOpen(false)} className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-md hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors">
                    <X size={18} />
                  </button>
                </div>
                <div className="p-4 flex flex-col gap-6 overflow-y-auto custom-scrollbar">
                  <CalendarSidebar selectedDate={viewDate} onSelectDate={setViewDate} />
                  <Statistics projects={projects} sessions={sessions} activeSession={activeSession} date={viewDate} />
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </ExtensionProvider>
  );
}
