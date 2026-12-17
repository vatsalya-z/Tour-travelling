import React, { forwardRef, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { COLORS, FONTS, RADIUS, SPACING } from "../constants/theme";

interface AppTextInputProps extends TextInputProps {
  label: string;
  iconName: keyof typeof Feather.glyphMap;
  error?: string;
  helperText?: string;
  isPassword?: boolean;
  compact?: boolean;
  rightLabelAction?: {
    label: string;
    onPress: () => void;
  };
}

export type AppTextInputRef = React.ComponentRef<typeof TextInput>;

export const AppTextInput = forwardRef<AppTextInputRef, AppTextInputProps>(
  function AppTextInput(
    {
      label,
      iconName,
      error,
      helperText,
      isPassword = false,
      compact = false,
      rightLabelAction,
      onFocus,
      onBlur,
      editable = true,
      ...rest
    },
    ref
  ) {
    const [isFocused, setIsFocused] = useState(false);
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);

    const hasError = Boolean(error);

    return (
      <View style={[styles.fieldGroup, compact && styles.fieldGroupCompact]}>
        <View style={[styles.labelRow, compact && styles.labelRowCompact]}>
          <Text style={[styles.label, compact && styles.labelCompact]}>{label}</Text>
          {rightLabelAction ? (
            <Pressable
              onPress={rightLabelAction.onPress}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={rightLabelAction.label}
            >
              <Text style={styles.rightActionText}>
                {rightLabelAction.label}
              </Text>
            </Pressable>
          ) : null}
        </View>

        <View
          style={[
            styles.inputShell,
            compact && styles.inputShellCompact,
            isFocused && styles.inputShellFocused,
            hasError && styles.inputShellError,
            !editable && styles.inputShellDisabled,
          ]}
        >
          <Feather
            name={iconName}
            size={compact ? 16 : 18}
            color={
              hasError
                ? COLORS.danger
                : isFocused
                  ? COLORS.primaryOrange
                  : COLORS.textMuted
            }
            style={styles.leadingIcon}
          />

          <TextInput
            ref={ref}
            editable={editable}
            placeholderTextColor={COLORS.textPlaceholder}
            secureTextEntry={isPassword && !isPasswordVisible}
            onFocus={(e) => {
              setIsFocused(true);
              onFocus?.(e);
            }}
            onBlur={(e) => {
              setIsFocused(false);
              onBlur?.(e);
            }}
            style={[styles.input, compact && styles.inputCompact]}
            {...rest}
          />

          {isPassword ? (
            <Pressable
              onPress={() => setIsPasswordVisible((prev) => !prev)}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={
                isPasswordVisible ? "Hide password" : "Show password"
              }
              style={styles.eyeButton}
            >
              <Feather
                name={isPasswordVisible ? "eye-off" : "eye"}
                size={18}
                color={COLORS.textMuted}
              />
            </Pressable>
          ) : null}
        </View>

        {hasError ? (
          <View style={styles.errorRow}>
            <Feather name="alert-circle" size={13} color={COLORS.danger} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : helperText ? (
          <Text style={styles.helperText}>{helperText}</Text>
        ) : null}
      </View>
    );
  }
);

const styles = StyleSheet.create({
  fieldGroup: {
    marginBottom: SPACING.base,
  },
  fieldGroupCompact: {
    marginBottom: 10,
  },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  labelRowCompact: {
    marginBottom: 3,
  },
  label: {
    fontFamily: FONTS.semiBold,
    fontSize: 13,
    color: COLORS.primaryNavy,
  },
  labelCompact: {
    fontSize: 12,
  },
  rightActionText: {
    fontFamily: FONTS.semiBold,
    fontSize: 12,
    color: COLORS.primaryOrange,
  },
  inputShell: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 52,
    backgroundColor: COLORS.inputBg,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
  },
  inputShellCompact: {
    minHeight: 44,
    borderRadius: 10,
    paddingHorizontal: 11,
  },
  inputShellFocused: {
    backgroundColor: COLORS.inputBgFocused,
    borderColor: COLORS.primaryOrange,
  },
  inputShellError: {
    backgroundColor: COLORS.white,
    borderColor: COLORS.danger,
  },
  inputShellDisabled: {
    opacity: 0.65,
  },
  leadingIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontFamily: FONTS.medium,
    fontSize: 14,
    color: COLORS.navyText,
    paddingVertical: 12,
  },
  inputCompact: {
    fontSize: 13.5,
    paddingVertical: 8,
  },
  eyeButton: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 4,
  },
  errorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 5,
  },
  errorText: {
    flex: 1,
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.danger,
  },
  helperText: {
    fontFamily: FONTS.regular,
    fontSize: 11.5,
    color: COLORS.textMuted,
    marginTop: 5,
  },
});
