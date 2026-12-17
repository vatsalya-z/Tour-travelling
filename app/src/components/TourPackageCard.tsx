import React from "react";
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Feather, Ionicons } from "@expo/vector-icons";
import { resolvePublicOrRemoteImage } from "../constants/publicImages";
import { COLORS, FONTS, RADIUS, SHADOWS, SPACING } from "../constants/theme";
import { useWishlist } from "../context/WishlistContext";
import { formatInrPrice } from "../services/tourCatalogService";
import { MobileTour } from "../types/tour";

interface TourPackageCardProps {
  tour: MobileTour;
  onPress: () => void;
  compact?: boolean;
  minimalSummary?: boolean;
}

export function TourPackageCard({
  tour,
  onPress,
  compact = false,
  minimalSummary = false,
}: TourPackageCardProps) {
  const { isSaved, toggleSaved } = useWishlist();
  const saved = isSaved(tour.id);

  const hasPrice = tour.price > 0;
  const displayPrice =
    tour.discounted_price && tour.discounted_price > 0
      ? tour.discounted_price
      : tour.price;
  const hasDiscount =
    hasPrice &&
    tour.discounted_price !== null &&
    tour.discounted_price > 0 &&
    tour.discounted_price < tour.price;

  const discountPct = hasDiscount
    ? Math.round(((tour.price - displayPrice) / tour.price) * 100)
    : 0;

  const imageSource = resolvePublicOrRemoteImage(
    tour.cover_image,
    `${tour.state} ${tour.name}`
  );

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`View ${tour.name}`}
      style={({ pressed }) => [
        styles.card,
        compact && styles.cardCompact,
        pressed && styles.cardPressed,
      ]}
    >
      {/* Scenic Cover Image */}
      <View
        style={[
          styles.imageContainer,
          minimalSummary && !compact && styles.imageMinimal,
          compact && styles.imageCompact,
        ]}
      >
        <Image
          source={imageSource}
          style={styles.coverImage}
          resizeMode="cover"
        />

        <View
          style={[
            styles.badgesOverlay,
            compact && styles.badgesOverlayCompact,
          ]}
          pointerEvents="box-none"
        >
          {/* Top Row: Duration Pill + Save Wishlist Heart */}
          <View style={styles.topBadgesRow}>
            <View style={styles.durationBadge}>
              <Feather name="clock" size={11} color={COLORS.primaryOrange} />
              <Text style={styles.durationText}>
                {tour.days}D / {tour.nights}N
              </Text>
            </View>

            <Pressable
              onPress={(e) => {
                e.stopPropagation();
                toggleSaved(tour.id);
              }}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={
                saved ? "Remove from saved packages" : "Save package"
              }
              style={styles.heartButton}
            >
              <Ionicons
                name={saved ? "heart" : "heart-outline"}
                size={18}
                color={saved ? COLORS.primaryOrange : COLORS.primaryNavy}
              />
            </Pressable>
          </View>

          {/* Bottom Row: Destination Pill + Savings Pill */}
          <View style={styles.bottomBadgesRow}>
            <View style={styles.locationBadge}>
              <Feather name="map-pin" size={11} color={COLORS.primaryOrange} />
              <Text style={styles.locationText} numberOfLines={1}>
                {tour.destination?.name || tour.state}
              </Text>
            </View>

            {discountPct > 0 ? (
              <View style={styles.saveBadge}>
                <Text style={styles.saveBadgeText}>SAVE {discountPct}%</Text>
              </View>
            ) : null}
          </View>
        </View>
      </View>

      {/* Card Body */}
      <View style={[styles.body, minimalSummary && styles.bodyMinimal]}>
        {minimalSummary ? (
          <Text style={styles.categoryTagCentered} numberOfLines={1}>
            {tour.category.toUpperCase()}
          </Text>
        ) : (
          <View style={styles.categoryRow}>
            <Text style={styles.categoryTag} numberOfLines={1}>
              {tour.category.toUpperCase()}
            </Text>
            {tour.featured ? (
              <View style={styles.featuredDotRow}>
                <Ionicons name="star" size={11} color={COLORS.primaryOrange} />
                <Text style={styles.featuredLabel}>Bestseller</Text>
              </View>
            ) : null}
          </View>
        )}

        <Text
          style={[styles.title, minimalSummary && styles.titleCentered]}
          numberOfLines={2}
        >
          {tour.name}
        </Text>

        {!minimalSummary ? (
          /* Footer: Price & CTA */
          <View style={styles.footerRow}>
              <View style={styles.priceBlock}>
                {hasPrice ? (
                  <>
                    <Text style={styles.startingLabel}>Starting from</Text>
                    <View style={styles.priceInline}>
                      <Text style={styles.priceMain}>
                        {formatInrPrice(displayPrice)}
                      </Text>
                      {hasDiscount ? (
                        <Text style={styles.priceOriginal}>
                          {formatInrPrice(tour.price)}
                        </Text>
                      ) : null}
                      <Text style={styles.perPerson}>/person</Text>
                    </View>
                  </>
                ) : (
                  <>
                    <Text style={styles.customQuoteTitle}>
                      Custom Itinerary
                    </Text>
                    <Text style={styles.customQuoteSub}>
                      Best Price Assured
                    </Text>
                  </>
                )}
              </View>

              <View style={styles.ctaPill}>
                <Text style={styles.ctaPillText}>Explore</Text>
                <Feather name="arrow-right" size={14} color={COLORS.white} />
              </View>
            </View>
        ) : (
          <View style={styles.minimalFooter}>
            <View style={[styles.ctaPill, styles.ctaPillCentered]}>
              <Text style={styles.ctaPillText}>Explore</Text>
              <Feather name="arrow-right" size={14} color={COLORS.white} />
            </View>
          </View>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: "hidden",
    marginBottom: SPACING.base,
    ...(SHADOWS.card || {}),
  },
  cardCompact: {
    width: 242,
    marginBottom: 4,
    marginRight: SPACING.md,
  },
  cardPressed: {
    transform: [{ scale: 0.99 }],
  },
  imageContainer: {
    width: "100%",
    height: 184,
    backgroundColor: "#E2E8F0",
    position: "relative",
    overflow: "hidden",
  },
  imageMinimal: {
    height: 154,
  },
  imageCompact: {
    height: 138,
  },
  coverImage: {
    width: "100%",
    height: "100%",
  },
  badgesOverlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    justifyContent: "space-between",
    padding: SPACING.md,
  },
  badgesOverlayCompact: {
    padding: SPACING.sm + 2,
  },
  topBadgesRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  durationBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(8, 43, 80, 0.88)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  durationText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: COLORS.white,
  },
  heartButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(255, 255, 255, 0.94)",
    alignItems: "center",
    justifyContent: "center",
  },
  bottomBadgesRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  locationBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(255, 255, 255, 0.94)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
    maxWidth: "70%",
  },
  locationText: {
    fontFamily: FONTS.semiBold,
    fontSize: 11,
    color: COLORS.primaryNavy,
  },
  saveBadge: {
    backgroundColor: COLORS.primaryOrange,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  saveBadgeText: {
    fontFamily: FONTS.bold,
    fontSize: 10,
    color: COLORS.white,
    letterSpacing: 0.4,
  },
  body: {
    padding: SPACING.base,
  },
  categoryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  categoryTag: {
    fontFamily: FONTS.bold,
    fontSize: 10.5,
    color: COLORS.primaryOrange,
    letterSpacing: 0.6,
    flex: 1,
  },
  featuredDotRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  featuredLabel: {
    fontFamily: FONTS.semiBold,
    fontSize: 10.5,
    color: COLORS.primaryNavy,
  },
  title: {
    fontFamily: FONTS.bold,
    fontSize: 15,
    lineHeight: 21,
    color: COLORS.primaryNavy,
    minHeight: 42,
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: 8,
  },
  priceBlock: {
    flex: 1,
  },
  startingLabel: {
    fontFamily: FONTS.regular,
    fontSize: 10.5,
    color: COLORS.textMuted,
  },
  priceInline: {
    flexDirection: "row",
    alignItems: "baseline",
    flexWrap: "wrap",
    gap: 4,
  },
  priceMain: {
    fontFamily: FONTS.bold,
    fontSize: 16,
    color: COLORS.primaryNavy,
  },
  priceOriginal: {
    fontFamily: FONTS.regular,
    fontSize: 11.5,
    color: COLORS.textPlaceholder,
    textDecorationLine: "line-through",
  },
  perPerson: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    color: COLORS.textMuted,
  },
  customQuoteTitle: {
    fontFamily: FONTS.bold,
    fontSize: 13.5,
    color: COLORS.primaryNavy,
  },
  customQuoteSub: {
    fontFamily: FONTS.semiBold,
    fontSize: 11,
    color: COLORS.success,
  },
  ctaPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.primaryNavy,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
  },
  ctaPillText: {
    fontFamily: FONTS.bold,
    fontSize: 12.5,
    color: COLORS.white,
  },
  bodyMinimal: {
    alignItems: "center",
    paddingHorizontal: SPACING.md,
    paddingVertical: 11,
  },
  categoryTagCentered: {
    fontFamily: FONTS.bold,
    fontSize: 10,
    color: COLORS.primaryOrange,
    letterSpacing: 0.6,
    textAlign: "center",
    marginBottom: 3,
  },
  titleCentered: {
    fontSize: 14,
    lineHeight: 19,
    textAlign: "center",
    minHeight: 38,
  },
  minimalFooter: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  ctaPillCentered: {
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
});
