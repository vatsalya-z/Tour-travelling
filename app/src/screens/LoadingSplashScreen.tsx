import React from "react";
import { ActivityIndicator, Image, StyleSheet, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { COLORS, FONTS, RADIUS, SPACING } from "../constants/theme";

interface LoadingSplashScreenProps {
  fontReady?: boolean;
  message?: string;
}

export function LoadingSplashScreen({
  fontReady = true,
  message = "Explore India. Discover Happiness.",
}: LoadingSplashScreenProps) {
  const mediumFont = fontReady ? FONTS.medium : FONTS.fallback;
  const semiBoldFont = fontReady ? FONTS.semiBold : FONTS.fallback;

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      <View style={styles.topAccentBar} />

      <View style={styles.centerContent}>
        <Image
          source={require("../../assets/brand-logo.png")}
          style={styles.logo}
          resizeMode="contain"
          accessibilityLabel="TourTripHolidays Logo"
        />

        <View style={styles.badgePill}>
          <View style={styles.badgeDot} />
          <Text style={[styles.badgeText, { fontFamily: semiBoldFont }]}>
            ALL 28 STATES OF INDIA
          </Text>
        </View>

        <Text style={[styles.tagline, { fontFamily: mediumFont }]}>
          {message}
        </Text>
      </View>

      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color={COLORS.primaryOrange} />
        <Text style={[styles.loadingLabel, { fontFamily: mediumFont }]}>
          Loading your travel companion...
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.xxl + 10,
  },
  topAccentBar: {
    width: "120%",
    height: 6,
    backgroundColor: COLORS.primaryNavy,
  },
  centerContent: {
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },
  logo: {
    width: 248,
    height: 76,
    marginBottom: SPACING.md,
  },
  badgePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.skyBlue,
    borderWidth: 1,
    borderColor: COLORS.skyBlueBorder,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
    marginBottom: SPACING.sm,
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.primaryOrange,
  },
  badgeText: {
    fontSize: 10.5,
    letterSpacing: 0.9,
    color: COLORS.primaryNavy,
  },
  tagline: {
    fontSize: 13.5,
    color: COLORS.textMuted,
    textAlign: "center",
  },
  footerLoader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  loadingLabel: {
    fontSize: 12.5,
    color: COLORS.textMuted,
  },
});
