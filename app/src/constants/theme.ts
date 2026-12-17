import { Platform } from "react-native";

/**
 * TourTripHolidays Mobile Design System
 * Extracted directly from the existing TourTripHolidays website (`apps/web/app/globals.css`).
 */
export const COLORS = {
  // Brand Core
  primaryNavy: "#082B50",
  secondaryNavy: "#123F68",
  primaryOrange: "#F15A24",
  primaryOrangePressed: "#D94815",
  accentOrange: "#F04B16",
  skyBlue: "#EAF6FC",
  skyBlueBorder: "#DCEAF3",

  // Surfaces
  background: "#F5F8FC",
  surfaceSubtle: "#F8FAFC",
  card: "#FFFFFF",
  inputBg: "#F8FAFC",
  inputBgFocused: "#FFFFFF",

  // Typography
  navyText: "#10264A",
  textPrimary: "#172B4D",
  textMuted: "#64748B",
  textPlaceholder: "#94A3B8",
  white: "#FFFFFF",

  // Borders & Dividers
  border: "#E5EAF1",
  borderStrong: "#CBD5E1",

  // Semantic Feedback
  success: "#16A36A",
  successBg: "#ECFDF5",
  successBorder: "#A7F3D0",
  warning: "#E99A24",
  warningBg: "#FFFBEB",
  warningBorder: "#FDE68A",
  danger: "#DC4444",
  dangerBg: "#FEF2F2",
  dangerBorder: "#FECACA",
} as const;

export const FONTS = {
  regular: "Poppins_400Regular",
  medium: "Poppins_500Medium",
  semiBold: "Poppins_600SemiBold",
  bold: "Poppins_700Bold",
  fallback: Platform.select({
    ios: "System",
    android: "sans-serif",
    default: "System",
  }),
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
} as const;

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  pill: 999,
} as const;

export const SHADOWS = {
  card: Platform.select({
    ios: {
      shadowColor: "#082B50",
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.08,
      shadowRadius: 20,
    },
    android: {
      elevation: 4,
    },
    default: {
      shadowColor: "#082B50",
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.08,
      shadowRadius: 20,
    },
  }),
  primaryButton: Platform.select({
    ios: {
      shadowColor: "#F15A24",
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.28,
      shadowRadius: 12,
    },
    android: {
      elevation: 3,
    },
    default: {
      shadowColor: "#F15A24",
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.28,
      shadowRadius: 12,
    },
  }),
} as const;
