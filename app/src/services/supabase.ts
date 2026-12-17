import "react-native-url-polyfill/auto";
import { AppState, AppStateStatus, Platform } from "react-native";
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { APP_CONFIG, isSupabaseEnvConfigured } from "../constants/config";
import { secureAuthStorage } from "./secureStorage";

const fallbackUrl = "https://placeholder-unconfigured.supabase.co";
const fallbackKey = "placeholder-anon-key";

export const supabase: SupabaseClient = createClient(
  isSupabaseEnvConfigured() ? APP_CONFIG.supabaseUrl : fallbackUrl,
  isSupabaseEnvConfigured() ? APP_CONFIG.supabaseAnonKey : fallbackKey,
  {
    auth: {
      storage: secureAuthStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: Platform.OS === "web",
    },
  }
);

let appStateListenerRegistered = false;

/**
 * Registers React Native AppState listener once so Supabase automatically
 * refreshes JWT access tokens while the app is in the foreground.
 */
export function registerSupabaseAutoRefresh(): void {
  if (appStateListenerRegistered || !isSupabaseEnvConfigured()) return;
  appStateListenerRegistered = true;

  AppState.addEventListener("change", (nextState: AppStateStatus) => {
    if (nextState === "active") {
      supabase.auth.startAutoRefresh();
    } else {
      supabase.auth.stopAutoRefresh();
    }
  });
}
