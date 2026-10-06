import React from 'react';

export interface PluginContextData {
  registerStorageAdapter?: (adapter: any) => void;
}

export interface PhyTrackerPlugin {
  id: string;
  name: string;
  version: string;
  initialize?: (context: PluginContextData) => Promise<void> | void;
  components?: {
    NavbarRight?: React.ComponentType<any>[];
    SidebarTabs?: React.ComponentType<any>[];
    SettingsTabs?: React.ComponentType<any>[];
    SidebarBottom?: React.ComponentType<any>[];
  };
}
