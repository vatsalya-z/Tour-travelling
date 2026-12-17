import React from "react";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { APP_CONFIG } from "../constants/config";
import { COLORS, FONTS, RADIUS, SPACING } from "../constants/theme";

interface TermsCheckboxProps {
  checked: boolean;
  onToggle: () => void;
  error?: string;
  compact?: boolean;
}

export function TermsCheckbox({
  checked,
  onToggle,
  error,
  compact = false,
}: TermsCheckboxProps) {
  const openExternal = (path: string) => {
    Linking.openURL(`${APP_CONFIG.siteUrl}${path}`).catch(() => {});
  };

  return (
    <View style={[styles.wrapper, compact && styles.wrapperCompact]}>
      <Pressable
        onPress={onToggle}
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        accessibilityLabel="Accept Terms and Conditions and Privacy Policy"
        style={styles.row}
      >
        <View
          style={[
            styles.checkbox,
            checked && styles.checkboxChecked,
            Boolean(error) && !checked && styles.checkboxError,
          ]}
        >
          {checked ? (
            <Feather name="check" size={14} color={COLORS.white} />
          ) : null}
        </View>

        <Text style={[styles.text, compact && styles.textCompact]}>
          I agree to the{" "}
          <Text
            style={styles.linkText}
            onPress={() => openExternal("/about")}
          >
            Terms & Conditions
          </Text>{" "}
          and{" "}
          <Text
            style={styles.linkText}
            onPress={() => openExternal("/about")}
          >
            Privacy Policy
          </Text>{" "}
          of TourTripHolidays.
        </Text>
      </Pressable>

      {error ? (
        <View style={styles.errorRow}>
          <Feather name="alert-circle" size={13} color={COLORS.danger} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: SPACING.lg,
  },
  wrapperCompact: {
    marginBottom: 11,
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: 4,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: RADIUS.sm - 2,
    borderWidth: 1.5,
    borderColor: COLORS.borderStrong,
    backgroundColor: COLORS.inputBg,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
    marginTop: 1,
  },
  checkboxChecked: {
    backgroundColor: COLORS.primaryOrange,
    borderColor: COLORS.primaryOrange,
  },
  checkboxError: {
    borderColor: COLORS.danger,
  },
  text: {
    flex: 1,
    fontFamily: FONTS.regular,
    fontSize: 12.5,
    lineHeight: 19,
    color: COLORS.textPrimary,
  },
  textCompact: {
    fontSize: 11.5,
    lineHeight: 16.5,
  },
  linkText: {
    fontFamily: FONTS.semiBold,
    color: COLORS.primaryOrange,
  },
  errorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 4,
    marginLeft: 32,
  },
  errorText: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.danger,
  },
});
