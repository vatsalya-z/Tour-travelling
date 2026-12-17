import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { AuthContextValue } from "../types/auth";

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside <AuthProvider>.");
  }
  return ctx;
}
