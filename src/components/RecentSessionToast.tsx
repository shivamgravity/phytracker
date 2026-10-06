import { useState, useEffect } from 'react';
import { Project, WorkSession } from '../data/types';
import { SessionRepo } from '../data/sessionRepository';
import { ProjectRepo } from '../data/projectRepository';
import { FeedbackRepo } from '../data/feedbackRepository';
import { Check, X, Plus, Sparkles, AlertCircle, Edit2, ArchiveRestore } from 'lucide-react';
import { deriveClusterName } from '../utils/nameDeriver';
import { useDialog } from './DialogProvider';

interface Props {
  sessions: WorkSession[];
  activeProjects: Project[];
  allProjects: Project[];
  onChanged: () => void;
}

export function RecentSessionToast({ sessions, activeProjects, allProjects, onChanged }: Props) {
  const [isChanging, setIsChanging] = useState(false);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const { confirm } = useDialog();
  
  // Find sessions that were recently updated (e.g. just classified) and need toast
  const recentSession = sessions
    .filter(s => s.endTime != null && ['assigned', 'needs_review', 'unclassified', 'matches_archived'].includes(s.classificationStatus) && !dismissed.has(s.id))
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .find(s => {
      if (s.classificationStatus === 'assigned') {
        return Date.now() - s.updatedAt < 20000;
      }
      return true;
    });

  // Reset local states when a new session comes in
  useEffect(() => {
    if (recentSession) {
      setIsChanging(false);
      setIsCreatingNew(false);
      setNewProjectName('');
    }
  }, [recentSession?.id]);

  // Auto-dismiss after 20 seconds
  useEffect(() => {
    if (recentSession && !isCreatingNew) {
      // Only auto-dismiss informational 'assigned' toasts
      if (recentSession.classificationStatus !== 'assigned') return;
      
      const timer = setTimeout(() => {
        setDismissed(prev => new Set(prev).add(recentSession.id));
      }, 20000);
      return () => clearTimeout(timer);
    }
  }, [recentSession, isCreatingNew]);

  if (!recentSession) return null;

  const project = recentSession.projectId ? allProjects.find(p => p.id === recentSession.projectId) : null;
  if (!project && recentSession.classificationStatus !== 'unclassified') return null;

  const handleAssign = async (projectId: string) => {
    try {
      if (recentSession.projectId !== projectId) {
        await FeedbackRepo.create({
          id: crypto.randomUUID(),
          sessionId: recentSession.id,
          previousProjectId: recentSession.projectId,
          correctedProjectId: projectId,
          createdAt: Date.now()
        });
      }

      await SessionRepo.update({
        ...recentSession,
        projectId,
        classificationStatus: 'assigned',
        classificationConfidence: 1.0,
      });
      setDismissed(prev => new Set(prev).add(recentSession.id));
      onChanged();
    } catch (e) {
      console.error(e);
    }
  };

  const handleUnarchive = async () => {
    if (!project) return;
    try {
      await ProjectRepo.update({
        ...project,
        isArchived: false,
        updatedAt: Date.now()
      });
      await handleAssign(project.id);
    } catch(e) {
      console.error(e);
    }
  };

  const handleCreateNew = async () => {
    if (!newProjectName.trim()) {
      setIsCreatingNew(false);
      return;
    }
    
    const trimmedName = newProjectName.trim();
    
    // Check if project already exists (case-insensitive) across ALL projects (even archived)
    const existingProject = allProjects.find(
      p => p.name.toLowerCase() === trimmedName.toLowerCase()
    );

    if (existingProject) {
      const confirmed = await confirm({
        title: 'Project Exists',
        message: `A project named "${existingProject.name}" already exists. Would you like to add this task to it instead?`,
        confirmText: 'Add to existing'
      });
      if (confirmed) {
        if (existingProject.isArchived) {
            await ProjectRepo.update({ ...existingProject, isArchived: false, updatedAt: Date.now() });
        }
        await handleAssign(existingProject.id);
      }
      setIsCreatingNew(false);
      setNewProjectName('');
      return;
    }

    try {
      const now = Date.now();
      const newProject: Project = {
        id: crypto.randomUUID(),
        name: trimmedName,
        createdAt: now,
        updatedAt: now,
        isUserNamed: true
      };
      await ProjectRepo.create(newProject);
      
      await handleAssign(newProject.id);
      
      setIsCreatingNew(false);
      setNewProjectName('');
    } catch (e) {
      console.error(e);
    }
  };

  const isNovel = recentSession.classificationStatus === 'unclassified';
  const isAmbiguous = recentSession.classificationStatus === 'needs_review';
  const isArchivedMatch = recentSession.classificationStatus === 'matches_archived';
  const isAssigned = recentSession.classificationStatus === 'assigned';

  const needsInput = isNovel || isAmbiguous || isChanging || isArchivedMatch;

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 bg-surface-panel border border-border-panel shadow-xl rounded-xl p-4 max-w-sm w-auto sm:w-full z-50 animate-in slide-in-from-bottom-5 fade-in duration-300">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 w-full">
          <div className="flex items-center gap-2 mb-1">
            <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
              isNovel ? 'bg-blue-500/20 text-blue-400' :
              isArchivedMatch ? 'bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-400' :
              isAmbiguous ? 'bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400' : 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400'}`}>
              {isNovel ? <Sparkles size={14} /> : isArchivedMatch ? <ArchiveRestore size={14} /> : isAmbiguous ? <AlertCircle size={14} /> : <Check size={14} strokeWidth={3} />}
            </div>
            <p className="text-sm font-semibold text-content-main">
              {isNovel ? 'Novel task detected' :
               isArchivedMatch ? <>Matches archived <span className="text-purple-700 dark:text-purple-400">{project?.name}</span></> :
               isAmbiguous ? 'Ambiguous task detected' :
               <>Assigned to <span className="text-emerald-700 dark:text-emerald-400">{project?.name}</span></>}
            </p>
          </div>
          <p className="text-xs text-content-muted line-clamp-2 pl-8 mb-3">"{recentSession.description}"</p>
          
          {isAssigned && !isChanging && (
            <div className="pl-8 mb-2">
              <button 
                onClick={() => setIsChanging(true)}
                className="text-xs text-indigo-700 dark:text-indigo-400 hover:text-indigo-700 dark:text-indigo-300 flex items-center gap-1 transition-colors"
              >
                <Edit2 size={12} /> Change Project
              </button>
            </div>
          )}

          {isArchivedMatch && !isChanging && !isCreatingNew && (
             <div className="pl-8 flex flex-wrap gap-2 mb-2">
                 <button
                    onClick={handleUnarchive}
                    className="text-xs px-2.5 py-1.5 rounded-md bg-purple-600/20 text-purple-700 dark:text-purple-300 border border-purple-300 dark:border-purple-500/30 hover:bg-purple-600/30 transition-colors flex items-center gap-1.5"
                 >
                    <ArchiveRestore size={12} /> Unarchive & Assign
                 </button>
                 <button
                    onClick={() => setIsChanging(true)}
                    className="text-xs px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
                 >
                    No, choose another
                 </button>
             </div>
          )}

          {needsInput && (!isArchivedMatch || isChanging) && !isCreatingNew && (
            <div className="pl-8 flex flex-wrap gap-2">
              {activeProjects.slice(0, 10).map(p => (
                <button
                  key={p.id}
                  onClick={() => handleAssign(p.id)}
                  className={`text-xs px-2.5 py-1.5 rounded-md border transition-colors ${
                    (isAmbiguous || isChanging) && p.id === recentSession.projectId 
                      ? 'bg-amber-50 dark:bg-amber-500/10 border-amber-300 dark:border-amber-500/30 text-amber-700 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-500/20' 
                      : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {p.name} {(isAmbiguous || isChanging) && p.id === recentSession.projectId && '(Suggested)'}
                </button>
              ))}
              <button
                onClick={() => {
                  setNewProjectName(deriveClusterName(recentSession.description) || '');
                  setIsCreatingNew(true);
                }}
                className="text-xs px-2.5 py-1.5 rounded-md border border-dashed border-slate-500 text-content-muted hover:text-slate-900 dark:hover:text-white hover:border-slate-800 dark:hover:border-slate-400 transition-colors flex items-center gap-1"
              >
                <Plus size={12} /> New Project
              </button>
            </div>
          )}

          {isCreatingNew && (
            <div className="pl-8 flex gap-2">
              <input 
                type="text"
                autoFocus
                value={newProjectName}
                onChange={e => setNewProjectName(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') handleCreateNew();
                  if (e.key === 'Escape') setIsCreatingNew(false);
                }}
                className="flex-1 bg-surface-panel border border-slate-400 dark:border-slate-600 text-sm rounded px-2 py-1.5 text-content-main outline-none focus:border-blue-500"
                placeholder="Project name..."
              />
              <button 
                onClick={handleCreateNew}
                className="bg-blue-600 hover:bg-blue-500 text-white text-xs px-3 py-1.5 rounded transition-colors font-medium"
              >
                Save
              </button>
            </div>
          )}
        </div>
        
        <button 
          onClick={() => setDismissed(prev => new Set(prev).add(recentSession.id))}
          className="text-content-muted hover:text-content-muted transition-colors p-1 shrink-0"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
