import { useState, useRef, useEffect } from 'react';
import { Project } from '../data/types';
import { ProjectRepo } from '../data/projectRepository';
import { SessionRepo } from '../data/sessionRepository';
import { FeedbackRepo } from '../data/feedbackRepository';
import { Archive, Trash2, AlertTriangle } from 'lucide-react';
import { useDialog } from './DialogProvider';

interface Props {
  project: Project;
  onClose: () => void;
  onSaved: () => void;
}

export function ProjectSettingsModal({ project, onClose, onSaved }: Props) {
  const [name, setName] = useState(project.name);
  const [saving, setSaving] = useState(false);
  const [showDanger, setShowDanger] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { confirm } = useDialog();

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  const handleSave = async () => {
    if (!name.trim() || name === project.name) return;
    setSaving(true);
    try {
      await ProjectRepo.update({
        ...project,
        name: name.trim(),
        isUserNamed: true,
        updatedAt: Date.now()
      });
      onSaved();
    } finally {
      setSaving(false);
    }
  };

  const handleArchive = async () => {
    setSaving(true);
    try {
      await ProjectRepo.update({
        ...project,
        isArchived: !project.isArchived,
        updatedAt: Date.now()
      });
      onSaved();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    const confirmed = await confirm({
      title: 'Delete Project',
      message: `This will permanently delete "${project.name}" and ALL of its tracked tasks. The AI will forget this project completely.\n\nAre you absolutely sure?`,
      confirmText: 'Delete',
      type: 'danger'
    });
    if (!confirmed) return;
    
    setSaving(true);
    try {
      // Cascading delete
      const allSessions = await SessionRepo.getAll();
      const projectSessions = allSessions.filter(s => s.projectId === project.id);
      
      const allFeedback = await FeedbackRepo.getAll();
      
      for (const s of projectSessions) {
        // Delete feedback for this session
        const sessionFeedback = allFeedback.filter(f => f.sessionId === s.id);
        for (const f of sessionFeedback) {
          await FeedbackRepo.delete(f.id);
        }
        
        // Delete the session itself
        await SessionRepo.delete(s.id);
      }
      
      await ProjectRepo.delete(project.id);
      onSaved();
    } finally {
      setSaving(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSave();
    if (e.key === 'Escape') onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-surface-panel border border-border-panel shadow-2xl rounded-xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="p-4 border-b border-border-panel flex justify-between items-center">
          <h3 className="font-semibold text-content-main">Project Settings</h3>
        </div>
        
        <div className="p-5 space-y-6">
          {/* Rename Section */}
          <div>
            <label className="block text-xs font-medium text-content-muted mb-1.5">Rename Project</label>
            <div className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={saving}
                className="flex-1 bg-surface-app border border-border-panel text-content-main rounded-lg px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none text-sm"
                placeholder="Project name..."
              />
              <button
                onClick={handleSave}
                disabled={saving || !name.trim() || name === project.name}
                className="px-4 py-2 text-sm font-medium bg-btn-primary-bg hover:bg-btn-primary-hover text-btn-primary-text rounded-lg transition-colors disabled:opacity-50"
              >
                Save
              </button>
            </div>
          </div>

          <hr className="border-border-panel" />

          {/* Archive Section */}
          <div>
            <label className="block text-xs font-medium text-content-muted mb-2">Archive</label>
            <div className="flex items-center justify-between p-3 rounded-lg border border-border-panel bg-surface-app/20">
              <div className="text-sm text-content-main">
                {project.isArchived ? "Hidden from dashboard" : "Hide from dashboard"}
              </div>
              <button
                onClick={handleArchive}
                disabled={saving}
                className="px-3 py-1.5 text-xs font-medium border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white rounded flex items-center gap-1.5 transition-colors"
              >
                <Archive size={14} /> {project.isArchived ? "Unarchive" : "Archive"}
              </button>
            </div>
          </div>

          <hr className="border-border-panel" />

          {/* Danger Zone */}
          <div>
            <button 
              onClick={() => setShowDanger(!showDanger)}
              className="text-xs font-medium text-rose-500 flex items-center gap-1.5 hover:text-rose-700 dark:text-rose-400 transition-colors"
            >
              <AlertTriangle size={14} /> Danger Zone
            </button>
            
            {showDanger && (
              <div className="mt-3 p-3 rounded-lg border border-rose-300 dark:border-rose-900/50 bg-rose-50 dark:bg-rose-950/20">
                <p className="text-xs text-rose-700 dark:text-rose-400/80 mb-3 leading-relaxed">
                  Permanently delete this project and all its tasks. The AI will forget this data completely.
                </p>
                <button
                  onClick={handleDelete}
                  disabled={saving}
                  className="w-full px-3 py-2 text-xs font-medium bg-rose-600/20 text-rose-500 hover:bg-rose-600/30 hover:text-rose-700 dark:text-rose-400 border border-rose-900 rounded-md flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Trash2 size={14} /> Permanently Delete
                </button>
              </div>
            )}
          </div>
        </div>
        
        <div className="p-4 bg-surface-panel/50 flex justify-end">
          <button
            onClick={onClose}
            disabled={saving}
            className="px-4 py-2 text-sm font-medium bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
