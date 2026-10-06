import { useState, useEffect, useRef } from 'react';
import { WorkCluster } from '../data/types';
import { ClusterRepo } from '../data/clusterRepository';
import { X } from 'lucide-react';

interface Props {
  cluster: WorkCluster;
  onClose: () => void;
  onRenamed: () => void;
}

export function ClusterRenameModal({ cluster, onClose, onRenamed }: Props) {
  const [name, setName] = useState(cluster.name);
  const [saving, setSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  const handleSave = async () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setSaving(true);
    try {
      await ClusterRepo.update({ ...cluster, name: trimmed, isUserNamed: true, updatedAt: Date.now() });
      onRenamed();
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-surface-panel border border-border-panel rounded-xl shadow-2xl p-6 w-full max-w-sm mx-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-content-main">Rename Category</h3>
          <button onClick={onClose} className="text-content-muted hover:text-content-main transition-colors">
            <X size={20} />
          </button>
        </div>
        <input
          ref={inputRef}
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSave();
            if (e.key === 'Escape') onClose();
          }}
          className="w-full bg-surface-panel text-content-main border border-slate-400 dark:border-slate-600 rounded-lg px-4 py-2.5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none mb-4"
          maxLength={80}
          placeholder="Category name"
        />
        <div className="flex gap-3 justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-content-muted hover:text-content-main transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!name.trim() || saving}
            className="px-5 py-2 text-sm bg-btn-primary-bg hover:bg-btn-primary-hover disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 dark:disabled:text-slate-500 text-btn-primary-text rounded-lg transition-colors"
          >
            {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}
