import { Session, User } from "@supabase/supabase-js";
import {
  APP_CONFIG,
  getAuthCallbackRedirectUrl,
  getPasswordResetRedirectUrl,
  isSupabaseEnvConfigured,
} from "../constants/config";
import { AuthActionResult, SignupInput, UserProfile } from "../types/auth";
import { supabase } from "./supabase";

export function formatAuthErrorMessage(rawError: unknown): string {
  const message =
    rawError instanceof Error
      ? rawError.message
      : typeof rawError === "string"
        ? rawError
        : "Something went wrong. Please try again.";

  const lower = message.toLowerCase();

  if (
    lower.includes("invalid login credentials") ||
    lower.includes("invalid_credentials")
  ) {
    return "Incorrect email address or password. Please check your details and try again.";
  }

  if (lower.includes("email not confirmed")) {
    return "Your email address has not been verified yet. Please open the confirmation link sent to your inbox.";
  }

  if (
    lower.includes("user already registered") ||
    lower.includes("already exists")
  ) {
    return "An account with this email already exists. Please sign in instead.";
  }

  if (lower.includes("rate limit") || lower.includes("too many requests")) {
    return "Too many attempts right now. Please wait a minute before trying again.";
  }

  if (
    lower.includes("network request failed") ||
    lower.includes("failed to fetch") ||
    lower.includes("network")
  ) {
    return "Unable to reach the server. Please check your internet connection and try again.";
  }

  return message;
}

function buildFallbackProfileFromUser(user: User): UserProfile {
  const metadata = user.user_metadata || {};
  const fallbackName =
    (typeof metadata.full_name === "string" && metadata.full_name.trim()) ||
    user.email?.split("@")[0] ||
    "Traveler";

  const role =
    metadata.role === "admin" ||
    metadata.role === "customer" ||
    metadata.role === "user"
      ? metadata.role
      : "customer";

  return {
    id: user.id,
    full_name: fallbackName,
    email: user.email || null,
    mobile_number:
      typeof metadata.mobile_number === "string"
        ? metadata.mobile_number
        : null,
    role,
    avatar_url:
      typeof metadata.avatar_url === "string" ? metadata.avatar_url : null,
    created_at: user.created_at || new Date().toISOString(),
  };
}

/**
 * Fetches the authenticated user's profile from existing `public.profiles`.
 * If no profile row exists yet for a newly verified user, attempts a safe
 * non-admin upsert matching the existing schema (`role: 'customer'`).
 */
export async function fetchOrSyncUserProfile(
  user: User
): Promise<UserProfile> {
  if (!isSupabaseEnvConfigured()) {
    return buildFallbackProfileFromUser(user);
  }

  try {
    const { data, error } = await supabase
      .from("profiles")
      .select(
        "id, full_name, email, mobile_number, role, avatar_url, created_at, updated_at"
      )
      .eq("id", user.id)
      .maybeSingle();

    if (!error && data) {
      return data as UserProfile;
    }

    // Attempt safe customer profile creation if row was not created yet
    const fallback = buildFallbackProfileFromUser(user);
    const { data: inserted, error: insertError } = await supabase
      .from("profiles")
      .upsert(
        {
          id: user.id,
          full_name: fallback.full_name,
          email: fallback.email,
          mobile_number: fallback.mobile_number || "",
          role: "customer",
          avatar_url: fallback.avatar_url || "",
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      )
      .select(
        "id, full_name, email, mobile_number, role, avatar_url, created_at, updated_at"
      )
      .maybeSingle();

    if (!insertError && inserted) {
      return inserted as UserProfile;
    }

    return fallback;
  } catch {
    return buildFallbackProfileFromUser(user);
  }
}

export async function signInWithEmail(
  email: string,
  password: string
): Promise<
  AuthActionResult & { session?: Session | null; profile?: UserProfile | null }
> {
  if (!isSupabaseEnvConfigured()) {
    return {
      success: false,
      error:
        "Supabase credentials are missing. Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY in app/.env.",
    };
  }

  const cleanEmail = email.trim().toLowerCase();

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });

    if (error || !data.session || !data.user) {
      return {
        success: false,
        error: formatAuthErrorMessage(error || "Invalid credentials."),
      };
    }

    const profile = await fetchOrSyncUserProfile(data.user);

    return {
      success: true,
      session: data.session,
      profile,
    };
  } catch (err) {
    return {
      success: false,
      error: formatAuthErrorMessage(err),
    };
  }
}

