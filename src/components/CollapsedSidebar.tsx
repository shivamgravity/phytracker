import { useState, useRef } from 'react';
import { PanelLeftOpen, Plus, ArrowLeft, User, BarChart3, Settings as SettingsIcon, Activity, HelpCircle, MessageSquare, Mail, Sun, Moon, Star, ListTodo, Archive } from 'lucide-react';
import { Avatar } from './Avatar';
import { Tooltip } from './Tooltip';
import { useUserProfile } from '../hooks/useUserProfile';
import { Project } from '../data/types';
import { ProjectSettingsModal } from './ProjectSettingsModal';

interface Props {
  projects?: Project[];
  onChanged?: () => void;
  isDark: boolean;
  isSettingsView?: boolean;
  activeSettingsTab?: string | null;
  onOpen: () => void;
  onOpenProfile: () => void;
  onNewProject?: () => void;
  onCloseSettings?: () => void;
  onOpenSettings?: (tab: 'account' | 'analytics' | 'preferences' | 'subscription' | 'diagnostics') => void;
  onOpenHelp?: () => void;
  onOpenFeedback?: () => void;
  onOpenSupport?: () => void;
  toggleTheme?: () => void;
}

const IconButton = ({ icon: Icon, active, onClick, title }: any) => (
  <Tooltip content={title} position="right" delay={100}>
    <div 
      onClick={onClick}
      className={`cursor-pointer flex items-center justify-center w-10 h-10 rounded-lg transition-colors shrink-0 ${
        active 
          ? 'bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' 
          : 'text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800'
      }`}
    >
      <Icon size={18} />
    </div>
  </Tooltip>
);

