import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { apiFetch, type UserProfile } from "../lib/api";

interface PendingAction {
  type: "save_trip" | "toggle_bookmark";
  payload: Record<string, unknown>;
}

const PENDING_KEY = "malora_pending_action";

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  bookmarkedIds: Set<string>;
  refreshAuth: () => Promise<void>;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<void>;
  register: (payload: {
    fullName: string;
    email: string;
    originCity?: string;
    password: string;
    confirmPassword: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  toggleBookmark: (destinationId: string) => Promise<{ requiresAuth?: boolean; saved?: boolean }>;
  setPendingAction: (action: PendingAction) => void;
  consumePendingAction: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());

  const loadBookmarks = useCallback(async (loggedIn: boolean) => {
    if (!loggedIn) {
      setBookmarkedIds(new Set());
      return;
    }
    try {
      const data = await apiFetch<{ bookmarks: { id: string }[] }>("/api/bookmarks");
      setBookmarkedIds(new Set(data.bookmarks.map((b) => b.id)));
    } catch {
      setBookmarkedIds(new Set());
    }
  }, []);

  const refreshAuth = useCallback(async () => {
    try {
      const data = await apiFetch<{ user: UserProfile | null }>("/api/auth/me");
      setUser(data.user);
      await loadBookmarks(Boolean(data.user));
    } catch {
      setUser(null);
      setBookmarkedIds(new Set());
    } finally {
      setLoading(false);
    }
  }, [loadBookmarks]);

  useEffect(() => {
    refreshAuth();
  }, [refreshAuth]);

  const login = async (email: string, password: string, rememberMe = true) => {
    const data = await apiFetch<{ user: UserProfile }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password, rememberMe }),
    });
    setUser(data.user);
    await loadBookmarks(true);
  };

  const register = async (payload: {
    fullName: string;
    email: string;
    originCity?: string;
    password: string;
    confirmPassword: string;
  }) => {
    const data = await apiFetch<{ user: UserProfile }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    setUser(data.user);
    await loadBookmarks(true);
  };

  const logout = async () => {
    await apiFetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setBookmarkedIds(new Set());
  };

  const toggleBookmark = async (destinationId: string) => {
    if (!user) {
      sessionStorage.setItem(
        PENDING_KEY,
        JSON.stringify({ type: "toggle_bookmark", payload: { destinationId } })
      );
      return { requiresAuth: true };
    }

    const res = await apiFetch<{ saved: boolean }>(
      `/api/bookmarks/${destinationId}`,
      { method: "POST" }
    );

    setBookmarkedIds((prev) => {
      const next = new Set(prev);
      if (res.saved) next.add(destinationId);
      else next.delete(destinationId);
      return next;
    });

    return { saved: res.saved };
  };

  const setPendingAction = (action: PendingAction) => {
    sessionStorage.setItem(PENDING_KEY, JSON.stringify(action));
  };

  const consumePendingAction = async (): Promise<string | null> => {
    const raw = sessionStorage.getItem(PENDING_KEY);
    if (!raw) return null;
    sessionStorage.removeItem(PENDING_KEY);

    try {
      const parsed = JSON.parse(raw) as PendingAction;
      if (parsed.type === "save_trip") {
        await apiFetch("/api/trips", {
          method: "POST",
          body: JSON.stringify(parsed.payload),
        });
        return "/my-trips";
      }
      if (
        parsed.type === "toggle_bookmark" &&
        typeof parsed.payload.destinationId === "string"
      ) {
        const res = await apiFetch<{ saved: boolean }>(
          `/api/bookmarks/${parsed.payload.destinationId}`,
          { method: "POST" }
        );
        setBookmarkedIds((prev) => {
          const next = new Set(prev);
          if (res.saved) next.add(String(parsed.payload.destinationId));
          return next;
        });
        return "/my-trips";
      }
    } catch {
      return null;
    }
    return null;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        bookmarkedIds,
        refreshAuth,
        login,
        register,
        logout,
        toggleBookmark,
        setPendingAction,
        consumePendingAction,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