export async function signUpWithEmail({
  fullName,
  email,
  password,
}: SignupInput): Promise<AuthActionResult> {
  if (!isSupabaseEnvConfigured()) {
    return {
      success: false,
      error:
        "Supabase credentials are missing. Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY in app/.env.",
    };
  }

  const cleanName = fullName.trim();
  const cleanEmail = email.trim().toLowerCase();

  try {
    // Prefer website register API (creates confirmed user without needing email verification link)
    const apiBase = APP_CONFIG.siteUrl.includes("localhost")
      ? "https://www.tourtripholidays.com"
      : APP_CONFIG.siteUrl.replace(/\/$/, "");

    try {
      const regRes = await fetch(`${apiBase}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: cleanName,
          email: cleanEmail,
          password,
          role: "customer",
        }),
      });
      const regJson = (await regRes.json().catch(() => ({}))) as {
        success?: boolean;
        error?: string;
        message?: string;
      };

      if (regRes.ok && regJson.success) {
        const { data: loginData, error: loginError } =
          await supabase.auth.signInWithPassword({
            email: cleanEmail,
            password,
          });
        if (!loginError && loginData.session && loginData.user) {
          await fetchOrSyncUserProfile(loginData.user);
          return {
            success: true,
            requiresEmailVerification: false,
            message: "Account created! Redirecting to Home...",
          };
        }
      } else if (regRes.status >= 400 && regRes.status < 500 && regJson.error) {
        return {
          success: false,
          error: regJson.error,
        };
      }
    } catch {
      // Fallback to direct Supabase signup below when API host is unreachable
    }

    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        emailRedirectTo: getAuthCallbackRedirectUrl(),
        data: {
          full_name: cleanName,
          role: "customer",
        },
      },
    });

    if (error) {
      return {
        success: false,
        error: formatAuthErrorMessage(error),
      };
    }

    if (!data.user) {
      return {
        success: false,
        error: "Unable to create your account right now. Please try again.",
      };
    }

    // When email confirmation is enabled (`mailer_autoconfirm: false`), Supabase
    // returns an obfuscated user with `identities: []` for duplicate registrations.
    if (Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      return {
        success: false,
        error: "An account with this email already exists. Please sign in instead.",
      };
    }

    // Case A: Active JWT session issued immediately
    if (data.session) {
      await fetchOrSyncUserProfile(data.user);
      return {
        success: true,
        requiresEmailVerification: false,
        message: "Account created! Signing you into TourTripHolidays...",
      };
    }

    return {
      success: true,
      requiresEmailVerification: true,
      message: "Account created! You can now sign in with your name or email.",
    };
  } catch (err) {
    return {
      success: false,
      error: formatAuthErrorMessage(err),
    };
  }
}

export async function requestPasswordReset(
  email: string
): Promise<AuthActionResult> {
  if (!isSupabaseEnvConfigured()) {
    return {
      success: false,
      error:
        "Supabase credentials are missing. Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY in app/.env.",
    };
  }

  const cleanEmail = email.trim().toLowerCase();

  try {
    const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
      redirectTo: getPasswordResetRedirectUrl(),
    });

    if (error) {
      const lower = error.message.toLowerCase();
      // Only surface rate-limit or network errors; never disclose whether the email exists
      if (
        lower.includes("rate limit") ||
        lower.includes("too many") ||
        lower.includes("network") ||
        lower.includes("fetch")
      ) {
        return {
          success: false,
          error: formatAuthErrorMessage(error),
        };
      }
    }

    return {
      success: true,
      message: `If an account is associated with ${cleanEmail}, password reset instructions have been sent. Please check your inbox and spam folder.`,
    };
  } catch (err) {
    return {
      success: false,
      error: formatAuthErrorMessage(err),
    };
  }
}

export async function signOutCurrentUser(): Promise<void> {
  if (!isSupabaseEnvConfigured()) return;
  try {
    await supabase.auth.signOut();
  } catch (err) {
    console.warn("[authService] Sign out warning:", err);
  }
}

/**
 * Parses deep-link callback URLs (`tourtripholidays://auth-callback#access_token=...`)
 * when a user opens an email confirmation or password recovery link on mobile.
 */
export async function consumeAuthDeepLinkUrl(url: string): Promise<boolean> {
  if (!url || !isSupabaseEnvConfigured()) return false;

  try {
    const hashIndex = url.indexOf("#");
    const queryIndex = url.indexOf("?");

    const fragment = hashIndex >= 0 ? url.slice(hashIndex + 1) : "";
    const query =
      queryIndex >= 0
        ? url.slice(queryIndex + 1, hashIndex >= 0 ? hashIndex : undefined)
        : "";

    const hashParams = new URLSearchParams(fragment);
    const queryParams = new URLSearchParams(query);

    const accessToken =
      hashParams.get("access_token") || queryParams.get("access_token");
    const refreshToken =
      hashParams.get("refresh_token") || queryParams.get("refresh_token");
    const authCode = queryParams.get("code");

    if (accessToken && refreshToken) {
      const { error } = await supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });
      return !error;
    }

    if (authCode) {
      const { error } = await supabase.auth.exchangeCodeForSession(authCode);
      return !error;
    }

    return false;
  } catch {
    return false;
  }
}
