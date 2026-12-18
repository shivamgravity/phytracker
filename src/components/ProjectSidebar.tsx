import { Plus, ListTodo, Laptop, ArrowLeft, User, BarChart3, Settings as SettingsIcon, Activity, HelpCircle, MessageSquare, Mail, Sun, Moon, PanelLeftClose , Star, ChevronDown, ChevronRight, Archive, Database } from 'lucide-react';
import { Project } from '../data/types';
import { ExtensionPoint } from '../extensions/ExtensionContext';
import { Avatar } from './Avatar';
import { Tooltip } from './Tooltip';
import { useUserProfile } from '../hooks/useUserProfile';
import { useState } from 'react';
import { ProjectSettingsModal } from './ProjectSettingsModal';
import { NewProjectModal } from './NewProjectModal';
import { isTauriRuntime } from '../utils/platform';
import { startWindowDrag } from './Titlebar';

interface Props {
  projects: Project[];
  activeSettingsTab: string | null;
  onOpenSettings: (tab: 'account' | 'analytics' | 'preferences' | 'subscription' | 'diagnostics') => void;
  onCloseSettings: () => void;
  onOpenHelp: () => void;
  onOpenFeedback: () => void;
  onOpenSupport: () => void;
  isDark: boolean;
  toggleTheme: () => void;
  onCollapse?: () => void;
  onChanged?: () => void;
}

