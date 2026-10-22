import React, { createContext, useState, ReactNode } from 'react';

export interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  bio?: string;
}

export interface AuthContextData {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  signIn: (email: string, password?: string) => Promise<void>;
  signUp: (name: string, email: string, password?: string) => Promise<void>;
  signOut: () => void;
}

export const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const signIn = async (email: string) => {
    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 600));
    const usernamePrefix = email.split('@')[0] || 'usuario';
    setUser({
      id: '1',
      name: 'Usuário Clareo',
      username: `@${usernamePrefix.toLowerCase()}`,
      email: email || 'contato@clareo.app',
      bio: 'Construindo conexões e comunidades no Clareo Mobile.',
    });
    setIsLoading(false);
  };

  const signUp = async (name: string, email: string) => {
    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 600));
    const usernamePrefix = name.trim().split(' ')[0] || 'usuario';
    setUser({
      id: '1',
      name: name || 'Novo Usuário',
      username: `@${usernamePrefix.toLowerCase()}`,
      email: email || 'novo@clareo.app',
      bio: 'Novo membro da comunidade Clareo!',
    });
    setIsLoading(false);
  };

  const signOut = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        signIn,
        signUp,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

