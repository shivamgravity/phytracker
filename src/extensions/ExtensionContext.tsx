import React, { createContext, useContext, ReactNode } from 'react';
import { PhyTrackerPlugin } from './types';

interface ExtensionContextValue {
  plugins: PhyTrackerPlugin[];
}

const ExtensionContext = createContext<ExtensionContextValue>({ plugins: [] });

export const ExtensionProvider: React.FC<{ plugins: PhyTrackerPlugin[], children: ReactNode }> = ({ plugins, children }) => {
  return (
    <ExtensionContext.Provider value={{ plugins }}>
      {children}
    </ExtensionContext.Provider>
  );
};

export const useExtensions = () => useContext(ExtensionContext);

export const ExtensionPoint: React.FC<{ name: keyof NonNullable<PhyTrackerPlugin['components']> }> = ({ name }) => {
  const { plugins } = useExtensions();
  
  const componentsToRender = plugins.flatMap(plugin => {
    const ComponentList = plugin.components?.[name];
    if (ComponentList) {
      return ComponentList.map((Comp, idx) => <Comp key={`${plugin.id}-${name}-${idx}`} />);
    }
    return [];
  });

  return <>{componentsToRender}</>;
};
