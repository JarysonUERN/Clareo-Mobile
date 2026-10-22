import React, { createContext, useContext, useState, ReactNode } from 'react';
import { MainTabParamList } from '../types/navigation';

export interface LayoutContextData {
  isSidebarOpen: boolean;
  openSidebar: () => void;
  closeSidebar: () => void;
  toggleSidebar: () => void;
  activeTab: keyof MainTabParamList;
  setActiveTab: (tab: keyof MainTabParamList) => void;
}

const LayoutContext = createContext<LayoutContextData>({} as LayoutContextData);

export function LayoutProvider({ children }: { children: ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<keyof MainTabParamList>('Home');

  const openSidebar = () => setIsSidebarOpen(true);
  const closeSidebar = () => setIsSidebarOpen(false);
  const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);

  return (
    <LayoutContext.Provider
      value={{
        isSidebarOpen,
        openSidebar,
        closeSidebar,
        toggleSidebar,
        activeTab,
        setActiveTab,
      }}
    >
      {children}
    </LayoutContext.Provider>
  );
}

export function useLayout(): LayoutContextData {
  const context = useContext(LayoutContext);
  if (!context) {
    throw new Error('useLayout deve ser utilizado dentro de um LayoutProvider');
  }
  return context;
}

