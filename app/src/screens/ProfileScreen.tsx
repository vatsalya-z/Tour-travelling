import React, { useState } from "react";
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Feather, Ionicons } from "@expo/vector-icons";
import { AuthGateView } from "../components/AuthGateView";
import { BrandHeader } from "../components/BrandHeader";
import { PrimaryButton } from "../components/PrimaryButton";
import { QuickEnquiryModal } from "../components/QuickEnquiryModal";
import { PUBLIC_IMAGES } from "../constants/publicImages";
import { COLORS, FONTS, RADIUS, SHADOWS, SPACING } from "../constants/theme";
import { useCatalog } from "../context/CatalogContext";
import { useWishlist } from "../context/WishlistContext";
import { useAuth } from "../hooks/useAuth";
import { MainTabKey } from "../types/navigation";

interface ProfileScreenProps {
  onSwitchTab: (tab: MainTabKey) => void;
}

export function ProfileScreen({ onSwitchTab }: ProfileScreenProps) {
  const { user, profile, session, isGuestMode, canAccessApp, signOut } = useAuth();
  const { tours, destinations } = useCatalog();
  const { savedIds } = useWishlist();

  const [isSigningOut, setIsSigningOut] = useState(false);
  const [enquiryVisible, setEnquiryVisible] = useState(false);

  if (!canAccessApp) {
    return (
      <AuthGateView
        headerTitle="My Account"
        title="Sign in to view your account"
        subtitle="Manage your profile, saved holiday packages, and trip enquiries."
      />
    );
  }

  const displayName =
    profile?.full_name?.trim() ||
    (typeof user?.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name.trim()
      : "") ||
    user?.email?.split("@")[0] ||
    "Traveler";

  const displayEmail = isGuestMode
    ? "Guest Explorer Mode · Browse Holidays"
    : profile?.email || user?.email || "—";
  const displayRole = isGuestMode
    ? "GUEST"
    : (profile?.role || "customer").toUpperCase();
  const initialLetter = displayName.charAt(0).toUpperCase() || "T";

  const handleLogout = async () => {
    if (isSigningOut) return;
    setIsSigningOut(true);
    try {
      await signOut();
    } finally {
      setIsSigningOut(false);
    }
  };

  const handleWhatsAppSupport = () => {
    const text = encodeURIComponent(
      `Hi TourTripHolidays, I need assistance planning a domestic trip (Account: ${displayEmail}).`
    );
    Linking.openURL(`https://wa.me/919876543210?text=${text}`).catch(() => {});
  };

  const handlePhoneSupport = () => {
    Linking.openURL("tel:+919876543210").catch(() => {});
  };

  return (
    <>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Scenic Brand Header with Why-Choose Travel Banner */}
        <BrandHeader
          compact
          backgroundImage={PUBLIC_IMAGES.whyChoose}
          badgeText={
            isGuestMode
              ? "DEFAULT EXPLORER · GUEST MODE"
              : "TRAVELER ACCOUNT · VERIFIED JWT"
          }
          title={`Namaste, ${displayName}`}
          subtitle="Manage your holiday preferences, saved packages, and instant 24/7 travel concierge support."
        />

        <View style={styles.bodyWrapper}>
          {/* Traveler Summary Card */}
          <View style={styles.card}>
            <View style={styles.profileRow}>
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarText}>{initialLetter}</Text>
              </View>
              <View style={styles.profileMeta}>
                <Text style={styles.profileName} numberOfLines={1}>
                  {displayName}
                </Text>
                <Text style={styles.profileEmail} numberOfLines={1}>
                  {displayEmail}
                </Text>
              </View>
              <View style={styles.roleBadge}>
                <Text style={styles.roleBadgeText}>{displayRole}</Text>
              </View>
            </View>

            {/* Mini Activity Stats */}
            <View style={styles.statsStrip}>
              <Pressable
                onPress={() => onSwitchTab("Saved")}
                style={styles.statCell}
              >
                <Text style={styles.statValue}>{savedIds.length}</Text>
                <Text style={styles.statLabel}>Saved Trips</Text>
              </Pressable>
              <View style={styles.statDivider} />
              <Pressable
                onPress={() => onSwitchTab("Packages")}
                style={styles.statCell}
              >
                <Text style={styles.statValue}>{tours.length}</Text>
                <Text style={styles.statLabel}>Live Packages</Text>
              </Pressable>
              <View style={styles.statDivider} />
              <Pressable
                onPress={() => onSwitchTab("Home")}
                style={styles.statCell}
              >
                <Text style={styles.statValue}>{destinations.length}</Text>
                <Text style={styles.statLabel}>Destinations</Text>
              </Pressable>
            </View>
          </View>

          {/* StayPattern-Style Quick Services & Travel Concierge Menu */}
          <View style={styles.sectionCard}>
            <Text style={styles.sectionHeading}>Travel Services & Support</Text>

            <Pressable
              onPress={() => setEnquiryVisible(true)}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.menuRow,
                pressed && styles.menuRowPressed,
              ]}
            >
              <View
                style={[
                  styles.menuIconBox,
                  { backgroundColor: "#FFF3ED", borderColor: "#FED7AA" },
                ]}
              >
                <Feather
                  name="compass"
                  size={17}
                  color={COLORS.primaryOrange}
                />
              </View>
              <View style={styles.menuTextCol}>
                <Text style={styles.menuTitle}>Request Custom Travel Plan</Text>
                <Text style={styles.menuSubtitle}>
                  Tailor hotels, dates & private cab itinerary
                </Text>
              </View>
              <Feather
                name="chevron-right"
                size={18}
                color={COLORS.textMuted}
              />
            </Pressable>

            <View style={styles.rowDivider} />

            <Pressable
              onPress={() => onSwitchTab("Saved")}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.menuRow,
                pressed && styles.menuRowPressed,
              ]}
            >
              <View
                style={[
                  styles.menuIconBox,
                  { backgroundColor: COLORS.skyBlue, borderColor: COLORS.skyBlueBorder },
                ]}
              >
                <Ionicons
                  name="heart-outline"
                  size={18}
                  color={COLORS.primaryNavy}
                />
              </View>
              <View style={styles.menuTextCol}>
                <Text style={styles.menuTitle}>Saved Holiday Wishlist</Text>
                <Text style={styles.menuSubtitle}>
                  View your shortlisted tour packages
                </Text>
              </View>
              <View style={styles.menuRightGroup}>
                {savedIds.length > 0 && (
                  <View style={styles.inlineCountPill}>
                    <Text style={styles.inlineCountText}>{savedIds.length}</Text>
                  </View>
                )}
                <Feather
                  name="chevron-right"
                  size={18}
                  color={COLORS.textMuted}
                />
              </View>
            </Pressable>

            <View style={styles.rowDivider} />

            <Pressable
              onPress={handleWhatsAppSupport}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.menuRow,
                pressed && styles.menuRowPressed,
              ]}
            >
              <View
                style={[
                  styles.menuIconBox,
                  {
                    backgroundColor: COLORS.successBg,
                    borderColor: COLORS.successBorder,
                  },
                ]}
              >
                <Ionicons
                  name="logo-whatsapp"
                  size={18}
                  color={COLORS.success}
                />
              </View>
              <View style={styles.menuTextCol}>
                <Text style={styles.menuTitle}>24/7 WhatsApp Travel Desk</Text>
                <Text style={styles.menuSubtitle}>
                  Chat instantly with a TourTripHolidays expert
                </Text>
              </View>
              <Feather
                name="external-link"
                size={16}
                color={COLORS.textMuted}
              />
            </Pressable>

            <View style={styles.rowDivider} />

            <Pressable
              onPress={handlePhoneSupport}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.menuRow,
                pressed && styles.menuRowPressed,
              ]}
            >
              <View style={styles.menuIconBox}>
                <Feather
                  name="phone-call"
                  size={16}
                  color={COLORS.primaryNavy}
                />
              </View>
              <View style={styles.menuTextCol}>
                <Text style={styles.menuTitle}>Call Holiday Specialist</Text>
                <Text style={styles.menuSubtitle}>
                  Direct phone assistance for bookings & quotes
                </Text>
              </View>
              <Feather
                name="chevron-right"
                size={18}
                color={COLORS.textMuted}
              />
            </Pressable>
          </View>

          {/* Session & Security Details Card */}
          <View style={styles.sectionCard}>
            <Text style={styles.sectionHeading}>Security & Session</Text>

            <View style={styles.securityRow}>
              <View style={styles.securityIconBox}>
                <Feather
                  name={isGuestMode ? "compass" : "shield"}
                  size={16}
                  color={isGuestMode ? COLORS.primaryOrange : COLORS.success}
                />
              </View>
              <View style={styles.menuTextCol}>
                <Text style={styles.securityLabel}>
                  {isGuestMode ? "Default Guest Session" : "Encrypted JWT Session"}
                </Text>
                <Text style={styles.securityValue}>
                  {isGuestMode
                    ? "Browsing public tours & destinations · Sign in to save your profile"
                    : `Active via Expo SecureStore${
                        session?.expires_at
                          ? ` · Auto-renews ${new Date(
                              session.expires_at * 1000
                            ).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}`
                          : ""
                      }`}
                </Text>
              </View>
            </View>

            <View style={styles.signOutContainer}>
              <PrimaryButton
                title={isGuestMode ? "Sign In / Switch Account" : "Sign Out"}
                variant={isGuestMode ? "primary" : "outline"}
                iconName={isGuestMode ? "log-in" : "log-out"}
                loading={isSigningOut}
                onPress={handleLogout}
              />
            </View>
          </View>
        </View>
      </ScrollView>

      <QuickEnquiryModal
        visible={enquiryVisible}
        onClose={() => setEnquiryVisible(false)}
        defaultDestination="Custom Domestic Holiday Plan"
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  contentContainer: {
    paddingBottom: SPACING.xxl,
  },
  bodyWrapper: {
    paddingHorizontal: SPACING.base,
    marginTop: SPACING.xs,
    gap: SPACING.base,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xxl,
    borderWidth: 1,
    borderColor: COLORS.skyBlueBorder,
    padding: SPACING.lg,
    ...(SHADOWS.card || {}),
  },
  profileRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
  },
  avatarCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.primaryNavy,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontFamily: FONTS.bold,
    fontSize: 20,
    color: COLORS.white,
  },
  profileMeta: {
    flex: 1,
  },
  profileName: {
    fontFamily: FONTS.bold,
    fontSize: 16,
    color: COLORS.primaryNavy,
  },
  profileEmail: {
    fontFamily: FONTS.regular,
    fontSize: 12.5,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  roleBadge: {
    backgroundColor: COLORS.skyBlue,
    borderWidth: 1,
    borderColor: COLORS.skyBlueBorder,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  roleBadgeText: {
    fontFamily: FONTS.bold,
    fontSize: 10,
    color: COLORS.primaryOrange,
    letterSpacing: 0.5,
  },
  statsStrip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surfaceSubtle,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: SPACING.base,
    paddingVertical: SPACING.md,
  },
  statCell: {
    flex: 1,
    alignItems: "center",
  },
  statValue: {
    fontFamily: FONTS.bold,
    fontSize: 17,
    color: COLORS.primaryNavy,
  },
  statLabel: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 1,
  },
  statDivider: {
    width: 1,
    height: 26,
    backgroundColor: COLORS.border,
  },
  sectionCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.base,
    ...(SHADOWS.card || {}),
  },
  sectionHeading: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: COLORS.primaryNavy,
    marginBottom: SPACING.sm,
  },
  menuRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 11,
    gap: SPACING.md,
    borderRadius: RADIUS.md,
  },
  menuRowPressed: {
    opacity: 0.75,
  },
  menuIconBox: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceSubtle,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  menuTextCol: {
    flex: 1,
  },
  menuTitle: {
    fontFamily: FONTS.semiBold,
    fontSize: 13.5,
    color: COLORS.primaryNavy,
  },
  menuSubtitle: {
    fontFamily: FONTS.regular,
    fontSize: 11.5,
    color: COLORS.textMuted,
    marginTop: 1,
  },
  menuRightGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  inlineCountPill: {
    backgroundColor: COLORS.primaryOrange,
    minWidth: 22,
    height: 22,
    paddingHorizontal: 6,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  inlineCountText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: COLORS.white,
  },
  rowDivider: {
    height: 1,
    backgroundColor: COLORS.border,
  },
  securityRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  securityIconBox: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.successBg,
    borderWidth: 1,
    borderColor: COLORS.successBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  securityLabel: {
    fontFamily: FONTS.semiBold,
    fontSize: 13,
    color: COLORS.primaryNavy,
  },
  securityValue: {
    fontFamily: FONTS.regular,
    fontSize: 11.5,
    color: COLORS.textMuted,
    marginTop: 1,
  },
  signOutContainer: {
    marginTop: SPACING.base,
  },
});
