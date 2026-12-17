import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { COLORS, FONTS, RADIUS, SPACING } from "../constants/theme";

type BannerTone = "error" | "success" | "info" | "warning";

interface StatusBannerProps {
  tone: BannerTone;
  message: string;
  title?: string;
}

export function StatusBanner({ tone, message, title }: StatusBannerProps) {
  const config = {
    error: {
      bg: COLORS.dangerBg,
      border: COLORS.dangerBorder,
      text: "#991B1B",
      iconColor: COLORS.danger,
      icon: "alert-circle" as const,
    },
    success: {
      bg: COLORS.successBg,
      border: COLORS.successBorder,
      text: "#065F46",
      iconColor: COLORS.success,
      icon: "check-circle" as const,
    },
    warning: {
      bg: COLORS.warningBg,
      border: COLORS.warningBorder,
      text: "#92400E",
      iconColor: COLORS.warning,
      icon: "alert-triangle" as const,
    },
    info: {
      bg: COLORS.skyBlue,
      border: COLORS.skyBlueBorder,
      text: COLORS.primaryNavy,
      iconColor: COLORS.primaryOrange,
      icon: "info" as const,
    },
  }[tone];

  return (
    <View
      accessibilityRole="alert"
      style={[
        styles.banner,
        {
          backgroundColor: config.bg,
          borderColor: config.border,
        },
      ]}
    >
      <Feather
        name={config.icon}
        size={18}
        color={config.iconColor}
        style={styles.icon}
      />
      <View style={styles.textWrap}>
        {title ? (
          <Text style={[styles.title, { color: config.text }]}>{title}</Text>
        ) : null}
        <Text style={[styles.message, { color: config.text }]}>{message}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: "row",
    alignItems: "flex-start",
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 11,
    marginBottom: SPACING.base,
  },
  icon: {
    marginTop: 1,
    marginRight: 10,
  },
  textWrap: {
    flex: 1,
  },
  title: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    marginBottom: 2,
  },
  message: {
    fontFamily: FONTS.medium,
    fontSize: 12.5,
    lineHeight: 18,
  },
});
