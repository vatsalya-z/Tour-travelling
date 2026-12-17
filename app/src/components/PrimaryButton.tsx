import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { COLORS, FONTS, RADIUS, SHADOWS, SPACING } from "../constants/theme";

type ButtonVariant = "primary" | "navy" | "outline";

interface PrimaryButtonProps {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: ButtonVariant;
  iconName?: keyof typeof Feather.glyphMap;
  compact?: boolean;
  style?: ViewStyle;
}

export function PrimaryButton({
  title,
  onPress,
  loading = false,
  disabled = false,
  variant = "primary",
  iconName,
  compact = false,
  style,
}: PrimaryButtonProps) {
  const isDisabled = disabled || loading;

  const textColor =
    variant === "outline" ? COLORS.primaryNavy : COLORS.white;

  return (
    <Pressable
      onPress={() => {
        if (!isDisabled) {
          onPress();
        }
      }}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [
        styles.base,
        compact && styles.baseCompact,
        variant === "primary" && styles.primary,
        variant === "primary" && pressed && !isDisabled && styles.primaryPressed,
        variant === "navy" && styles.navy,
        variant === "navy" && pressed && !isDisabled && styles.navyPressed,
        variant === "outline" && styles.outline,
        variant === "outline" && pressed && !isDisabled && styles.outlinePressed,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <View style={styles.contentRow}>
          <ActivityIndicator size="small" color={textColor} />
          <Text style={[styles.label, { color: textColor }]}>Please wait...</Text>
        </View>
      ) : (
        <View style={styles.contentRow}>
          <Text
            style={[
              styles.label,
              compact && styles.labelCompact,
              { color: textColor },
            ]}
          >
            {title}
          </Text>
          {iconName ? (
            <Feather
              name={iconName}
              size={compact ? 15 : 17}
              color={textColor}
            />
          ) : null}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  baseCompact: {
    minHeight: 45,
    borderRadius: 10,
    paddingHorizontal: SPACING.base,
  },
  primary: {
    backgroundColor: COLORS.primaryOrange,
    ...(SHADOWS.primaryButton || {}),
  },
  primaryPressed: {
    backgroundColor: COLORS.primaryOrangePressed,
    transform: [{ scale: 0.99 }],
  },
  navy: {
    backgroundColor: COLORS.primaryNavy,
  },
  navyPressed: {
    backgroundColor: COLORS.secondaryNavy,
    transform: [{ scale: 0.99 }],
  },
  outline: {
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.skyBlueBorder,
  },
  outlinePressed: {
    backgroundColor: COLORS.skyBlue,
  },
  disabled: {
    opacity: 0.65,
  },
  contentRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.sm,
  },
  label: {
    fontFamily: FONTS.bold,
    fontSize: 15,
    letterSpacing: 0.2,
  },
  labelCompact: {
    fontSize: 14,
  },
});
