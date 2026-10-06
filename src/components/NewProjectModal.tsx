import { useState, useRef, useEffect } from 'react';
import { ProjectRepo } from '../data/projectRepository';

interface Props {
  onClose: () => void;
  onSaved: () => void;
}

export function NewProjectModal({ onClose, onSaved }: Props) {
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSave = async () => {
    if (!name.trim()) return;
    setSaving(true);
    try {
      await ProjectRepo.create({
        id: crypto.randomUUID(),
        name: name.trim(),
        createdAt: Date.now(),
        updatedAt: Date.now(),
        isUserNamed: true,
      });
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
          <h3 className="font-semibold text-content-main">Create New Project</h3>
        </div>
        
        <div className="p-5">
          <label className="block text-xs font-medium text-content-muted mb-1.5">Project Name</label>
          <input
            ref={inputRef}
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={saving}
            className="w-full bg-surface-app border border-border-panel text-content-main rounded-lg px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none text-sm mb-4"
            placeholder="e.g. Website Redesign"
          />
          <div className="flex gap-2 justify-end">
            <button
              onClick={onClose}
              disabled={saving}
              className="px-4 py-2 text-sm font-medium bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving || !name.trim()}
              className="px-4 py-2 text-sm font-medium bg-btn-primary-bg hover:bg-btn-primary-hover text-btn-primary-text rounded-lg transition-colors disabled:opacity-50"
            >
              Create
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
