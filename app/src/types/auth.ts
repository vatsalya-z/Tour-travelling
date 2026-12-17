import { Session, User } from "@supabase/supabase-js";

export type UserRole =
  | "admin"
  | "user"
  | "customer"
  | "super_admin"
  | "ADMIN"
  | "SUPER_ADMIN";

/**
 * Mirrors existing `public.profiles` schema in Supabase (`supabase/schema.sql`).
 */
export interface UserProfile {
  id: string;
  full_name: string | null;
  email: string | null;
  mobile_number: string | null;
  role: UserRole;
  avatar_url: string | null;
  created_at: string;
  updated_at?: string;
}

export interface AuthActionResult {
  success: boolean;
  error?: string;
  requiresEmailVerification?: boolean;
  message?: string;
}

export interface SignupInput {
  fullName: string;
  email: string;
  password: string;
}

export interface AuthContextValue {
  user: User | null;
  session: Session | null;
  profile: UserProfile | null;
  isAuthenticated: boolean;
  isGuestMode: boolean;
  canAccessApp: boolean;
  isRestoringSession: boolean;
  isConfigured: boolean;
  signIn: (emailOrName: string, password: string) => Promise<AuthActionResult>;
  signInAsDefaultGuest: (customName?: string) => Promise<void>;
  signUp: (input: SignupInput) => Promise<AuthActionResult>;
  sendPasswordReset: (email: string) => Promise<AuthActionResult>;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
}
