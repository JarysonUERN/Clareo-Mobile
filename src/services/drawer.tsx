import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

/** Estado global do menu lateral (abrir/fechar) — mesmo padrão do session.tsx */

type DrawerContextValue = {
  aberto: boolean;
  abrir: () => void;
  fechar: () => void;
};

const DrawerContext = createContext<DrawerContextValue | null>(null);

export function DrawerProvider({ children }: { children: React.ReactNode }) {
  const [aberto, setAberto] = useState(false);

  const abrir = useCallback(() => setAberto(true), []);
  const fechar = useCallback(() => setAberto(false), []);

  const value = useMemo(() => ({ aberto, abrir, fechar }), [aberto, abrir, fechar]);

  return <DrawerContext.Provider value={value}>{children}</DrawerContext.Provider>;
}

export function useDrawer(): DrawerContextValue {
  const ctx = useContext(DrawerContext);
  if (!ctx) throw new Error('useDrawer deve ser usado dentro de <DrawerProvider>');
  return ctx;
}
