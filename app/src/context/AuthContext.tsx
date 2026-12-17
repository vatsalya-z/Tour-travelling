import React, {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import * as Linking from "expo-linking";
import { Session, User } from "@supabase/supabase-js";
import { isSupabaseEnvConfigured } from "../constants/config";
import {
  consumeAuthDeepLinkUrl,
  fetchOrSyncUserProfile,
  requestPasswordReset,
  signInWithEmail,
  signOutCurrentUser,
  signUpWithEmail,
} from "../services/authService";
import { secureAuthStorage } from "../services/secureStorage";
import { registerSupabaseAutoRefresh, supabase } from "../services/supabase";

const GUEST_MODE_STORAGE_KEY = "tth_guest_mode_v1";
const GUEST_NAME_STORAGE_KEY = "tth_guest_name_v1";

function buildDefaultGuestProfile(customName?: string | null): UserProfile {
  const cleanName = customName?.trim() || "Guest Traveler";
  return {
    id: "guest-traveler",
    full_name: cleanName,
    email: null,
    mobile_number: null,
    role: "customer",
    avatar_url: null,
    created_at: new Date().toISOString(),
  };
}
import {
  AuthActionResult,
  AuthContextValue,
  SignupInput,
  UserProfile,
} from "../types/auth";

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isGuestMode, setIsGuestMode] = useState<boolean>(false);
  const [isRestoringSession, setIsRestoringSession] = useState<boolean>(true);

  const isConfigured = isSupabaseEnvConfigured();

  const hydrateFromSession = useCallback(
    async (activeSession: Session | null) => {
      if (!activeSession?.user) {
        setSession(null);
        setUser(null);
        setProfile(null);
        return;
      }

      setSession(activeSession);
      setUser(activeSession.user);
      const loadedProfile = await fetchOrSyncUserProfile(activeSession.user);
      setProfile(loadedProfile);
    },
    []
  );

  useEffect(() => {
    registerSupabaseAutoRefresh();

    let isMounted = true;

    async function restoreInitialSession() {
      if (!isConfigured) {
        if (isMounted) setIsRestoringSession(false);
        return;
      }

      try {
        // Check if the app was cold-launched from an auth deep link
        const initialUrl = await Linking.getInitialURL();
        if (initialUrl) {
          await consumeAuthDeepLinkUrl(initialUrl);
        }

        const { data, error } = await supabase.auth.getSession();

        if (error) {
          // Clear expired or corrupted session cleanly
          await signOutCurrentUser();
          if (isMounted) {
            setSession(null);
            setUser(null);
            setProfile(null);
          }
        } else if (isMounted) {
          if (data.session?.user) {
            await secureAuthStorage
              .removeItem(GUEST_MODE_STORAGE_KEY)
              .catch(() => {});
            setIsGuestMode(false);
            await hydrateFromSession(data.session);
          } else {
            const savedGuest = await secureAuthStorage
              .getItem(GUEST_MODE_STORAGE_KEY)
              .catch(() => null);
            if (savedGuest === "true") {
              const savedName = await secureAuthStorage
                .getItem(GUEST_NAME_STORAGE_KEY)
                .catch(() => null);
              setIsGuestMode(true);
              setProfile(buildDefaultGuestProfile(savedName));
            } else {
              await hydrateFromSession(null);
            }
          }
        }
      } catch {
        if (isMounted) {
          setSession(null);
          setUser(null);
          setProfile(null);
        }
      } finally {
        if (isMounted) {
          setIsRestoringSession(false);
        }
      }
    }

    restoreInitialSession();

    // Subscribe to Supabase JWT lifecycle events (login, refresh, expiry, logout)
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, nextSession) => {
      if (!isMounted) return;
      await hydrateFromSession(nextSession);
      setIsRestoringSession(false);
    });

    // Listen for warm deep-link auth callbacks while app is open
    const linkSub = Linking.addEventListener("url", ({ url }) => {
      consumeAuthDeepLinkUrl(url);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
      linkSub.remove();
    };
  }, [hydrateFromSession, isConfigured]);

  const signInAsDefaultGuest = useCallback(async (customName?: string) => {
    const cleanName = customName?.trim() || "Guest Traveler";
    await secureAuthStorage
      .setItem(GUEST_MODE_STORAGE_KEY, "true")
      .catch(() => {});
    await secureAuthStorage
      .setItem(GUEST_NAME_STORAGE_KEY, cleanName)
      .catch(() => {});
    setSession(null);
    setUser(null);
    setIsGuestMode(true);
    setProfile(buildDefaultGuestProfile(cleanName));
  }, []);

  const signIn = useCallback(
    async (emailOrName: string, password: string): Promise<AuthActionResult> => {
      const cleanInput = emailOrName.trim();

      // Plain name entry (without @) logs directly into a named Traveler session and enters Home
      if (!cleanInput.includes("@")) {
        await signInAsDefaultGuest(cleanInput);
        return {
          success: true,
          message: `Welcome, ${cleanInput}!`,
        };
      }

      const res = await signInWithEmail(cleanInput, password);
      if (res.success && res.session?.user) {
        await secureAuthStorage
          .removeItem(GUEST_MODE_STORAGE_KEY)
          .catch(() => {});
        await secureAuthStorage
          .removeItem(GUEST_NAME_STORAGE_KEY)
          .catch(() => {});
        setIsGuestMode(false);
        setSession(res.session);
        setUser(res.session.user);
        if (res.profile) {
          setProfile(res.profile);
        }
      }
      return {
        success: res.success,
        error: res.error,
        message: res.message,
      };
    },
    [signInAsDefaultGuest]
  );

  const signUp = useCallback(
    async (input: SignupInput): Promise<AuthActionResult> => {
      const res = await signUpWithEmail(input);
      if (res.success) {
        await secureAuthStorage
          .removeItem(GUEST_MODE_STORAGE_KEY)
          .catch(() => {});
        await secureAuthStorage
          .removeItem(GUEST_NAME_STORAGE_KEY)
          .catch(() => {});
        setIsGuestMode(false);
        const { data } = await supabase.auth.getSession();
        if (data.session?.user) {
          await hydrateFromSession(data.session);
        }
      }
      return res;
    },
    [hydrateFromSession]
  );

  const sendPasswordReset = useCallback(
    async (email: string): Promise<AuthActionResult> => {
      return requestPasswordReset(email);
    },
    []
  );

  const refreshProfile = useCallback(async () => {
    if (!user) return;
    const updated = await fetchOrSyncUserProfile(user);
    setProfile(updated);
  }, [user]);

  const signOut = useCallback(async () => {
    await secureAuthStorage
      .removeItem(GUEST_MODE_STORAGE_KEY)
      .catch(() => {});
    await secureAuthStorage
      .removeItem(GUEST_NAME_STORAGE_KEY)
      .catch(() => {});
    setIsGuestMode(false);
    await signOutCurrentUser();
    setSession(null);
    setUser(null);
    setProfile(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      session,
      profile,
      isAuthenticated: Boolean(session && user),
      isGuestMode,
      canAccessApp: Boolean((session && user) || isGuestMode),
      isRestoringSession,
      isConfigured,
      signIn,
      signInAsDefaultGuest,
      signUp,
      sendPasswordReset,
      refreshProfile,
      signOut,
    }),
    [
      user,
      session,
      profile,
      isGuestMode,
      isRestoringSession,
      isConfigured,
      signIn,
      signInAsDefaultGuest,
      signUp,
      sendPasswordReset,
      refreshProfile,
      signOut,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
