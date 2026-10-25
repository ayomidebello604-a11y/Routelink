import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { storage } from "../lib/storage";
import type { User, UserRole } from "../types";

interface AuthContextValue {
  user: User | null;
  login: (payload: LoginPayload) => void;
  register: (payload: RegisterPayload) => void;
  logout: () => void;
}

interface LoginPayload {
  email: string;
  password: string;
  role: UserRole;
  companyName?: string;
  license?: string;
}

interface RegisterPayload {
  role: UserRole;
  fullname: string;
  email: string;
  password: string;
  confirmPassword: string;
  companyName?: string;
  contactPerson?: string;
  phone?: string;
  license?: string;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const dateLabel = () =>
  new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
const validEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => storage.currentUser());
  const navigate = useNavigate();

  function finishSignIn(nextUser: User) {
    storage.saveUser(nextUser);
    storage.setCurrentUser(nextUser);
    setUser(nextUser);
    navigate(nextUser.role === "organizer" ? "/organizer" : "/traveller");
  }

  function login(payload: LoginPayload) {
    const email = payload.email.trim().toLowerCase();
    if (!validEmail(email)) throw new Error("Enter a valid email address.");
    if (payload.password.length < 6) throw new Error("Password must be at least 6 characters.");
    if (payload.role === "organizer" && (!payload.companyName?.trim() || !payload.license?.trim())) {
      throw new Error("Enter your company name and license number.");
    }

    const registered = storage.users().find((entry) => entry.email.toLowerCase() === email);
    const nextUser: User = registered && registered.role === payload.role
      ? registered
      : {
          fullname: payload.role === "organizer"
            ? payload.companyName!.trim()
            : email.split("@")[0],
          email,
          role: payload.role,
          timestamp: Date.now(),
          registeredDate: dateLabel(),
          ...(payload.role === "organizer"
            ? { companyName: payload.companyName!.trim(), license: payload.license!.trim() }
            : {}),
        };
    finishSignIn(nextUser);
  }

  function register(payload: RegisterPayload) {
    const email = payload.email.trim().toLowerCase();
    const name = payload.fullname.trim();
    if (name.length < 3) throw new Error("Name must be at least 3 characters long.");
    if (!validEmail(email)) throw new Error("Enter a valid email address.");
    if (payload.password.length < 6) throw new Error("Password must be at least 6 characters.");
    if (payload.password !== payload.confirmPassword) throw new Error("Passwords do not match.");
    if (payload.role === "organizer" && (!payload.companyName?.trim() || !payload.phone?.trim() || !payload.license?.trim())) {
      throw new Error("Complete all company, phone, and license fields.");
    }

    const nextUser: User = {
      fullname: payload.role === "organizer" ? payload.companyName!.trim() : name,
      email,
      role: payload.role,
      timestamp: Date.now(),
      registeredDate: dateLabel(),
      ...(payload.role === "organizer"
        ? {
            companyName: payload.companyName!.trim(),
            contactPerson: name,
            phone: payload.phone!.trim(),
            license: payload.license!.trim(),
          }
        : {}),
    };
    finishSignIn(nextUser);
  }

  function logout() {
    storage.clearCurrentUser();
    sessionStorage.removeItem(storage.keys.adminLoggedIn);
    setUser(null);
    navigate("/");
  }

  const value = useMemo(() => ({ user, login, register, logout }), [user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider.");
  return context;
}
