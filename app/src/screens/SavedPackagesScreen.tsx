import React, { useMemo } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Feather, Ionicons } from "@expo/vector-icons";
import { AuthGateView } from "../components/AuthGateView";
import { TourPackageCard } from "../components/TourPackageCard";
import { PUBLIC_IMAGES } from "../constants/publicImages";
import { COLORS, FONTS, RADIUS, SHADOWS, SPACING } from "../constants/theme";
import { useCatalog } from "../context/CatalogContext";
import { useWishlist } from "../context/WishlistContext";
import { useAuth } from "../hooks/useAuth";

interface SavedPackagesScreenProps {
  onOpenPackage: (tourIdOrSlug: string) => void;
  onBrowsePackages: () => void;
}

export function SavedPackagesScreen({
  onOpenPackage,
  onBrowsePackages,
}: SavedPackagesScreenProps) {
  const { canAccessApp } = useAuth();
  const { tours } = useCatalog();
  const { savedIds } = useWishlist();

  const savedTours = useMemo(() => {
    if (!canAccessApp || savedIds.length === 0) return [];
    const idOrder = new Map(savedIds.map((id, index) => [id, index]));
    return tours
      .filter((tour) => idOrder.has(tour.id))
      .sort(
        (a, b) => (idOrder.get(a.id) ?? 999) - (idOrder.get(b.id) ?? 999)
      );
  }, [canAccessApp, tours, savedIds]);

  if (!canAccessApp) {
    return (
      <AuthGateView
        headerTitle="Saved Trips"
        title="Sign in to view saved trips"
        subtitle="Your wishlisted holiday packages and custom trips will appear here."
      />
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* Branded Saved Wishlist Header */}
      <View style={styles.headerBanner}>
        <View style={styles.headerTopRow}>
          <View style={styles.headerTitleGroup}>
            <Text style={styles.eyebrow}>PERSONAL WISHLIST</Text>
            <Text style={styles.headerTitle}>Saved Holiday Packages</Text>
          </View>
          <View style={styles.countBadge}>
            <Ionicons name="heart" size={14} color={COLORS.primaryOrange} />
            <Text style={styles.countBadgeText}>
              {savedTours.length} {savedTours.length === 1 ? "Trip" : "Trips"}
            </Text>
          </View>
        </View>
        <Text style={styles.headerSubtitle}>
          Shortlist your favourite domestic itineraries across India and compare
          them anytime.
        </Text>
      </View>

      {savedTours.length > 0 ? (
        <View style={styles.listWrapper}>
          {savedTours.map((tour) => (
            <TourPackageCard
              key={tour.id}
              tour={tour}
              onPress={() => onOpenPackage(tour.slug || tour.id)}
            />
          ))}
        </View>
      ) : (
        <View style={styles.emptyWrapper}>
          <View style={styles.emptyCard}>
            <View style={styles.emptyHero}>
              <Image
                source={PUBLIC_IMAGES.ctaMountains}
                resizeMode="cover"
                style={styles.emptyHeroImage}
              />
              <View style={styles.emptyHeroScrim} />
              <View style={styles.emptyHeartBubble}>
                <Ionicons
                  name="heart-outline"
                  size={28}
                  color={COLORS.primaryOrange}
                />
              </View>
            </View>

            <View style={styles.emptyBody}>
              <Text style={styles.emptyTitle}>No saved trips yet</Text>
              <Text style={styles.emptyDescription}>
                Tap the heart icon on any Kashmir, Odisha, Rajasthan, or
                Himalayan tour package to keep your top picks right here.
              </Text>

              <Pressable
                onPress={onBrowsePackages}
                accessibilityRole="button"
                accessibilityLabel="Explore Holiday Packages"
                style={({ pressed }) => [
                  styles.exploreButton,
                  pressed && styles.exploreButtonPressed,
                ]}
              >
                <Feather name="compass" size={16} color={COLORS.white} />
                <Text style={styles.exploreButtonText}>
                  Explore Holiday Packages
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      )}
    </ScrollView>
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
  headerBanner: {
    backgroundColor: COLORS.primaryNavy,
    paddingHorizontal: SPACING.base,
    paddingTop: SPACING.base,
    paddingBottom: SPACING.xl,
    borderBottomLeftRadius: RADIUS.xxl,
    borderBottomRightRadius: RADIUS.xxl,
  },
  headerTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.sm,
  },
  headerTitleGroup: {
    flex: 1,
  },
  eyebrow: {
    fontFamily: FONTS.semiBold,
    fontSize: 10.5,
    letterSpacing: 1,
    color: "#FDBA74",
  },
  headerTitle: {
    fontFamily: FONTS.bold,
    fontSize: 21,
    color: COLORS.white,
    marginTop: 2,
  },
  countBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255, 255, 255, 0.14)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.22)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  countBadgeText: {
    fontFamily: FONTS.semiBold,
    fontSize: 12,
    color: COLORS.white,
  },
  headerSubtitle: {
    fontFamily: FONTS.regular,
    fontSize: 12.5,
    lineHeight: 18,
    color: "rgba(234, 246, 252, 0.85)",
    marginTop: SPACING.sm,
  },
  listWrapper: {
    paddingHorizontal: SPACING.base,
    paddingTop: SPACING.lg,
    gap: SPACING.base,
  },
  emptyWrapper: {
    paddingHorizontal: SPACING.base,
    paddingTop: SPACING.lg,
  },
  emptyCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xxl,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: "hidden",
    ...(SHADOWS.card || {}),
  },
  emptyHero: {
    height: 150,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    overflow: "hidden",
  },
  emptyHeroImage: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: "100%",
    height: "100%",
  },
  emptyHeroScrim: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "rgba(8, 43, 80, 0.62)",
  },
  emptyHeartBubble: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
    ...(SHADOWS.card || {}),
  },
  emptyBody: {
    padding: SPACING.xl,
    alignItems: "center",
  },
  emptyTitle: {
    fontFamily: FONTS.bold,
    fontSize: 18,
    color: COLORS.primaryNavy,
    textAlign: "center",
  },
  emptyDescription: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.textMuted,
    textAlign: "center",
    marginTop: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  exploreButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: COLORS.primaryOrange,
    paddingHorizontal: SPACING.xl,
    paddingVertical: 13,
    borderRadius: RADIUS.md,
    width: "100%",
    ...(SHADOWS.primaryButton || {}),
  },
  exploreButtonPressed: {
    backgroundColor: COLORS.primaryOrangePressed,
  },
  exploreButtonText: {
    fontFamily: FONTS.semiBold,
    fontSize: 14,
    color: COLORS.white,
  },
});
