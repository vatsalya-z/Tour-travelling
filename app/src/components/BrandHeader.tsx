import React from "react";
import {
  Image,
  ImageSourcePropType,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { PUBLIC_IMAGES } from "../constants/publicImages";
import { COLORS, FONTS, RADIUS, SHADOWS, SPACING } from "../constants/theme";

interface BrandHeaderProps {
  badgeText?: string;
  title: string;
  subtitle: string;
  onBack?: () => void;
  compact?: boolean;
  backgroundImage?: ImageSourcePropType;
  /**
   * "inline" renders a compact centered logo + heading/subtitle directly inside
   * a form card (when the travel photo is already placed behind the form).
   * "banner" renders the top scenic banner with centered logo below it.
   */
  variant?: "inline" | "banner";
  embeddedInCard?: boolean;
}

export function BrandHeader({
  badgeText,
  title,
  subtitle,
  onBack,
  compact = false,
  backgroundImage = PUBLIC_IMAGES.authBanner,
  variant = "banner",
  embeddedInCard = false,
}: BrandHeaderProps) {
  if (embeddedInCard || variant === "inline") {
    return (
      <View style={styles.inlineContainer}>
        <View style={styles.inlineLogoRow}>
          {onBack ? (
            <Pressable
              onPress={onBack}
              accessibilityRole="button"
              accessibilityLabel="Go back"
              hitSlop={10}
              style={({ pressed }) => [
                styles.inlineBackBtn,
                pressed && styles.backButtonPressed,
              ]}
            >
              <Feather name="arrow-left" size={18} color={COLORS.primaryNavy} />
            </Pressable>
          ) : null}

          <Image
            source={require("../../assets/brand-logo.png")}
            style={styles.inlineLogoImage}
            resizeMode="contain"
            accessibilityLabel="TourTripHolidays Logo"
          />
        </View>

        <Text style={styles.inlineTitle}>{title}</Text>
        <Text style={styles.inlineSubtitle}>{subtitle}</Text>
      </View>
    );
  }

  return (
    <View style={styles.wrapper}>
      <View
        style={[
          styles.bannerWrapper,
          compact && styles.bannerWrapperCompact,
        ]}
      >
        <Image
          source={backgroundImage}
          resizeMode="cover"
          style={styles.bannerPhoto}
        />

        {onBack ? (
          <Pressable
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            hitSlop={10}
            style={({ pressed }) => [
              styles.backButton,
              pressed && styles.backButtonPressed,
            ]}
          >
            <Feather name="arrow-left" size={20} color={COLORS.primaryNavy} />
          </Pressable>
        ) : null}
      </View>

      <View style={styles.headerContent}>
        <View style={styles.logoCard}>
          <Image
            source={require("../../assets/brand-logo.png")}
            style={styles.logoImage}
            resizeMode="contain"
            accessibilityLabel="TourTripHolidays Logo"
          />
        </View>

        {badgeText ? (
          <View style={styles.badgePill}>
            <View style={styles.badgeDot} />
            <Text style={styles.badgeText}>{badgeText}</Text>
          </View>
        ) : null}

        <Text style={[styles.title, compact && styles.titleCompact]}>
          {title}
        </Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  /* Compact Inline Mode (used inside Auth cards over full-screen photo) */
  inlineContainer: {
    alignItems: "center",
    marginBottom: SPACING.md,
  },
  inlineLogoRow: {
    width: "100%",
    minHeight: 40,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  inlineBackBtn: {
    position: "absolute",
    left: 0,
    top: 2,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.surfaceSubtle,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  inlineLogoImage: {
    width: 148,
    height: 38,
  },
  inlineTitle: {
    fontFamily: FONTS.bold,
    fontSize: 20,
    lineHeight: 26,
    color: COLORS.primaryNavy,
    textAlign: "center",
    marginTop: 6,
  },
  inlineSubtitle: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.textMuted,
    textAlign: "center",
    marginTop: 2,
  },

  /* Banner Mode (used on Profile tab) */
  wrapper: {
    backgroundColor: COLORS.background,
  },
  bannerWrapper: {
    width: "100%",
    height: 180,
    borderBottomLeftRadius: RADIUS.xxl + 4,
    borderBottomRightRadius: RADIUS.xxl + 4,
    overflow: "hidden",
    backgroundColor: COLORS.surfaceSubtle,
    position: "relative",
  },
  bannerWrapperCompact: {
    height: 156,
  },
  bannerPhoto: {
    width: "100%",
    height: "100%",
  },
  backButton: {
    position: "absolute",
    top: SPACING.md,
    left: SPACING.base,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(255, 255, 255, 0.94)",
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
    ...(SHADOWS.card || {}),
  },
  backButtonPressed: {
    opacity: 0.82,
  },
  headerContent: {
    alignItems: "center",
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.md,
  },
  logoCard: {
    marginTop: -26,
    backgroundColor: COLORS.white,
    paddingHorizontal: SPACING.base,
    paddingVertical: 7,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.skyBlueBorder,
    alignItems: "center",
    justifyContent: "center",
    ...(SHADOWS.card || {}),
  },
  logoImage: {
    width: 152,
    height: 38,
  },
  badgePill: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: COLORS.skyBlue,
    borderWidth: 1,
    borderColor: COLORS.skyBlueBorder,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
    marginTop: SPACING.sm,
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.primaryOrange,
  },
  badgeText: {
    fontFamily: FONTS.semiBold,
    fontSize: 10,
    letterSpacing: 0.8,
    color: COLORS.primaryNavy,
  },
  title: {
    fontFamily: FONTS.bold,
    fontSize: 22,
    lineHeight: 28,
    color: COLORS.primaryNavy,
    textAlign: "center",
    marginTop: SPACING.xs,
  },
  titleCompact: {
    fontSize: 20,
    lineHeight: 26,
  },
  subtitle: {
    fontFamily: FONTS.regular,
    fontSize: 12.5,
    lineHeight: 18,
    color: COLORS.textMuted,
    textAlign: "center",
    marginTop: 3,
  },
});
