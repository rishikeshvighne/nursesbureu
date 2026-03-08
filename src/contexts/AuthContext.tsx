import { createContext, useContext, useState, ReactNode } from "react";
import { useNavigate } from "react-router-dom";

export type UserRole = "admin" | "b2c_family" | "b2b_manager" | "nurse";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

interface AuthContextType {
  user: AuthUser | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  login: async () => false,
  logout: () => {},
  isAuthenticated: false,
});

export const useAuth = () => useContext(AuthContext);

// Mock user database
const mockUsers: (AuthUser & { password: string })[] = [
  { id: "U001", name: "Admin User", email: "admin@nursesportal.in", role: "admin", password: "admin123" },
  { id: "U002", name: "Suresh Rane", email: "suresh@family.in", role: "b2c_family", password: "family123" },
  { id: "U003", name: "Dr. Meera Kulkarni", email: "meera@carefirst.in", role: "b2b_manager", password: "agency123" },
  { id: "U004", name: "Priya Nair", email: "priya@nurse.in", role: "nurse", password: "nurse123" },
];

export const roleHomePaths: Record<UserRole, string> = {
  admin: "/admin",
  b2c_family: "/family",
  b2b_manager: "/agency",
  nurse: "/nurse",
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const stored = sessionStorage.getItem("auth_user");
    return stored ? JSON.parse(stored) : null;
  });

  const login = async (email: string, password: string): Promise<boolean> => {
    const found = mockUsers.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );
    if (found) {
      const { password: _, ...authUser } = found;
      setUser(authUser);
      sessionStorage.setItem("auth_user", JSON.stringify(authUser));
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    sessionStorage.removeItem("auth_user");
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}
