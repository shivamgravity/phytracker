import { useState, useEffect } from 'react';
import { WorkSession, Project } from '../data/types';
import { SessionRepo } from '../data/sessionRepository';
import { ProjectRepo } from '../data/projectRepository';
import { FeedbackRepo } from '../data/feedbackRepository';
import { X, Trash2, Clock, Hash, Tag, Plus, Edit2, Check } from 'lucide-react';
import { formatTime, formatDurationHuman } from '../utils/time';
import { useDialog } from './DialogProvider';
import { isDesktopTauri, isMobilePlatform } from '../utils/platform';

interface Props {
  session: WorkSession | null;
  projects: Project[];
  onClose: () => void;
  onChanged: () => void;
}

export function SessionDetailsPanel({ session, projects, onClose, onChanged }: Props) {
  const [isClosing, setIsClosing] = useState(false);
  const [isEditingDesc, setIsEditingDesc] = useState(false);
  const [editDesc, setEditDesc] = useState('');
  const { confirm, prompt } = useDialog();
  
  // Reset closing state when a new session is opened
  useEffect(() => {
    if (session) {
      setIsClosing(false);
      setIsEditingDesc(false);
      setEditDesc(session.description);
    }
  }, [session]);

  if (!session && !isClosing) return null;

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      onClose();
      setIsClosing(false);
    }, 300); // match transition duration
  };

  const handleSaveDesc = async () => {
    if (!session || !editDesc.trim() || editDesc === session.description) {
      setIsEditingDesc(false);
      return;
    }
    try {
      await SessionRepo.update({
        ...session,
        description: editDesc.trim(),
        updatedAt: Date.now()
      });
      setIsEditingDesc(false);
      onChanged();
    } catch (e) {
      console.error(e);
    }
  };

  const handleAssign = async (projectId: string) => {
    if (!session) return;
    try {
      if (session.projectId !== projectId) {
        await FeedbackRepo.create({
          id: crypto.randomUUID(),
          sessionId: session.id,
          previousProjectId: session.projectId,
          correctedProjectId: projectId,
          createdAt: Date.now()
        });
      }

      await SessionRepo.update({
        ...session,
        projectId,
        classificationStatus: 'assigned',
        classificationConfidence: 1.0,
      });
      onChanged();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async () => {
    if (!session) return;
    const confirmed = await confirm({
      title: 'Delete Task',
      message: 'Are you sure you want to delete this task?',
      confirmText: 'Delete',
      type: 'danger'
    });
    if (!confirmed) return;
    
    try {
      // Cascading delete for feedback
      const allFeedback = await FeedbackRepo.getAll();
      const sessionFeedback = allFeedback.filter(f => f.sessionId === session.id);
      for (const f of sessionFeedback) {
        await FeedbackRepo.delete(f.id);
      }
      
      await SessionRepo.delete(session.id);
      onChanged();
      handleClose();
    } catch (e) {
      console.error(e);
    }
  };

  const handleAssignNewProject = async () => {
    if (!session) return;
    const name = await prompt({
      title: 'New Project',
      message: 'Enter new project name:',
      confirmText: 'Create'
    });
    if (!name || !name.trim()) return;
    
    const trimmedName = name.trim();
    
    // Check if project already exists (case-insensitive)
    const existingProject = projects.find(
      p => p.name.toLowerCase() === trimmedName.toLowerCase()
    );

    if (existingProject) {
      const confirmed = await confirm({
        title: 'Project Exists',
        message: `A project named "${existingProject.name}" already exists. Would you like to add this task to it instead?`,
        confirmText: 'Add to existing'
      });
      if (confirmed) {
        await handleAssign(existingProject.id);
      }
      return;
    }
    
    try {
      const newProject: Project = {
        id: crypto.randomUUID(),
        name: trimmedName,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        isUserNamed: true
      };
      await ProjectRepo.create(newProject);
      
      await SessionRepo.update({
        ...session,
        projectId: newProject.id,
        classificationStatus: 'assigned',
        classificationConfidence: 1.0,
      });
      onChanged();
    } catch (e) {
      console.error(e);
    }
  };

  const displaySession = session; // Safe to use for rendering during closing animation
  const isDesktopApp = isDesktopTauri();
  const isMobileApp = isMobilePlatform();

  return (
    <>
      {/* Backdrop overlay */}
      <div 
        className={`fixed inset-0 bg-surface-app/50 backdrop-blur-sm z-40 transition-opacity duration-300 ${isClosing || !session ? 'opacity-0' : 'opacity-100'}`}
        onClick={handleClose}
      />
      
      {/* Side panel */}
      <div 
        className={`fixed ${isDesktopApp ? 'top-12 h-[calc(100%-3rem)]' : 'top-0 h-full'} right-0 w-full max-w-md bg-surface-panel border-l border-border-panel shadow-2xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${isClosing || !session ? 'translate-x-full' : 'translate-x-0'}`}
      >
        {displaySession && (
          <>
            {/* Header */}
            <div
              className="flex items-center justify-between p-4 border-b border-border-panel"
              style={isMobileApp ? { paddingTop: 'calc(var(--safe-area-top, 0px) + 1rem)' } : undefined}
            >
              <h2 className="text-lg font-semibold text-content-main">Session Details</h2>
              <button 
                onClick={handleClose}
                className="p-1.5 rounded-md text-content-muted hover:text-content-main hover:bg-surface-panel transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              {/* Description */}
              <div>
                <div className="flex items-center justify-between mb-2">
                   <h3 className="text-sm font-medium text-content-muted flex items-center gap-2">
                     <Hash size={14} /> Description
                   </h3>
                   {!isEditingDesc && (
                      <button 
                        onClick={() => setIsEditingDesc(true)}
                        className="text-xs text-indigo-700 dark:text-indigo-400 hover:text-indigo-700 dark:text-indigo-300 flex items-center gap-1 transition-colors"
                      >
                         <Edit2 size={12} /> Edit
                      </button>
                   )}
                </div>
                {isEditingDesc ? (
                   <div className="flex flex-col gap-2">
                      <textarea 
                         autoFocus
                         value={editDesc}
                         onChange={(e) => setEditDesc(e.target.value)}
                         className="w-full bg-surface-panel border border-slate-400 dark:border-slate-600 rounded-lg p-3 text-content-main outline-none focus:border-indigo-500 resize-none"
                         rows={3}
                      />
                      <div className="flex justify-end gap-2">
                         <button 
                           onClick={() => { setIsEditingDesc(false); setEditDesc(displaySession.description); }}
                           className="text-xs px-3 py-1.5 rounded-lg border border-border-panel text-content-muted hover:text-white transition-colors"
                         >
                           Cancel
                         </button>
                         <button 
                           onClick={handleSaveDesc}
                           className="text-xs px-3 py-1.5 rounded-lg bg-btn-primary-bg hover:bg-btn-primary-hover text-btn-primary-text font-medium transition-colors flex items-center gap-1"
                         >
                           <Check size={14} /> Save
                         </button>
                      </div>
                   </div>
                ) : (
                  <p className="text-content-main text-lg leading-relaxed">
                    {displaySession.description}
                  </p>
                )}
              </div>

              {/* Time & Duration */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-surface-panel/50 p-4 rounded-xl border border-border-panel/50">
                  <h3 className="text-xs font-medium text-content-muted mb-1 flex items-center gap-1.5">
                    <Clock size={12} /> Time
                  </h3>
                  <div className="text-content-muted font-mono text-sm">
                    {formatTime(displaySession.startTime)} - {displaySession.endTime ? formatTime(displaySession.endTime) : 'Now'}
                  </div>
                </div>
                <div className="bg-surface-panel/50 p-4 rounded-xl border border-border-panel/50">
                  <h3 className="text-xs font-medium text-content-muted mb-1">
                    Duration
                  </h3>
                  <div className="text-content-muted font-mono text-sm">
                    {formatDurationHuman(displaySession.duration)}
                  </div>
                </div>
              </div>

              {/* Project Assignment */}
              <div>
                <h3 className="text-sm font-medium text-content-muted mb-3 flex items-center gap-2">
                  <Tag size={14} /> Project
                </h3>
                <div className="flex flex-wrap gap-2">
                  {projects.map(p => (
                    <button
                      key={p.id}
                      onClick={() => handleAssign(p.id)}
                      className={`text-sm px-3 py-1.5 rounded-lg border transition-colors ${
                        p.id === displaySession.projectId 
                          ? 'bg-indigo-50 dark:bg-indigo-500/10 border-indigo-300 dark:border-indigo-500/30 text-indigo-700 dark:text-indigo-300 ring-1 ring-indigo-500/50' 
                          : 'bg-surface-panel/50 border-border-panel text-content-muted hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {p.name}
                    </button>
                  ))}
                  <button
                    onClick={handleAssignNewProject}
                    className="text-sm px-3 py-1.5 rounded-lg border border-dashed border-slate-400 dark:border-slate-600 text-content-muted hover:text-slate-900 dark:hover:text-white hover:border-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors flex items-center gap-1.5"
                  >
                    <Plus size={14} /> New Project
                  </button>
                </div>
              </div>
              
              {/* Classification Info (Debug) */}
              {displaySession.classificationStatus && displaySession.classificationStatus !== 'assigned' && (
                <div className="bg-amber-50 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/20 rounded-xl p-4">
                  <p className="text-sm text-amber-700 dark:text-amber-400/80">
                    Status: {displaySession.classificationStatus.replace('_', ' ')}
                  </p>
                  {displaySession.classificationConfidence != null && (
                    <p className="text-xs text-amber-500/60 mt-1">
                      Confidence: {(displaySession.classificationConfidence * 100).toFixed(1)}%
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="p-4 border-t border-border-panel bg-surface-panel/50 flex justify-between">
              <button
                onClick={handleDelete}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-rose-500 hover:text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:bg-rose-500/10 transition-colors"
              >
                <Trash2 size={16} /> Delete Task
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
