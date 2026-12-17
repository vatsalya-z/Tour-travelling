import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import { COLORS, FONTS, RADIUS, SHADOWS, SPACING } from "../constants/theme";
import { AppStackParamList } from "../types/navigation";

interface AuthGateViewProps {
  headerTitle?: string;
  title: string;
  subtitle: string;
  compact?: boolean;
  onBeforeNavigate?: () => void;
  onClose?: () => void;
}

export function AuthGateView({
  headerTitle,
  title,
  subtitle,
  compact = false,
  onBeforeNavigate,
  onClose,
}: AuthGateViewProps) {
  const navigation =
    useNavigation<NativeStackNavigationProp<AppStackParamList>>();

  const handleGoToLogin = () => {
    onBeforeNavigate?.();
    navigation.navigate("Login");
  };

  const handleGoToSignup = () => {
    onBeforeNavigate?.();
    navigation.navigate("Signup");
  };

  return (
    <View style={[styles.root, compact && styles.rootCompact]}>
      {headerTitle ? (
        <View style={styles.topHeaderBar}>
          <Text style={styles.topHeaderTitle}>{headerTitle}</Text>
          {onClose ? (
            <Pressable
              onPress={onClose}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Close"
              style={styles.closeBtn}
            >
              <Feather name="x" size={18} color={COLORS.primaryNavy} />
            </Pressable>
          ) : null}
        </View>
      ) : null}

      <View style={[styles.centerBody, compact && styles.centerBodyCompact]}>
        <View style={styles.lockCircle}>
          <Feather name="lock" size={30} color={COLORS.primaryNavy} />
        </View>

        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>

        <Pressable
          onPress={handleGoToLogin}
          accessibilityRole="button"
          accessibilityLabel="Sign in"
          style={({ pressed }) => [
            styles.signInBtn,
            pressed && styles.signInBtnPressed,
          ]}
        >
          <Text style={styles.signInBtnText}>Sign in</Text>
        </Pressable>

        <View style={styles.signupRow}>
          <Text style={styles.signupPrompt}>Don&apos;t have an account?</Text>
          <Pressable onPress={handleGoToSignup} hitSlop={8}>
            <Text style={styles.signupLink}>Sign up</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  rootCompact: {
    flex: 0,
    backgroundColor: COLORS.card,
  },
  topHeaderBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md + 2,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  topHeaderTitle: {
    fontFamily: FONTS.bold,
    fontSize: 21,
    color: COLORS.primaryNavy,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.surfaceSubtle,
    alignItems: "center",
    justifyContent: "center",
  },
  centerBody: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SPACING.xl + 4,
    paddingBottom: SPACING.xxl,
  },
  centerBodyCompact: {
    flex: 0,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.xl + 6,
  },
  lockCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: COLORS.skyBlue,
    borderWidth: 1,
    borderColor: COLORS.skyBlueBorder,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SPACING.lg,
  },
  title: {
    fontFamily: FONTS.bold,
    fontSize: 19,
    color: COLORS.primaryNavy,
    textAlign: "center",
    marginBottom: 8,
  },
  subtitle: {
    fontFamily: FONTS.regular,
    fontSize: 13.5,
    color: COLORS.textMuted,
    textAlign: "center",
    lineHeight: 20,
    marginBottom: SPACING.xl,
  },
  signInBtn: {
    width: "100%",
    height: 50,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.primaryOrange,
    alignItems: "center",
    justifyContent: "center",
    ...(SHADOWS.primaryButton || {}),
  },
  signInBtnPressed: {
    backgroundColor: COLORS.primaryOrangePressed,
  },
  signInBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 15.5,
    color: COLORS.white,
  },
  signupRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: SPACING.md + 2,
  },
  signupPrompt: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.textMuted,
  },
  signupLink: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.primaryNavy,
  },
});
