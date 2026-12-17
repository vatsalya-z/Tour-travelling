import React, { useMemo, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import { HamburgerDrawerModal } from "../components/HamburgerDrawerModal";
import { QuickEnquiryModal } from "../components/QuickEnquiryModal";
import { TourPackageCard } from "../components/TourPackageCard";
import { resolveDestinationHeroImage } from "../constants/publicImages";
import { COLORS, FONTS, RADIUS, SHADOWS, SPACING } from "../constants/theme";
import { useCatalog } from "../context/CatalogContext";
import { AppStackParamList } from "../types/navigation";

type Props = NativeStackScreenProps<AppStackParamList, "DestinationDetail">;

export function DestinationDetailScreen({ route, navigation }: Props) {
  const { destinationKey } = route.params;
  const { tours, getDestinationBySlugOrState } = useCatalog();
  const [searchQuery, setSearchQuery] = useState("");
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [enquiryVisible, setEnquiryVisible] = useState(false);

  const destination = getDestinationBySlugOrState(destinationKey);

  const displayName = destination?.name || destinationKey;
  const displayState = destination?.state || destinationKey;

  const stateTours = useMemo(() => {
    const targetLower = displayState.toLowerCase();
    const keyLower = destinationKey.toLowerCase();
    return tours.filter((tour) => {
      const tourState = tour.state.toLowerCase();
      return (
        tourState === targetLower ||
        tourState.includes(keyLower) ||
        (keyLower.includes("kashmir") && tourState.includes("kashmir"))
      );
    });
  }, [tours, displayState, destinationKey]);

  const filteredTours = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return stateTours;
    const tokens = q.split(/\s+/).filter(Boolean);
    return stateTours.filter((tour) => {
      const haystack = [
        tour.name,
        tour.state,
        tour.category,
        tour.route || "",
        tour.pickup_location || "",
        tour.short_description || "",
        ...tour.highlights,
      ]
        .join(" ")
        .toLowerCase();
      return tokens.every((tok) => haystack.includes(tok));
    });
  }, [stateTours, searchQuery]);

  const heroSource = resolveDestinationHeroImage(
    displayState,
    destination?.cover_image
  );

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Clean Scenic Hero Image (Image Only + Back Button, No Text Overlay/Scrim) */}
        <View style={styles.heroContainer}>
          <Image
            source={heroSource}
            resizeMode="cover"
            style={styles.heroImage}
          />

          <SafeAreaView edges={["top"]} style={styles.heroTopOverlay}>
            <View style={styles.heroTopRow}>
              <Pressable
                onPress={() => navigation.goBack()}
                accessibilityRole="button"
                accessibilityLabel="Go back"
                hitSlop={10}
                style={({ pressed }) => [
                  styles.backBtn,
                  pressed && styles.backBtnPressed,
                ]}
              >
                <Feather name="arrow-left" size={19} color={COLORS.primaryNavy} />
              </Pressable>

              <Pressable
                onPress={() => setDrawerVisible(true)}
                accessibilityRole="button"
                accessibilityLabel="Open navigation menu"
                hitSlop={10}
                style={({ pressed }) => [
                  styles.backBtn,
                  pressed && styles.backBtnPressed,
                ]}
              >
                <Feather name="menu" size={19} color={COLORS.primaryNavy} />
              </Pressable>
            </View>
          </SafeAreaView>
        </View>

        {/* Search Bar + Package Title Header */}
        <View style={styles.searchSection}>
          <View style={styles.headerMetaRow}>
            <Text style={styles.headerTitle} numberOfLines={1}>
              {displayName} Packages
            </Text>
            <Text style={styles.headerCount}>
              {filteredTours.length}{" "}
              {filteredTours.length === 1 ? "tour" : "tours"}
            </Text>
          </View>

          <View style={styles.searchBarShell}>
            <Feather name="search" size={17} color={COLORS.primaryOrange} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder={`Search ${displayName} tours, cities...`}
              placeholderTextColor={COLORS.textPlaceholder}
              returnKeyType="search"
              style={styles.searchInput}
            />
            {searchQuery.length > 0 ? (
              <Pressable
                onPress={() => setSearchQuery("")}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Clear search"
                style={styles.clearBtn}
              >
                <Feather name="x" size={15} color={COLORS.textMuted} />
              </Pressable>
            ) : null}
          </View>
        </View>

        {/* Simple Packages List */}
        <View style={styles.packagesWrapper}>
          {filteredTours.length > 0 ? (
            filteredTours.map((tour) => (
              <TourPackageCard
                key={tour.id}
                tour={tour}
                onPress={() =>
                  navigation.navigate("PackageDetail", {
                    tourIdOrSlug: tour.slug || tour.id,
                  })
                }
              />
            ))
          ) : (
            <View style={styles.emptyStateCard}>
              <Feather name="search" size={24} color={COLORS.primaryOrange} />
              <Text style={styles.emptyStateTitle}>No matching tours found</Text>
              <Text style={styles.emptyStateDesc}>
                {searchQuery.trim()
                  ? `No ${displayName} packages matched "${searchQuery.trim()}".`
                  : `No published packages available for ${displayName} right now.`}
              </Text>
              {searchQuery.trim() ? (
                <Pressable
                  onPress={() => setSearchQuery("")}
                  style={styles.resetSearchBtn}
                >
                  <Text style={styles.resetSearchText}>Clear Search</Text>
                </Pressable>
              ) : null}
            </View>
          )}
        </View>
      </ScrollView>

      <HamburgerDrawerModal
        visible={drawerVisible}
        activeSection="Destinations"
        onClose={() => setDrawerVisible(false)}
        onSelectTab={(tab) => navigation.navigate("MainTabs", { initialTab: tab })}
        onOpenAllDestinations={() => navigation.navigate("Destinations")}
        onOpenDestination={(key) =>
          navigation.navigate("DestinationDetail", { destinationKey: key })
        }
        onOpenEnquiry={() => setEnquiryVisible(true)}
      />

      <QuickEnquiryModal
        visible={enquiryVisible}
        onClose={() => setEnquiryVisible(false)}
        defaultDestination={displayName}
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
  heroContainer: {
    width: "100%",
    height: 205,
    backgroundColor: COLORS.surfaceSubtle,
    position: "relative",
    overflow: "hidden",
  },
  heroImage: {
    width: "100%",
    height: "100%",
  },
  heroTopOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: SPACING.base,
    paddingTop: SPACING.sm,
  },
  heroTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(255, 255, 255, 0.94)",
    alignItems: "center",
    justifyContent: "center",
    ...(SHADOWS.card || {}),
  },
  backBtnPressed: {
    opacity: 0.85,
  },
  searchSection: {
    paddingHorizontal: SPACING.base,
    paddingTop: SPACING.base,
    paddingBottom: SPACING.sm,
    gap: 10,
  },
  headerMetaRow: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
  },
  headerTitle: {
    fontFamily: FONTS.bold,
    fontSize: 18,
    color: COLORS.primaryNavy,
    flex: 1,
  },
  headerCount: {
    fontFamily: FONTS.semiBold,
    fontSize: 12,
    color: COLORS.primaryOrange,
  },
  searchBarShell: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.skyBlueBorder,
    borderRadius: RADIUS.md + 2,
    paddingHorizontal: SPACING.md,
    minHeight: 46,
    ...(SHADOWS.card || {}),
  },
  searchInput: {
    flex: 1,
    fontFamily: FONTS.medium,
    fontSize: 13.5,
    color: COLORS.navyText,
    marginLeft: 8,
    paddingVertical: 9,
  },
  clearBtn: {
    padding: 5,
  },
  packagesWrapper: {
    paddingHorizontal: SPACING.base,
    paddingTop: SPACING.xs,
  },
  emptyStateCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.xl,
    alignItems: "center",
    gap: 8,
    marginTop: SPACING.md,
  },
  emptyStateTitle: {
    fontFamily: FONTS.bold,
    fontSize: 15,
    color: COLORS.primaryNavy,
    marginTop: 2,
  },
  emptyStateDesc: {
    fontFamily: FONTS.regular,
    fontSize: 12.5,
    lineHeight: 19,
    color: COLORS.textMuted,
    textAlign: "center",
  },
  resetSearchBtn: {
    marginTop: 4,
    backgroundColor: COLORS.primaryOrange,
    paddingHorizontal: SPACING.base,
    paddingVertical: 9,
    borderRadius: RADIUS.md,
  },
  resetSearchText: {
    fontFamily: FONTS.bold,
    fontSize: 12.5,
    color: COLORS.white,
  },
});
