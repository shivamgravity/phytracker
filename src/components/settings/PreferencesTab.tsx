import { useState, useEffect } from 'react';
import { DownloadCloud } from 'lucide-react';
import { getRolloverHour } from '../../utils/time';
import { TimeSelect } from '../TimeSelect';
import { check } from '@tauri-apps/plugin-updater';
import { relaunch } from '@tauri-apps/plugin-process';
import { getVersion } from '@tauri-apps/api/app';

export function PreferencesTab() {
  const [rolloverHour, setRolloverHour] = useState(4);
  const [updateStatus, setUpdateStatus] = useState<string | null>(null);
  const [appVersion, setAppVersion] = useState<string>('');
  
  const isTauri = typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
  const isMobile = typeof navigator !== 'undefined' && /android|iphone|ipad|ipod/i.test(navigator.userAgent);
  const isStoreBuild = import.meta.env.VITE_STORE_BUILD === 'true';
  const showDesktopUpdater = isTauri && !isMobile && !isStoreBuild;

  useEffect(() => {
    setRolloverHour(getRolloverHour());
    if (showDesktopUpdater) {
      getVersion().then(setAppVersion).catch(console.error);
    }
  }, [showDesktopUpdater]);

  const handleSave = () => {
    const existing = localStorage.getItem('app-settings');
    let settings = {};
    if (existing) {
      try { settings = JSON.parse(existing); } catch (e) {}
    }
    
    settings = { ...settings, rolloverHour };
    localStorage.setItem('app-settings', JSON.stringify(settings));
    
    window.location.reload();
  };

  const checkForUpdates = async () => {
    if (!showDesktopUpdater) return;
    try {
      setUpdateStatus("Checking...");
      const update = await check();
      if (update) {
        setUpdateStatus(`Downloading v${update.version}...`);
        await update.downloadAndInstall();
        setUpdateStatus("Restarting...");
        await relaunch();
      } else {
        setUpdateStatus("App is up to date");
        setTimeout(() => setUpdateStatus(null), 3000);
      }
    } catch (e) {
      console.error("Update error:", e);
      setUpdateStatus("Update failed");
      setTimeout(() => setUpdateStatus(null), 3000);
    }
  };

  return (
    <div className="flex flex-col gap-8 animate-in fade-in duration-300 max-w-2xl">
      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-medium text-content-main">Day Rollover Time</h3>
          <button
            onClick={handleSave}
            className="text-xs font-medium bg-btn-primary-bg hover:bg-btn-primary-hover text-btn-primary-text px-3 py-1.5 rounded-lg transition-colors"
          >
            Save & Reload
          </button>
        </div>
        <p className="text-xs text-content-muted mb-3">
          Choose when a new day officially starts. By default (4:00 AM), working past midnight still counts towards the previous day.
        </p>
        <TimeSelect
          value={rolloverHour.toString()}
          options={[
            { value: '0', label: '12:00 AM (Midnight)' },
            { value: '1', label: '1:00 AM' },
            { value: '2', label: '2:00 AM' },
            { value: '3', label: '3:00 AM' },
            { value: '4', label: '4:00 AM (Default)' },
            { value: '5', label: '5:00 AM' },
            { value: '6', label: '6:00 AM' }
          ]}
          onChange={val => setRolloverHour(Number(val))}
        />
      </div>

      {showDesktopUpdater && (
        <div className="pt-5 border-t border-border-panel/50">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-content-main">App Updates</h3>
            {appVersion && (
              <span className="text-xs font-mono text-content-muted bg-surface-panel/50 px-2 py-0.5 rounded">
                v{appVersion}
              </span>
            )}
          </div>
          <div className="flex items-center justify-between bg-surface-app/50 p-3 rounded-xl border border-border-panel">
            <span className="text-sm text-content-muted">
              {updateStatus || 'Check for new versions'}
            </span>
            <button
              onClick={checkForUpdates}
              disabled={!!updateStatus}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-surface-panel hover:bg-slate-300 dark:hover:bg-slate-700 disabled:opacity-50 text-content-main rounded-lg transition-colors"
            >
              <DownloadCloud size={14} />
              Check
            </button>
          </div>
        </div>
      )}
      

    </div>
  );
}
