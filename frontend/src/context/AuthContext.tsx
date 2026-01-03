import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { validateToken, getAuthToken, logoutAdmin } from '../data/menuItems';

interface AuthContextType {
  isAuthenticated: boolean;
  token: string | null;
  login: (token: string) => void;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [token, setToken] = useState<string | null>(getAuthToken());
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = getAuthToken();
      if (storedToken) {
        const isValid = await validateToken(storedToken);
        if (isValid) {
          setToken(storedToken);
          setIsAuthenticated(true);
        } else {
          handleLogout();
        }
      } else {
        setIsAuthenticated(false);
      }
      setIsLoading(false);
    };
    initAuth();

    const handleAuthChange = () => {
      const storedToken = getAuthToken();
      setToken(storedToken);
      setIsAuthenticated(!!storedToken);
    };
    window.addEventListener('auth-changed', handleAuthChange);
    return () => window.removeEventListener('auth-changed', handleAuthChange);
  }, []);

  const login = (newToken: string) => {
    // Note: loginAdmin in data layer already set the localStorage
    setToken(newToken);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    logoutAdmin();
    setToken(null);
    setIsAuthenticated(false);
    if (window.location.pathname.startsWith('/admin')) {
        window.location.href = '/login'; 
    }
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, token, login: login, logout: handleLogout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
