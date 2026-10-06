import { useState, useEffect, useMemo } from 'react';
import { Check, Pencil, Database, Calendar, Zap, Clock, Shield, Award, HardDrive, Cloud } from 'lucide-react';
import { useUserProfile, AvatarColor, AvatarIcon, BannerColor } from '../../hooks/useUserProfile';
import { Avatar } from '../Avatar';
import { ExportButton } from '../ExportButton';
import { DataResetButton } from '../DataResetButton';
import { WorkSession } from '../../data/types';
import { SessionRepo } from '../../data/sessionRepository';
import { FeedbackRepo } from '../../data/feedbackRepository';

const BANNER_GRADIENTS: Record<BannerColor, string> = {
  default: 'bg-gradient-to-r from-slate-200 to-slate-300 dark:from-slate-700 dark:to-slate-800',
  ocean: 'bg-gradient-to-r from-cyan-500 to-blue-600',
  sunset: 'bg-gradient-to-r from-rose-400 to-orange-500',
  aurora: 'bg-gradient-to-r from-emerald-400 to-cyan-500',
  midnight: 'bg-gradient-to-r from-indigo-800 to-purple-900',
};

export function AccountTab({ onReset }: { onReset: () => void }) {
  const { profile, updateProfile } = useUserProfile();
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(profile.name);
  const [editBio, setEditBio] = useState(profile.bio || '');
  const [editColor, setEditColor] = useState<AvatarColor>(profile.avatarColor);
  const [editIcon, setEditIcon] = useState<AvatarIcon>(profile.avatarIcon);
  const [editBanner, setEditBanner] = useState<BannerColor>(profile.bannerColor || 'default');

  const [sessions, setSessions] = useState<WorkSession[]>([]);
  const [feedbackCount, setFeedbackCount] = useState(0);

  useEffect(() => {
    SessionRepo.getAll().then(setSessions);
    FeedbackRepo.getAll().then(f => setFeedbackCount(f.length));
  }, []);

  const stats = useMemo(() => {
    const completed = sessions.filter(s => s.endTime != null);
    
    // Total Hours
    const totalMs = completed.reduce((acc, s) => acc + s.duration, 0);
    const totalHours = Math.round(totalMs / (1000 * 60 * 60));

    // Deep Work Hours
    const deepWorkMs = completed.filter(s => s.duration >= 45 * 60 * 1000).reduce((acc, s) => acc + s.duration, 0);
    const deepHours = Math.round(deepWorkMs / (1000 * 60 * 60));

    // Member Since
    let firstSessionDate = null;
    if (completed.length > 0) {
      const firstTs = Math.min(...completed.map(s => s.startTime));
      firstSessionDate = new Date(firstTs).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    }

    // Storage estimation matched with DiagnosticsTab exactly
    const estBytes = (sessions.length * 250) + (feedbackCount * 150);
    const kb = Math.max(12, Math.round(estBytes / 1024));

    return {
      totalHours,
      deepHours,
      totalSessions: completed.length,
      memberSince: firstSessionDate || 'Today',
      storageKb: kb
    };
  }, [sessions, feedbackCount]);

  const handleSaveProfile = () => {
    updateProfile({ 
      name: editName, 
      bio: editBio,
      avatarColor: editColor, 
      avatarIcon: editIcon,
      bannerColor: editBanner
    });
    setIsEditing(false);
  };

  const handleEditClick = () => {
    setEditName(profile.name);
    setEditBio(profile.bio || '');
    setEditColor(profile.avatarColor);
    setEditIcon(profile.avatarIcon);
    setEditBanner(profile.bannerColor || 'default');
    setIsEditing(true);
  };

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-300 max-w-2xl pb-10">
      
      {/* Profile Card */}
      {isEditing ? (
        <div className="bg-surface-panel/50 rounded-xl p-4 border border-border-panel/50 shrink-0">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-semibold text-content-main">Edit Profile</h3>
            <div className="flex items-center gap-2">
              <button onClick={() => setIsEditing(false)} className="text-xs text-content-muted hover:text-content-main px-3 py-1.5 rounded-lg transition-colors">
                Cancel
              </button>
              <button onClick={handleSaveProfile} className="text-xs bg-btn-primary-bg hover:bg-btn-primary-hover text-btn-primary-text px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors">
                <Check size={14} /> Save
              </button>
            </div>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="text-xs font-medium text-content-muted block mb-1.5">Name</label>
              <input 
                type="text" 
                value={editName}
                onChange={e => setEditName(e.target.value)}
                className="w-full bg-surface-panel border border-border-panel rounded-lg px-3 py-2 text-sm text-content-main focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-content-muted block mb-1.5">Current Focus / Bio</label>
              <input 
                type="text" 
                value={editBio}
                onChange={e => setEditBio(e.target.value)}
                placeholder="What are you working on?"
                className="w-full bg-surface-panel border border-border-panel rounded-lg px-3 py-2 text-sm text-content-main focus:border-indigo-500 focus:outline-none"
              />
            </div>
            
            <div>
              <label className="text-xs font-medium text-content-muted block mb-1.5">Cover Banner</label>
              <div className="flex gap-2 flex-wrap">
                {(Object.keys(BANNER_GRADIENTS) as BannerColor[]).map(color => (
                  <button 
                    key={color}
                    onClick={() => setEditBanner(color)}
                    className={`w-12 h-8 rounded-md border-2 transition-all ${BANNER_GRADIENTS[color]} ${editBanner === color ? 'border-indigo-500 scale-110 shadow-sm' : 'border-transparent hover:scale-105'}`}
                  />
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-content-muted block mb-1.5">Avatar Color</label>
              <div className="flex gap-2 flex-wrap">
                {(['slate', 'indigo', 'emerald', 'rose', 'amber', 'violet', 'cyan'] as AvatarColor[]).map(color => (
                  <button 
                    key={color}
                    onClick={() => setEditColor(color)}
                    className={`rounded-full p-1 border-2 transition-all ${editColor === color ? 'border-indigo-500 scale-110' : 'border-transparent hover:scale-105'}`}
                  >
                    <Avatar icon={editIcon} color={color} size="sm" />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-content-muted block mb-1.5">Avatar Icon</label>
              <div className="flex gap-2 flex-wrap">
                {(['User', 'Cat', 'Dog', 'Ghost', 'Bot', 'Zap', 'Rocket', 'Coffee'] as AvatarIcon[]).map(icon => (
                  <button 
                    key={icon}
                    onClick={() => setEditIcon(icon)}
                    className={`rounded-full p-1 border-2 transition-all ${editIcon === icon ? 'border-indigo-500 scale-110' : 'border-transparent hover:scale-105'}`}
                  >
                    <Avatar icon={icon} color={editColor} size="sm" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-surface-app border border-border-panel rounded-2xl overflow-hidden shadow-sm group shrink-0 relative">
          <div className={`h-24 w-full ${BANNER_GRADIENTS[profile.bannerColor || 'default']}`} />
          <div className="px-6 pb-6 pt-3 relative">
            <div className="flex justify-between items-start">
              <div className="-mt-12 mb-3 rounded-full border-4 border-surface-app inline-block bg-surface-app shadow-sm">
                <Avatar icon={profile.avatarIcon} color={profile.avatarColor} size="xl" />
              </div>
              <button 
                onClick={handleEditClick}
                className="opacity-0 group-hover:opacity-100 p-2 text-content-muted hover:text-content-main bg-slate-100 dark:bg-slate-800 rounded-lg transition-all"
                title="Edit Profile"
              >
                <Pencil size={16} />
              </button>
            </div>
            
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-bold text-content-main">{profile.name}</h3>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] font-semibold text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                  <Shield size={10} /> Free Plan
                </span>
              </div>
              {profile.bio && (
                <p className="text-sm text-content-muted">{profile.bio}</p>
              )}
            </div>

            <div className="flex items-center gap-6 mt-6 pt-5 border-t border-border-panel">
              <div className="flex items-center gap-2">
                <Calendar size={16} className="text-slate-400" />
                <div className="text-xs text-content-muted">
                  Joined <span className="font-semibold text-content-main">{stats.memberSince}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Clock size={16} className="text-slate-400" />
                <div className="text-xs text-content-muted">
                  <span className="font-semibold text-content-main">{stats.totalHours}h</span> Tracked
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Badges / Achievements */}
      <div className="shrink-0 mt-2">
        <h4 className="text-sm font-medium text-content-muted mb-3 flex items-center gap-2">
          <Award size={16} /> Achievements
        </h4>
        <div className="grid grid-cols-3 gap-3">
          {/* Badge 1 */}
          <div className={`p-4 rounded-xl border flex flex-col items-center text-center gap-2 transition-all ${stats.totalSessions > 0 ? 'bg-amber-50 dark:bg-amber-900/10 border-amber-200 dark:border-amber-800/30' : 'bg-surface-app border-border-panel opacity-50 grayscale'}`}>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${stats.totalSessions > 0 ? 'bg-amber-100 dark:bg-amber-800/40 text-amber-600 dark:text-amber-400' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}>
              <Zap size={20} />
            </div>
            <div>
              <div className="text-xs font-bold text-content-main">First Step</div>
              <div className="text-[10px] text-content-muted mt-0.5">Log a session</div>
            </div>
          </div>

          {/* Badge 2 */}
          <div className={`p-4 rounded-xl border flex flex-col items-center text-center gap-2 transition-all ${stats.totalHours >= 10 ? 'bg-indigo-50 dark:bg-indigo-900/10 border-indigo-200 dark:border-indigo-800/30' : 'bg-surface-app border-border-panel opacity-50 grayscale'}`}>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${stats.totalHours >= 10 ? 'bg-indigo-100 dark:bg-indigo-800/40 text-indigo-600 dark:text-indigo-400' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}>
              <Clock size={20} />
            </div>
            <div>
              <div className="text-xs font-bold text-content-main">Dedication</div>
              <div className="text-[10px] text-content-muted mt-0.5">10+ hours tracked</div>
            </div>
          </div>

          {/* Badge 3 */}
          <div className={`p-4 rounded-xl border flex flex-col items-center text-center gap-2 transition-all ${stats.deepHours >= 5 ? 'bg-emerald-50 dark:bg-emerald-900/10 border-emerald-200 dark:border-emerald-800/30' : 'bg-surface-app border-border-panel opacity-50 grayscale'}`}>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${stats.deepHours >= 5 ? 'bg-emerald-100 dark:bg-emerald-800/40 text-emerald-600 dark:text-emerald-400' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}>
              <Award size={20} />
            </div>
            <div>
              <div className="text-xs font-bold text-content-main">Deep Thinker</div>
              <div className="text-[10px] text-content-muted mt-0.5">5+ deep work hours</div>
            </div>
          </div>
        </div>
      </div>

      {/* Storage & Data Management */}
      <div className="shrink-0 mt-2">
        <h4 className="text-sm font-medium text-content-muted mb-3 flex items-center gap-2">
          <Database size={16} /> Data & Storage
        </h4>
        <div className="flex flex-col gap-4 bg-surface-app border border-border-panel rounded-xl p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500">
                <HardDrive size={20} />
              </div>
              <div>
                <div className="text-sm font-semibold text-content-main">Local Storage</div>
                <div className="text-xs text-content-muted mt-0.5">Using ~{stats.storageKb} KB on this device</div>
              </div>
            </div>
            <div className="text-xs font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-800/50">
              Healthy
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-border-panel">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center text-indigo-500">
                <Cloud size={20} />
              </div>
              <div>
                <div className="text-sm font-semibold text-content-main">Cloud Sync</div>
                <div className="text-xs text-content-muted mt-0.5">Available in Pro</div>
              </div>
            </div>
            <button className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors">
              Upgrade
            </button>
          </div>

          <div className="flex items-center gap-2 pt-4 border-t border-border-panel">
            <ExportButton />
            <DataResetButton onReset={onReset} />
          </div>
        </div>
      </div>
    </div>
  );
}
