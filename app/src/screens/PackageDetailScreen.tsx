import React, { useMemo, useState } from "react";
import {
  Dimensions,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Feather, Ionicons } from "@expo/vector-icons";
import { QuickEnquiryModal } from "../components/QuickEnquiryModal";
import { resolvePublicOrRemoteImage } from "../constants/publicImages";
import { COLORS, FONTS, RADIUS, SHADOWS, SPACING } from "../constants/theme";
import { useCatalog } from "../context/CatalogContext";
import { useWishlist } from "../context/WishlistContext";
import { formatInrPrice } from "../services/tourCatalogService";
import { AppStackParamList } from "../types/navigation";

type Props = NativeStackScreenProps<AppStackParamList, "PackageDetail">;

export function PackageDetailScreen({ route, navigation }: Props) {
  const { tourIdOrSlug } = route.params;
  const { getTourBySlugOrId } = useCatalog();
  const { isSaved, toggleSaved } = useWishlist();

  const tour = getTourBySlugOrId(tourIdOrSlug);

  const [photoIndex, setPhotoIndex] = useState(0);
  const [enquiryVisible, setEnquiryVisible] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const screenWidth = Dimensions.get("window").width;

  const galleryPaths = useMemo(() => {
    if (!tour) return [];
    const raw = [tour.cover_image, ...(tour.gallery_images || [])].filter(
      (item): item is string => Boolean(item && item.trim())
    );
    const unique = Array.from(new Set(raw));
    return unique.length > 0 ? unique : [""];
  }, [tour]);

  if (!tour) {
    return (
      <SafeAreaView style={styles.notFoundSafe}>
        <View style={styles.notFoundCard}>
          <Feather name="compass" size={32} color={COLORS.primaryOrange} />
          <Text style={styles.notFoundTitle}>Package Not Found</Text>
          <Text style={styles.notFoundSub}>
            This tour itinerary may have been updated or moved.
          </Text>
          <Pressable
            onPress={() => navigation.goBack()}
            style={styles.backFallbackBtn}
          >
            <Text style={styles.backFallbackBtnText}>Back to Packages</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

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

  const handleGalleryMomentum = (
    e: NativeSyntheticEvent<NativeScrollEvent>
  ) => {
    const idx = Math.round(e.nativeEvent.contentOffset.x / screenWidth);
    if (idx >= 0 && idx < galleryPaths.length) {
      setPhotoIndex(idx);
    }
  };

  return (
    <View style={styles.root}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Paging Photo Gallery */}
        <View style={styles.galleryContainer}>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={handleGalleryMomentum}
          >
            {galleryPaths.map((imgPath, idx) => (
              <Image
                key={`${imgPath}-${idx}`}
                source={resolvePublicOrRemoteImage(
                  imgPath,
                  `${tour.state} ${tour.name}`
                )}
                resizeMode="cover"
                style={[styles.galleryImage, { width: screenWidth }]}
              />
            ))}
          </ScrollView>

          <View style={styles.galleryTopScrim} pointerEvents="none" />
          <View style={styles.galleryBottomScrim} pointerEvents="none" />

          {/* Floating Safe-Area Controls */}
          <SafeAreaView edges={["top"]} style={styles.floatingControlsSafe}>
            <View style={styles.floatingTopBar}>
              <Pressable
                onPress={() => navigation.goBack()}
                accessibilityRole="button"
                accessibilityLabel="Go back"
                style={styles.circleIconBtn}
              >
                <Feather name="arrow-left" size={19} color={COLORS.primaryNavy} />
              </Pressable>

              <Pressable
                onPress={() => toggleSaved(tour.id)}
                accessibilityRole="button"
                accessibilityLabel={
                  saved ? "Remove from saved wishlist" : "Save package"
                }
                style={styles.circleIconBtn}
              >
                <Ionicons
                  name={saved ? "heart" : "heart-outline"}
                  size={20}
                  color={saved ? COLORS.primaryOrange : COLORS.primaryNavy}
                />
              </Pressable>
            </View>
          </SafeAreaView>

          {/* Bottom Photo Counter + State Pill */}
          <View style={styles.galleryFooterRow}>
            <View style={styles.statePill}>
              <Feather name="map-pin" size={11} color="#FDBA74" />
              <Text style={styles.statePillText}>{tour.state}</Text>
            </View>
            <View style={styles.counterPill}>
              <Feather name="camera" size={11} color={COLORS.white} />
              <Text style={styles.counterPillText}>
                {photoIndex + 1} / {galleryPaths.length}
              </Text>
            </View>
          </View>
        </View>

        {/* Main Content Body */}
        <View style={styles.bodySheet}>
          {/* Category & Duration Meta */}
          <View style={styles.metaBadgeRow}>
            <View style={styles.categoryChip}>
              <Text style={styles.categoryChipText}>{tour.category}</Text>
            </View>
            <View style={styles.durationChip}>
              <Feather name="clock" size={12} color={COLORS.primaryNavy} />
              <Text style={styles.durationChipText}>
                {tour.days} Days · {tour.nights} Nights
              </Text>
            </View>
          </View>

          <Text style={styles.tourTitle}>{tour.name}</Text>

          {tour.route ? (
            <View style={styles.routeRow}>
              <Feather
                name="navigation"
                size={13}
                color={COLORS.primaryOrange}
              />
              <Text style={styles.routeText}>{tour.route}</Text>
            </View>
          ) : null}

          {/* 4 Quick Info Tiles */}
          <View style={styles.quickGrid}>
            <View style={styles.quickTile}>
              <Feather name="calendar" size={15} color={COLORS.primaryOrange} />
              <Text style={styles.quickTileLabel}>Duration</Text>
              <Text style={styles.quickTileValue} numberOfLines={1}>
                {tour.days}D / {tour.nights}N
              </Text>
            </View>
            <View style={styles.quickTile}>
              <Feather name="map-pin" size={15} color={COLORS.primaryOrange} />
              <Text style={styles.quickTileLabel}>Pickup Hub</Text>
              <Text style={styles.quickTileValue} numberOfLines={1}>
                {tour.pickup_location || tour.state}
              </Text>
            </View>
            <View style={styles.quickTile}>
              <Feather name="compass" size={15} color={COLORS.primaryOrange} />
              <Text style={styles.quickTileLabel}>Tour Type</Text>
              <Text style={styles.quickTileValue} numberOfLines={1}>
                {tour.tour_type || "Private / Custom"}
              </Text>
            </View>
            <View style={styles.quickTile}>
              <Feather name="sun" size={15} color={COLORS.primaryOrange} />
              <Text style={styles.quickTileLabel}>Season</Text>
              <Text style={styles.quickTileValue} numberOfLines={1}>
                {tour.tour_availability || "Year-Round"}
              </Text>
            </View>
          </View>

          {/* Overview */}
          {(tour.description || tour.short_description) && (
            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Trip Overview</Text>
              <Text style={styles.overviewText}>
                {tour.description || tour.short_description}
              </Text>
            </View>
          )}

          {/* Tour Highlights */}
          {tour.highlights && tour.highlights.length > 0 && (
            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Key Highlights</Text>
              <View style={styles.checklist}>
                {tour.highlights.map((item, idx) => (
                  <View key={`hl-${idx}`} style={styles.checkRow}>
                    <View style={styles.checkBullet}>
                      <Feather
                        name="check"
                        size={12}
                        color={COLORS.primaryOrange}
                      />
                    </View>
                    <Text style={styles.checkText}>{item}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Day-by-Day Itinerary */}
          {tour.itinerary && tour.itinerary.length > 0 && (
            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Day-by-Day Itinerary</Text>
              <View style={styles.timelineList}>
                {tour.itinerary.map((dayItem, idx) => (
                  <View
                    key={`day-${dayItem.day}-${idx}`}
                    style={styles.dayCard}
                  >
                    <View style={styles.dayHeaderRow}>
                      <View style={styles.dayNumberBadge}>
                        <Text style={styles.dayNumberText}>
                          DAY {dayItem.day || idx + 1}
                        </Text>
                      </View>
                      <Text style={styles.dayTitle}>{dayItem.title}</Text>
                    </View>

                    {dayItem.image ? (
                      <Image
                        source={resolvePublicOrRemoteImage(
                          dayItem.image,
                          `${tour.state} ${dayItem.title}`
                        )}
                        resizeMode="cover"
                        style={styles.dayThumb}
                      />
                    ) : null}

                    <Text style={styles.dayDescription}>
                      {dayItem.description}
                    </Text>

                    {(dayItem.meals || dayItem.accommodation) && (
                      <View style={styles.dayMetaRow}>
                        {dayItem.meals ? (
                          <View style={styles.dayMetaTag}>
                            <Feather
                              name="coffee"
                              size={11}
                              color={COLORS.primaryNavy}
                            />
                            <Text style={styles.dayMetaText}>
                              {dayItem.meals}
                            </Text>
                          </View>
                        ) : null}
                        {dayItem.accommodation ? (
                          <View style={styles.dayMetaTag}>
                            <Feather
                              name="home"
                              size={11}
                              color={COLORS.primaryNavy}
                            />
                            <Text style={styles.dayMetaText}>
                              {dayItem.accommodation}
                            </Text>
                          </View>
                        ) : null}
                      </View>
                    )}
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Inclusions */}
          {tour.inclusions && tour.inclusions.length > 0 && (
            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>What&apos;s Included</Text>
              <View style={styles.checklist}>
                {tour.inclusions.map((inc, idx) => (
                  <View key={`inc-${idx}`} style={styles.checkRow}>
                    <View
                      style={[
                        styles.checkBullet,
                        { backgroundColor: COLORS.successBg },
                      ]}
                    >
                      <Feather name="check" size={12} color={COLORS.success} />
                    </View>
                    <Text style={styles.checkText}>{inc}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Exclusions */}
          {tour.exclusions && tour.exclusions.length > 0 && (
            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Exclusions</Text>
              <View style={styles.checklist}>
                {tour.exclusions.map((exc, idx) => (
                  <View key={`exc-${idx}`} style={styles.checkRow}>
                    <View
                      style={[
                        styles.checkBullet,
                        { backgroundColor: COLORS.dangerBg },
                      ]}
                    >
                      <Feather name="minus" size={12} color={COLORS.danger} />
                    </View>
                    <Text style={styles.checkText}>{exc}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* FAQs */}
          {tour.faqs && tour.faqs.length > 0 && (
            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
              <View style={styles.faqList}>
                {tour.faqs.map((faq, idx) => {
                  const expanded = openFaqIdx === idx;
                  return (
                    <Pressable
                      key={`faq-${idx}`}
                      onPress={() => setOpenFaqIdx(expanded ? null : idx)}
                      style={styles.faqItem}
                    >
                      <View style={styles.faqQuestionRow}>
                        <Text style={styles.faqQuestion}>{faq.question}</Text>
                        <Feather
                          name={expanded ? "chevron-up" : "chevron-down"}
                          size={16}
                          color={COLORS.primaryNavy}
                        />
                      </View>
                      {expanded ? (
                        <Text style={styles.faqAnswer}>{faq.answer}</Text>
                      ) : null}
                    </Pressable>
                  );
                })}
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Sticky Bottom Booking & Enquiry Bar */}
      <SafeAreaView edges={["bottom"]} style={styles.bottomBarSafe}>
        <View style={styles.bottomBar}>
          <View style={styles.priceColumn}>
            {hasPrice ? (
              <>
                <View style={styles.priceTopRow}>
                  <Text style={styles.priceCaption}>Starting From</Text>
                  {hasDiscount ? (
                    <Text style={styles.priceStrike}>
                      {formatInrPrice(tour.price)}
                    </Text>
                  ) : null}
                </View>
                <Text style={styles.priceMain}>
                  {formatInrPrice(displayPrice)}
                  <Text style={styles.priceUnit}> / person</Text>
                </Text>
              </>
            ) : (
              <>
                <Text style={styles.priceCaption}>Tailored Quote</Text>
                <Text style={styles.customQuoteText}>
                  Custom Quote · Best Price
                </Text>
              </>
            )}
          </View>

          <Pressable
            onPress={() => setEnquiryVisible(true)}
            accessibilityRole="button"
            accessibilityLabel="Enquire Now"
            style={({ pressed }) => [
              styles.enquireBtn,
              pressed && styles.enquireBtnPressed,
            ]}
          >
            <Text style={styles.enquireBtnText}>Enquire Now</Text>
            <Feather name="arrow-right" size={15} color={COLORS.white} />
          </Pressable>
        </View>
      </SafeAreaView>

      <QuickEnquiryModal
        visible={enquiryVisible}
        onClose={() => setEnquiryVisible(false)}
        selectedTour={tour}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: SPACING.xxl,
  },
  galleryContainer: {
    height: 300,
    backgroundColor: COLORS.primaryNavy,
    position: "relative",
  },
  galleryImage: {
    height: 300,
  },
  galleryTopScrim: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 96,
    backgroundColor: "rgba(8, 43, 80, 0.34)",
  },
  galleryBottomScrim: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 84,
    backgroundColor: "rgba(8, 43, 80, 0.48)",
  },
  floatingControlsSafe: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
  },
  floatingTopBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: SPACING.base,
    paddingTop: SPACING.sm,
  },
  circleIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.94)",
    alignItems: "center",
    justifyContent: "center",
    ...(SHADOWS.card || {}),
  },
  galleryFooterRow: {
    position: "absolute",
    bottom: 30,
    left: SPACING.base,
    right: SPACING.base,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(8, 43, 80, 0.85)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.22)",
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  statePillText: {
    fontFamily: FONTS.semiBold,
    fontSize: 11.5,
    color: COLORS.white,
  },
  counterPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(8, 43, 80, 0.82)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  counterPillText: {
    fontFamily: FONTS.semiBold,
    fontSize: 11,
    color: COLORS.white,
  },
  bodySheet: {
    marginTop: -20,
    backgroundColor: COLORS.background,
    borderTopLeftRadius: RADIUS.xxl,
    borderTopRightRadius: RADIUS.xxl,
    paddingHorizontal: SPACING.base,
    paddingTop: SPACING.lg,
    gap: SPACING.base,
  },
  metaBadgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: SPACING.sm,
  },
  categoryChip: {
    backgroundColor: "#FFF3ED",
    borderWidth: 1,
    borderColor: "#FED7AA",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  categoryChipText: {
    fontFamily: FONTS.semiBold,
    fontSize: 11,
    color: COLORS.primaryOrange,
  },
  durationChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.skyBlue,
    borderWidth: 1,
    borderColor: COLORS.skyBlueBorder,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  durationChipText: {
    fontFamily: FONTS.semiBold,
    fontSize: 11,
    color: COLORS.primaryNavy,
  },
  tourTitle: {
    fontFamily: FONTS.bold,
    fontSize: 20,
    lineHeight: 27,
    color: COLORS.primaryNavy,
  },
  routeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: -6,
  },
  routeText: {
    fontFamily: FONTS.medium,
    fontSize: 12.5,
    color: COLORS.textMuted,
    flex: 1,
  },
  quickGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SPACING.sm,
  },
  quickTile: {
    width: "48.2%",
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    gap: 2,
  },
  quickTileLabel: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 3,
  },
  quickTileValue: {
    fontFamily: FONTS.semiBold,
    fontSize: 12.5,
    color: COLORS.primaryNavy,
  },
  sectionCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.base,
    ...(SHADOWS.card || {}),
  },
  sectionTitle: {
    fontFamily: FONTS.bold,
    fontSize: 15.5,
    color: COLORS.primaryNavy,
    marginBottom: SPACING.sm,
  },
  overviewText: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    lineHeight: 20.5,
    color: COLORS.textPrimary,
  },
  checklist: {
    gap: 10,
  },
  checkRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  checkBullet: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#FFF3ED",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  checkText: {
    flex: 1,
    fontFamily: FONTS.regular,
    fontSize: 12.8,
    lineHeight: 19,
    color: COLORS.textPrimary,
  },
  timelineList: {
    gap: SPACING.md,
  },
  dayCard: {
    backgroundColor: COLORS.surfaceSubtle,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    gap: 8,
  },
  dayHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  dayNumberBadge: {
    backgroundColor: COLORS.primaryNavy,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: RADIUS.sm,
  },
  dayNumberText: {
    fontFamily: FONTS.bold,
    fontSize: 10.5,
    color: COLORS.white,
    letterSpacing: 0.5,
  },
  dayTitle: {
    flex: 1,
    fontFamily: FONTS.semiBold,
    fontSize: 13.5,
    color: COLORS.primaryNavy,
  },
  dayThumb: {
    width: "100%",
    height: 135,
    borderRadius: RADIUS.md,
    marginTop: 2,
  },
  dayDescription: {
    fontFamily: FONTS.regular,
    fontSize: 12.5,
    lineHeight: 19,
    color: COLORS.textMuted,
  },
  dayMetaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 2,
  },
  dayMetaTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.skyBlue,
    borderWidth: 1,
    borderColor: COLORS.skyBlueBorder,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  dayMetaText: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.primaryNavy,
  },
  faqList: {
    gap: 8,
  },
  faqItem: {
    backgroundColor: COLORS.surfaceSubtle,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
  },
  faqQuestionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  faqQuestion: {
    flex: 1,
    fontFamily: FONTS.semiBold,
    fontSize: 13,
    color: COLORS.primaryNavy,
  },
  faqAnswer: {
    fontFamily: FONTS.regular,
    fontSize: 12.5,
    lineHeight: 18.5,
    color: COLORS.textMuted,
    marginTop: 8,
  },
  bottomBarSafe: {
    backgroundColor: COLORS.card,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  bottomBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SPACING.base,
    paddingVertical: 11,
    gap: SPACING.sm,
  },
  priceColumn: {
    flex: 1,
  },
  priceTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  priceCaption: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    color: COLORS.textMuted,
  },
  priceStrike: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    color: COLORS.textPlaceholder,
    textDecorationLine: "line-through",
  },
  priceMain: {
    fontFamily: FONTS.bold,
    fontSize: 17,
    color: COLORS.primaryNavy,
  },
  priceUnit: {
    fontFamily: FONTS.regular,
    fontSize: 11.5,
    color: COLORS.textMuted,
  },
  customQuoteText: {
    fontFamily: FONTS.bold,
    fontSize: 13.5,
    color: COLORS.primaryNavy,
  },
  enquireBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.primaryOrange,
    paddingHorizontal: 20,
    height: 44,
    borderRadius: RADIUS.md,
    ...(SHADOWS.primaryButton || {}),
  },
  enquireBtnPressed: {
    backgroundColor: COLORS.primaryOrangePressed,
  },
  enquireBtnText: {
    fontFamily: FONTS.semiBold,
    fontSize: 13.5,
    color: COLORS.white,
  },
  notFoundSafe: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: "center",
    justifyContent: "center",
    padding: SPACING.xl,
  },
  notFoundCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xxl,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.xl,
    alignItems: "center",
    width: "100%",
  },
  notFoundTitle: {
    fontFamily: FONTS.bold,
    fontSize: 18,
    color: COLORS.primaryNavy,
    marginTop: SPACING.sm,
  },
  notFoundSub: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: "center",
    marginTop: 6,
    marginBottom: SPACING.base,
  },
  backFallbackBtn: {
    backgroundColor: COLORS.primaryNavy,
    paddingHorizontal: SPACING.lg,
    paddingVertical: 11,
    borderRadius: RADIUS.md,
  },
  backFallbackBtnText: {
    fontFamily: FONTS.semiBold,
    fontSize: 13,
    color: COLORS.white,
  },
});
