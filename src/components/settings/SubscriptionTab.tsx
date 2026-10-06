import { ExtensionPoint } from '../../extensions/ExtensionContext';

export function SubscriptionTab() {
  return (
    <div className="flex flex-col animate-in fade-in duration-300 max-w-2xl">
      <div className="bg-surface-panel/30 border border-border-panel/50 rounded-xl p-5 shadow-sm">
        <h3 className="text-lg font-bold text-content-main mb-2">PhyTracker Plans</h3>
        <p className="text-sm text-content-muted mb-6">
          Manage your subscription and unlock advanced features like seamless cloud sync and team collaboration.
        </p>
        
        {/* The License Plugin injects its UI here */}
        <div className="mt-[-20px]">
           <ExtensionPoint name="SettingsTabs" />
        </div>
      </div>
    </div>
  );
}
