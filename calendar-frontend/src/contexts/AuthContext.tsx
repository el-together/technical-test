import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { User, AuthResponse } from "../types";
import { authApi } from "../services/api";
import { authStorage } from "../utils/authStorage";

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  checkAuthStatus: () => Promise<void>;
  refreshAuth: () => Promise<void>;
  getCurrentToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const login = async (email: string): Promise<void> => {
    try {
      setIsLoading(true);
      const response: AuthResponse = await authApi.login(email);

      setUser(response.user);
      setToken(response.token);

      // Використовуємо унікальні ключі для кожної вкладки
      await authStorage.setToken(response.token);
      await authStorage.setUser(JSON.stringify(response.user));
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async (): Promise<void> => {
    try {
      setUser(null);
      setToken(null);

      // Видаляємо дані тільки для поточної вкладки
      await authStorage.clearAll();
      // Очищаємо TAB_ID, щоб наступний вхід створив нову сесію
      authStorage.clearTabId();
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const refreshAuth = async (): Promise<void> => {
    await checkAuthStatus();
  };

  const getCurrentToken = async (): Promise<string | null> => {
    return await authStorage.getToken();
  };

  const checkAuthStatus = async (): Promise<void> => {
    try {
      setIsLoading(true);
      console.log("🔍 Checking auth status...");

      const storedToken = await authStorage.getToken();
      const storedUser = await authStorage.getUser();

      console.log("📦 Stored token:", storedToken ? "exists" : "missing");
      console.log("👤 Stored user:", storedUser ? "exists" : "missing");

      if (storedToken && storedUser) {
        try {
          console.log("✅ Token and user found, validating with server...");
          // Перевіряємо, чи токен ще валідний на сервері
          const currentUser = await authApi.getCurrentUser();
          console.log("✅ Server validation successful:", currentUser.email);

          setToken(storedToken);
          setUser(currentUser);
          // Оновлюємо збережені дані користувача для поточної вкладки
          await authStorage.setUser(JSON.stringify(currentUser));
        } catch (error) {
          console.error("❌ Token validation failed:", error);
          // Якщо токен невалідний, очищаємо дані тільки для поточної вкладки
          await logout();
        }
      } else {
        console.log("❌ No stored token or user found");
      }
    } catch (error) {
      console.error("❌ Check auth status error:", error);
      await logout();
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const value: AuthContextType = {
    user,
    token,
    isLoading,
    login,
    logout,
    checkAuthStatus,
    refreshAuth,
    getCurrentToken,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