export function ProjectSidebar({ projects, activeSettingsTab, onOpenSettings, onCloseSettings, onOpenHelp, onOpenFeedback, onOpenSupport, isDark, toggleTheme, onCollapse, onChanged }: Props) {
  const isTauri = isTauriRuntime();
  const { profile } = useUserProfile();
  
  const [showNewProject, setShowNewProject] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [showArchived, setShowArchived] = useState(false);
  const [showActive, setShowActive] = useState(true);

  const activeProjects = projects.filter(p => !p.isArchived);
  const archivedProjects = projects.filter(p => p.isArchived);

  const handleDownload = () => {
    const ua = navigator.userAgent.toLowerCase();
    const isAndroid = /android/.test(ua);
    const isMac = /macintosh|mac os x/.test(ua);
    const isLinux = /linux/.test(ua) && !isAndroid;

    let filename = 'phytracker-latest-windows.exe';
    
    if (isAndroid) {
      filename = 'phytracker-latest-android.apk';
    } else if (isMac) {
      filename = 'phytracker-latest-mac-m1.dmg'; 
    } else if (isLinux) {
      filename = 'phytracker-latest-linux.AppImage';
    }

    window.open(`https://pub-9eb3ed7672c149cea46216b1576086ed.r2.dev/${filename}`, '_blank');
  };

  if (activeSettingsTab !== null) {
    return (
      <div className="flex flex-col w-full md:w-[260px] shrink-0 h-full bg-slate-100 dark:bg-slate-900/50 text-slate-700 dark:text-slate-300 border-r border-slate-200 dark:border-slate-800">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 shrink-0 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <img src="/favicon.svg" alt="PhyTracker" className="w-8 h-8 rounded-lg" />
            <div data-tauri-drag-region onPointerDown={startWindowDrag} className="flex-1 cursor-default">
              <h1 className="text-base font-bold text-slate-900 dark:text-white tracking-tight leading-none">Settings</h1>
            </div>
            {onCollapse && (
            <Tooltip content="Close Sidebar" position="bottom" delay={200}>
              <button onClick={onCollapse} className="hidden md:flex p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 rounded-md hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors">
                <PanelLeftClose size={18} />
              </button>
            </Tooltip>
            )}
          </div>
          <button 
            onClick={onCloseSettings}
            className="flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors w-fit"
          >
            <ArrowLeft size={16} />
            Return to App
          </button>
        </div>
        <div className="flex-1 overflow-y-auto custom-scrollbar p-3 flex flex-col gap-1">
          <div className="px-2 py-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider mt-2 mb-1">
            Settings
          </div>
          <button onClick={() => onOpenSettings('account')} className={`w-full flex items-center gap-3 px-3 py-2 text-sm rounded-md transition-colors text-left ${activeSettingsTab === 'account' ? 'bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'}`}>
            <User size={16} className="text-slate-400 dark:text-slate-500" /> Profile
          </button>
          <button onClick={() => onOpenSettings('analytics')} className={`w-full flex items-center gap-3 px-3 py-2 text-sm rounded-md transition-colors text-left ${activeSettingsTab === 'analytics' ? 'bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'}`}>
            <BarChart3 size={16} className="text-slate-400 dark:text-slate-500" /> Analytics
          </button>
          <button onClick={() => onOpenSettings('preferences')} className={`w-full flex items-center gap-3 px-3 py-2 text-sm rounded-md transition-colors text-left ${activeSettingsTab === 'preferences' ? 'bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'}`}>
            <SettingsIcon size={16} className="text-slate-400 dark:text-slate-500" /> Preferences
          </button>
          <button onClick={() => onOpenSettings('subscription')} className={`w-full flex items-center gap-3 px-3 py-2 text-sm rounded-md transition-colors text-left ${activeSettingsTab === 'subscription' ? 'bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'}`}>
            <Star size={16} className="text-slate-400 dark:text-slate-500" /> Subscription
          </button>
          <button onClick={() => onOpenSettings('diagnostics')} className={`w-full flex items-center gap-3 px-3 py-2 text-sm rounded-md transition-colors text-left ${activeSettingsTab === 'diagnostics' ? 'bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'}`}>
            <Activity size={16} className="text-slate-400 dark:text-slate-500" /> Diagnostics
          </button>
          <button onClick={toggleTheme} className="w-full flex items-center justify-between px-3 py-2 text-sm rounded-md transition-colors text-left text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800">
            <div className="flex items-center gap-3">
              {isDark ? <Sun size={16} className="text-slate-400 dark:text-slate-500" /> : <Moon size={16} className="text-slate-400 dark:text-slate-500" />} Theme
            </div>
            <span className="text-xs text-slate-500">{isDark ? 'Dark' : 'Light'}</span>
          </button>

          <div className="px-2 py-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider mt-4 mb-1 border-t border-slate-200 dark:border-slate-800 pt-4">
            Support
          </div>
          <button onClick={onOpenHelp} className="w-full flex items-center gap-3 px-3 py-2 text-sm rounded-md transition-colors text-left text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800">
            <HelpCircle size={16} className="text-slate-400 dark:text-slate-500" /> How it works
          </button>
          <button onClick={onOpenFeedback} className="w-full flex items-center gap-3 px-3 py-2 text-sm rounded-md transition-colors text-left text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800">
            <MessageSquare size={16} className="text-slate-400 dark:text-slate-500" /> Leave a Review
          </button>
          <button onClick={onOpenSupport} className="w-full flex items-center gap-3 px-3 py-2 text-sm rounded-md transition-colors text-left text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800">
            <Mail size={16} className="text-slate-400 dark:text-slate-500" /> Contact Support
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full md:w-[260px] shrink-0 h-full bg-slate-100 dark:bg-slate-900/50 text-slate-700 dark:text-slate-300 border-r border-slate-200 dark:border-slate-800">
      
      {/* Brand Header */}
      <div className="p-4 flex items-center gap-3 shrink-0">
        <img src="/favicon.svg" alt="PhyTracker" className="w-8 h-8 rounded-lg" />
        <div data-tauri-drag-region onPointerDown={startWindowDrag} className="flex-1 cursor-default">
          <h1 className="text-base font-bold text-slate-900 dark:text-white tracking-tight leading-none">PhyTracker</h1>
          <p className="text-[9px] text-indigo-600 dark:text-indigo-400 mt-1 font-semibold uppercase tracking-[0.15em]">Private & Local</p>
        </div>
        {onCollapse && (
          <Tooltip content="Close Sidebar" position="bottom" delay={200}>
            <button onClick={onCollapse} className="hidden md:flex p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 rounded-md hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors">
              <PanelLeftClose size={18} />
            </button>
          </Tooltip>
        )}
      </div>

      {/* New Project / Task Button */}
      <div className="px-3 pb-4 shrink-0">
        <button 
          onClick={() => setShowNewProject(true)}
          className="w-full flex items-center gap-2 px-3 py-2.5 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-white text-sm font-medium rounded-lg transition-colors border border-slate-200 dark:border-slate-700 shadow-sm"
        >
          <Plus size={16} />
          New Project
        </button>
      </div>

      {/* Project List */}
      <div className="flex-1 overflow-y-auto custom-scrollbar px-3 pb-6 flex flex-col gap-1">
        
        {/* Active Projects Section */}
        <div>
          <button 
            onClick={() => setShowActive(!showActive)}
            className="w-full flex items-center justify-between px-2 py-1.5 text-xs font-semibold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 uppercase tracking-wider transition-colors"
          >
            <span>Active Projects</span>
            {showActive ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </button>

          {showActive && (
            <div className="mt-1 flex flex-col gap-1">
              {activeProjects.length === 0 ? (
                <div className="px-3 py-2 text-[11px] text-slate-400">No active projects yet.</div>
              ) : (
                activeProjects.map(p => (
                  <button 
                    key={p.id}
                    onClick={() => setSelectedProject(p)}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white rounded-md transition-colors text-left group"
                  >
                    <ListTodo size={14} className="text-slate-400 dark:text-slate-500 group-hover:text-indigo-500 dark:group-hover:text-slate-400" />
                    <span className="truncate flex-1">{p.name}</span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* Archived Projects Section */}
        <div className="mt-4">
          <button 
            onClick={() => setShowArchived(!showArchived)}
            className="w-full flex items-center justify-between px-2 py-1.5 text-xs font-semibold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 uppercase tracking-wider transition-colors"
          >
            <span>Archived Projects</span>
            {showArchived ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </button>
          
          {showArchived && (
            <div className="mt-1 flex flex-col gap-1">
              {archivedProjects.length === 0 ? (
                <div className="px-3 py-2 text-[11px] text-slate-400">No archived projects.</div>
              ) : (
                archivedProjects.map(p => (
                  <button 
                    key={p.id}
                    onClick={() => setSelectedProject(p)}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 text-sm text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 rounded-md transition-colors text-left group"
                  >
                    <Archive size={14} className="text-slate-400/70 group-hover:text-slate-500" />
                    <span className="truncate flex-1">{p.name}</span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="p-3 shrink-0 flex flex-col gap-1 mt-auto border-t border-slate-200 dark:border-slate-800">
        
        {/* Storage & Sync Status */}
        <div className="px-3 py-2 mb-1 flex flex-col gap-2 rounded-lg bg-slate-50 dark:bg-slate-900/30 border border-slate-200 dark:border-slate-800/50">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 text-slate-500 font-medium">
              <Database size={13} />
              <span>Local Storage</span>
            </div>
            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 px-1.5 py-0.5 rounded border border-emerald-200 dark:border-emerald-800/50">
              Healthy
            </span>
          </div>
          <button onClick={() => onOpenSettings('subscription')} className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 text-left transition-colors flex items-center gap-1">
            <Star size={12} />
            Upgrade to Cloud Sync
          </button>
        </div>

        {!isTauri && (
          <button 
            onClick={handleDownload}
            className="w-full flex items-center gap-3 px-3 py-2 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white rounded-md transition-colors text-left"
          >
            <Laptop size={16} className="text-slate-400 dark:text-slate-500" />
            Download App
          </button>
        )}
        <ExtensionPoint name="SidebarBottom" />
        <div className="w-full mt-1 flex items-center gap-1">
          <button 
            onClick={() => onOpenSettings('account')}
            className="flex-1 flex items-center gap-3 px-3 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-md transition-colors text-left focus:outline-none overflow-hidden"
          >
            <Avatar icon={profile.avatarIcon} color={profile.avatarColor} size="sm" />
            <span className="flex-1 truncate text-sm font-medium">{profile.name}</span>
          </button>
          
          <Tooltip content={isDark ? 'Light Mode' : 'Dark Mode'} position="top">
            <button 
              onClick={toggleTheme}
              className="p-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-md transition-colors shrink-0"
              aria-label="Toggle theme"
            >
              {isDark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </Tooltip>
        </div>
      </div>

      {showNewProject && (
        <NewProjectModal 
          onClose={() => setShowNewProject(false)} 
          onSaved={() => {
            setShowNewProject(false);
            if (onChanged) onChanged();
          }} 
        />
      )}

      {selectedProject && (
        <ProjectSettingsModal 
          project={selectedProject} 
          onClose={() => setSelectedProject(null)} 
          onSaved={() => {
            setSelectedProject(null);
            if (onChanged) onChanged();
          }} 
        />
      )}
    </div>
  );
}
