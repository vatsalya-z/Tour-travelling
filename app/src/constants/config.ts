import * as Linking from "expo-linking";

/**
 * Public runtime configuration for the TourTripHolidays mobile app.
 * Uses Expo's built-in `EXPO_PUBLIC_*` environment variable support.
 * NEVER place `SUPABASE_SERVICE_ROLE_KEY` in mobile configuration.
 */
export const APP_CONFIG = {
  appName: "TourTripHolidays",
  tagline: "Explore India. Discover Happiness.",
  scheme: process.env.EXPO_PUBLIC_APP_SCHEME?.trim() || "tourtripholidays",
  siteUrl:
    process.env.EXPO_PUBLIC_SITE_URL?.trim() || "https://tourtripholidays.com",
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL?.trim() || "",
  supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim() || "",
} as const;

export function isSupabaseEnvConfigured(): boolean {
  return Boolean(
    APP_CONFIG.supabaseUrl &&
      APP_CONFIG.supabaseAnonKey &&
      APP_CONFIG.supabaseUrl.startsWith("https://") &&
      !APP_CONFIG.supabaseUrl.includes("your-project-id")
  );
}

export function getAuthCallbackRedirectUrl(): string {
  return Linking.createURL("auth-callback");
}

export function getPasswordResetRedirectUrl(): string {
  return Linking.createURL("reset-password");
}
