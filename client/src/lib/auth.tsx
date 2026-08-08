import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { api } from "./api";
import { useNavigate } from "@tanstack/react-router";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  departmentId: string | null;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  // 🚨 Removed the 'token' string from the login function parameters
  login: (user: User) => void;
  logout: () => Promise<void>; // Updated to a Promise so we can await the API call
  can: {
    seeOrgSetup: boolean;
    seeAudits: boolean;
    seeReports: boolean;
    manageAssets: boolean;
  };
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSession = async () => {
      try {
        // 🚨 The browser automatically attaches the httpOnly cookie to this request!
        const { data } = await api.get("/auth/me");
        setUser(data.user);
      } catch (error) {
        // If it fails (401/403), it just means the user isn't logged in. 
        // We don't need to clear localStorage anymore.
        console.error("No active session found.");
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    fetchSession();
  }, []); // 🚨 Removed 'token' from the dependency array

  const login = (newUser: User) => {
    // We only need to store the user data in React state now
    setUser(newUser);
  };

  const logout = async () => {
    try {
      // 🚨 Tell the backend to destroy the httpOnly cookie
      await api.post("/auth/logout");
    } catch (error) {
      console.error("Failed to log out on the server:", error);
    } finally {
      // Clear the local state and redirect regardless of backend success
      setUser(null);
      navigate({ to: "/login" });
    }
  };

  // Role-based permissions mapped directly from your backend enums
  const can = {
    seeOrgSetup: user?.role === "ADMIN" || user?.role === "DEPARTMENT_HEAD" || user?.role === "ASSET_MANAGER",
    seeAudits: user?.role === "ADMIN" || user?.role === "ASSET_MANAGER",
    seeReports: user?.role === "ADMIN" || user?.role === "DEPARTMENT_HEAD" || user?.role === "ASSET_MANAGER",
    manageAssets: user?.role === "ADMIN" || user?.role === "ASSET_MANAGER",
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, can }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}