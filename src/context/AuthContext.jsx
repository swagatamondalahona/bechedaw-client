"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { apiRequest, clearCachedToken } from "@/lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const router = useRouter();
  const { data: sessionData, isPending: sessionPending } =
    authClient.useSession();
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);

  const fetchFullProfile = useCallback(async () => {
    try {
      const res = await apiRequest("/api/users/me");
      setProfile(res.data || null);
      return res.data || null;
    } catch {
      setProfile(null);
      return null;
    } finally {
      setProfileLoading(false);
    }
  }, []);

  useEffect(() => {
    if (sessionPending) return;

    if (sessionData?.user) {
      setProfileLoading(true);
      fetchFullProfile();
    } else {
      clearCachedToken();
      setProfile(null);
      setProfileLoading(false);
    }
  }, [sessionPending, sessionData?.user?.id, fetchFullProfile]);

  const logout = useCallback(async () => {
    try {
      await authClient.signOut();
    } finally {
      clearCachedToken();
      setProfile(null);
      router.push("/login");
      router.refresh();
    }
  }, [router]);

  const user = profile || (sessionData?.user ? {
    ...sessionData.user,
    profileImage: sessionData.user.profileImage || sessionData.user.image || "",
  } : null);

  const loading = sessionPending || (Boolean(sessionData?.user) && profileLoading);

  const getDashboardPath = useCallback((u = user) => {
    if (!u) return "/login";
    if (u.role === "admin") return "/dashboard/admin";
    if (u.role === "seller") return "/dashboard/seller";
    return "/dashboard/user";
  }, [user]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        refreshProfile: fetchFullProfile,
        logout,
        getDashboardPath,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside an AuthProvider.");
  }
  return ctx;
}
