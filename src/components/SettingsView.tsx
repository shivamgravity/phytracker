import { ArrowLeft, User, BarChart3, Settings as SettingsIcon, Activity, HelpCircle, MessageSquare, Mail, Sun, Moon, Star } from 'lucide-react';
import { AccountTab } from './settings/AccountTab';
import { AnalyticsTab } from './settings/AnalyticsTab';
import { PreferencesTab } from './settings/PreferencesTab';
import { DiagnosticsTab } from './settings/DiagnosticsTab';
import { SubscriptionTab } from './settings/SubscriptionTab';

export type SettingsTab = 'menu' | 'account' | 'analytics' | 'preferences' | 'subscription' | 'diagnostics';

interface Props {
  activeTab: SettingsTab;
  onTabChange: (tab: SettingsTab) => void;
  onClose: () => void;
  onOpenHelp: () => void;
  onOpenFeedback: () => void;
  onOpenSupport: () => void;
  isDark: boolean;
  toggleTheme: () => void;
  isMobile: boolean;
}

export function SettingsView({ activeTab, onTabChange, onClose, onOpenHelp, onOpenFeedback, onOpenSupport, isDark, toggleTheme, isMobile }: Props) {
  const tabs = [
    { id: 'account', label: 'Profile', icon: User },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'preferences', label: 'Preferences', icon: SettingsIcon },
    { id: 'subscription', label: 'Subscription', icon: Star },
    { id: 'diagnostics', label: 'Diagnostics', icon: Activity },
  ] as const;

  // On Mobile, if activeTab is 'menu', show the full list of options
  if (isMobile && activeTab === 'menu') {
    return (
      <div className="flex-1 flex flex-col bg-slate-50 dark:bg-slate-950 h-full overflow-hidden absolute inset-0 z-50">
        <div 
          className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center shrink-0 bg-white dark:bg-slate-900"
          style={{ paddingTop: 'calc(var(--safe-area-top, 0px) + 1rem)' }}
        >
          <button onClick={onClose} className="flex items-center gap-2 text-slate-600 dark:text-slate-300 font-medium">
            <ArrowLeft size={20} />
            Return to App
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 custom-scrollbar bg-slate-50 dark:bg-slate-950 flex flex-col gap-2">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 mt-2">Settings</div>
          {tabs.map(tab => (
            <button 
              key={tab.id}
              onClick={() => onTabChange(tab.id as SettingsTab)}
              className="flex items-center gap-4 p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 font-medium shadow-sm active:scale-95 transition-transform"
            >
              <tab.icon size={20} className="text-slate-500" />
              {tab.label}
            </button>
          ))}
          <button 
            onClick={toggleTheme}
            className="flex items-center justify-between p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 font-medium shadow-sm active:scale-95 transition-transform"
          >
            <div className="flex items-center gap-4">
              {isDark ? <Sun size={20} className="text-slate-500" /> : <Moon size={20} className="text-slate-500" />}
              Theme
            </div>
            <span className="text-sm text-slate-500">{isDark ? 'Dark' : 'Light'}</span>
          </button>

          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 mt-6">Support</div>
          <button onClick={onOpenHelp} className="flex items-center gap-4 p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 font-medium shadow-sm active:scale-95 transition-transform">
            <HelpCircle size={20} className="text-slate-500" /> How it works
          </button>
          <button onClick={onOpenFeedback} className="flex items-center gap-4 p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 font-medium shadow-sm active:scale-95 transition-transform">
            <MessageSquare size={20} className="text-slate-500" /> Leave a Review
          </button>
          <button onClick={onOpenSupport} className="flex items-center gap-4 p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 font-medium shadow-sm active:scale-95 transition-transform">
            <Mail size={20} className="text-slate-500" /> Contact Support
          </button>
        </div>
      </div>
    );
  }

  // Mobile content view (or Desktop content view if rendered directly in main)
  return (
    <div 
      className="flex-1 overflow-y-auto custom-scrollbar p-4 sm:p-6 bg-slate-50 dark:bg-slate-950 relative z-10 w-full h-full absolute inset-0"
      style={{ paddingTop: isMobile ? 'calc(var(--safe-area-top, 0px) + 1.5rem)' : undefined }}
    >
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center mb-8 gap-4">
          {isMobile && (
            <button onClick={() => onTabChange('menu')} className="p-2 -ml-2 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors bg-white dark:bg-slate-800 rounded-full shadow-sm">
              <ArrowLeft size={20} />
            </button>
          )}
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white capitalize flex-1">
            {tabs.find(t => t.id === activeTab)?.label || activeTab}
          </h1>
        </div>
        
        {activeTab === 'account' && <AccountTab onReset={() => window.location.reload()} />}
        {activeTab === 'analytics' && <AnalyticsTab />}
        {activeTab === 'preferences' && <PreferencesTab />}
        {activeTab === 'subscription' && <SubscriptionTab />}
        {activeTab === 'diagnostics' && <DiagnosticsTab />}
      </div>
    </div>
  );
}