function ProjectPopover({ 
  icon: Icon, 
  title, 
  projects, 
  onSelectProject 
}: { 
  icon: any, 
  title: string, 
  projects: Project[], 
  onSelectProject?: (project: Project) => void,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>();

  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setIsOpen(true);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => setIsOpen(false), 200);
  };

  return (
    <div className="relative w-full flex justify-center" onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
      <Tooltip content={title} position="right" delay={100}>
        <div className="cursor-pointer flex items-center justify-center w-10 h-10 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors">
          <Icon size={18} />
        </div>
      </Tooltip>

      {isOpen && (
        <div className="absolute left-full top-0 ml-3 z-[9999] w-64 bg-surface-panel border border-border-panel rounded-xl shadow-xl py-2 px-1 animate-in fade-in zoom-in-95 duration-150">
          <div className="px-3 py-1.5 text-xs font-semibold text-content-muted uppercase tracking-wider mb-1 border-b border-border-panel pb-2">
            {title} ({projects.length})
          </div>
          <div className="max-h-[300px] overflow-y-auto custom-scrollbar">
            {projects.length === 0 ? (
              <div className="px-4 py-3 text-sm text-content-muted text-center">No projects</div>
            ) : (
              projects.slice(0, 10).map(p => (
                <button
                  key={p.id}
                  onClick={() => {
                    onSelectProject?.(p);
                    setIsOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 text-sm rounded-lg transition-colors truncate text-content-main hover:bg-slate-100 dark:hover:bg-slate-800/60"
                >
                  {p.name}
                </button>
              ))
            )}
            {projects.length > 10 && (
              <div className="px-3 py-2 text-xs text-content-muted text-center border-t border-border-panel mt-1 bg-surface-app rounded-b-lg">
                + {projects.length - 10} more. Expand sidebar.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function CollapsedSidebar({ 
  projects = [], onChanged,
  isDark, isSettingsView, activeSettingsTab, 
  onOpen, onOpenProfile, onNewProject, onCloseSettings,
  onOpenSettings, onOpenHelp, onOpenFeedback, onOpenSupport, toggleTheme 
}: Props) {
  const { profile } = useUserProfile();
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const activeProjects = projects.filter(p => !p.isArchived);
  const archivedProjects = projects.filter(p => p.isArchived);

  return (
    <>
    <div className="hidden md:flex flex-col w-[60px] shrink-0 h-full bg-slate-100 dark:bg-slate-900/50 border-r border-slate-200 dark:border-slate-800 items-center py-4 justify-between transition-all animate-in slide-in-from-left duration-200">
      <div className="flex flex-col items-center gap-4 w-full shrink-0">
        <Tooltip content="Expand Sidebar" position="right" delay={100}>
        <div 
           className="relative group cursor-pointer w-10 h-10 flex items-center justify-center rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
           onClick={onOpen}
        >
           <img src="/favicon.svg" alt="Logo" className="w-8 h-8 rounded-lg group-hover:opacity-0 transition-opacity absolute" />
           <PanelLeftOpen size={20} className="text-slate-600 dark:text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity absolute" />
        </div>
        </Tooltip>

        {isSettingsView ? (
          <Tooltip content="Return to App" position="right" delay={100}>
          <div 
            className="cursor-pointer flex items-center justify-center w-10 h-10 rounded-lg bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-300 dark:hover:bg-slate-700 shadow-sm transition-colors"
            onClick={onCloseSettings}
          >
            <ArrowLeft size={18} />
          </div>
          </Tooltip>
        ) : (
          <Tooltip content="New Project" position="right" delay={100}>
          <div 
            className="cursor-pointer flex items-center justify-center w-10 h-10 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-700 shadow-sm transition-colors"
            onClick={onNewProject || onOpen}
          >
            <Plus size={18} />
          </div>
          </Tooltip>
        )}
        
        {!isSettingsView && (
          <div className="flex flex-col gap-2 w-full mt-2 border-t border-slate-200 dark:border-slate-800 pt-4">
            <ProjectPopover icon={ListTodo} title="Active Projects" projects={activeProjects} onSelectProject={setSelectedProject} />
            <ProjectPopover icon={Archive} title="Archived Projects" projects={archivedProjects} onSelectProject={setSelectedProject} />
          </div>
        )}
      </div>

      {isSettingsView && (
        <div className="flex flex-col gap-1 w-full flex-1 overflow-y-auto custom-scrollbar items-center my-4 py-2">
          <div className="h-px bg-slate-200 dark:bg-slate-800 w-6 mb-2 shrink-0" />
          <IconButton active={activeSettingsTab === 'account'} onClick={() => onOpenSettings?.('account')} icon={User} title="Profile" />
          <IconButton active={activeSettingsTab === 'analytics'} onClick={() => onOpenSettings?.('analytics')} icon={BarChart3} title="Analytics" />
          <IconButton active={activeSettingsTab === 'preferences'} onClick={() => onOpenSettings?.('preferences')} icon={SettingsIcon} title="Preferences" />
          <IconButton active={activeSettingsTab === 'subscription'} onClick={() => onOpenSettings?.('subscription')} icon={Star} title="Subscription" />
          <IconButton active={activeSettingsTab === 'diagnostics'} onClick={() => onOpenSettings?.('diagnostics')} icon={Activity} title="Diagnostics" />
          
          <div className="h-px bg-slate-200 dark:bg-slate-800 w-6 my-2 shrink-0" />
          <IconButton active={false} onClick={toggleTheme} icon={isDark ? Sun : Moon} title="Theme" />
          
          <div className="h-px bg-slate-200 dark:bg-slate-800 w-6 my-2 shrink-0" />
          <IconButton active={false} onClick={onOpenHelp} icon={HelpCircle} title="How it works" />
          <IconButton active={false} onClick={onOpenFeedback} icon={MessageSquare} title="Leave a Review" />
          <IconButton active={false} onClick={onOpenSupport} icon={Mail} title="Contact Support" />
        </div>
      )}

      <Tooltip content="Open Profile" position="right" delay={100}>
      <div 
        className="cursor-pointer flex items-center justify-center w-10 h-10 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors shrink-0"
        onClick={onOpenProfile}
      >
         <Avatar icon={profile.avatarIcon} color={profile.avatarColor} size="sm" />
      </div>
      </Tooltip>
    </div>

    {selectedProject && (
      <ProjectSettingsModal 
        project={selectedProject} 
        onClose={() => setSelectedProject(null)} 
        onSaved={() => onChanged?.()}
      />
    )}
    </>
  );
}
