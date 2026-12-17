import React, { useMemo, useState } from "react";
import {
  Image,
  Pressable,
  RefreshControl,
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
import { resolvePublicOrRemoteImage } from "../constants/publicImages";
import { COLORS, FONTS, RADIUS, SHADOWS, SPACING } from "../constants/theme";
import { useCatalog } from "../context/CatalogContext";
import { AppStackParamList, MainTabKey } from "../types/navigation";

type Props = NativeStackScreenProps<AppStackParamList, "Destinations">;

export function DestinationsScreen({ navigation }: Props) {
  const { destinations, isRefreshing, refreshCatalog } = useCatalog();
  const [searchQuery, setSearchQuery] = useState("");
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [enquiryVisible, setEnquiryVisible] = useState(false);

  const filteredDestinations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return destinations;
    return destinations.filter((dest) => {
      const haystack = [
        dest.name,
        dest.state,
        dest.description || "",
        dest.best_time_to_visit || "",
        ...(dest.attractions || []).map((a) =>
          typeof a === "string" ? a : a.name
        ),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [destinations, searchQuery]);

  const handleSelectTab = (tab: MainTabKey) => {
    navigation.navigate("MainTabs", { initialTab: tab });
  };

  const handleOpenDestination = (destinationKey: string) => {
    navigation.navigate("DestinationDetail", { destinationKey });
  };

  return (
    <View style={styles.root}>
      <StatusBar style="light" />

      {/* Navy Top Header mirroring apps/web/app/destinations/page.tsx */}
      <SafeAreaView edges={["top", "left", "right"]} style={styles.headerSafe}>
        <View style={styles.topNavRow}>
          <Pressable
            onPress={() => navigation.goBack()}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={styles.iconButton}
          >
            <Feather name="arrow-left" size={20} color={COLORS.white} />
          </Pressable>

          <Text style={styles.breadcrumbText}>Home / Destinations</Text>

          <Pressable
            onPress={() => setDrawerVisible(true)}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Open navigation menu"
            style={styles.iconButton}
          >
            <Feather name="menu" size={20} color={COLORS.white} />
          </Pressable>
        </View>

        <View style={styles.heroHeader}>
          <Text style={styles.heroTitle}>Explore Indian Destinations</Text>
          <Text style={styles.heroSubtitle}>
            Discover handpicked holiday regions, local attractions, and tailored
            tour packages across India.
          </Text>

          <View style={styles.searchBar}>
            <Feather name="search" size={16} color={COLORS.primaryOrange} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search Kashmir, Odisha, Rajasthan, Himachal..."
              placeholderTextColor={COLORS.textPlaceholder}
              returnKeyType="search"
              style={styles.searchInput}
            />
            {searchQuery.length > 0 ? (
              <Pressable onPress={() => setSearchQuery("")} hitSlop={8}>
                <Feather name="x-circle" size={16} color={COLORS.textMuted} />
              </Pressable>
            ) : null}
          </View>
        </View>
      </SafeAreaView>

      {/* Main Content */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={refreshCatalog}
            tintColor={COLORS.primaryOrange}
            colors={[COLORS.primaryOrange]}
          />
        }
      >
        {filteredDestinations.length === 0 ? (
          <View style={styles.emptyCard}>
            <Feather name="map-pin" size={34} color={COLORS.primaryOrange} />
            <Text style={styles.emptyTitle}>
              {searchQuery
                ? "No destinations match your search"
                : "No published destinations yet"}
            </Text>
            <Text style={styles.emptySub}>
              Explore all our tour packages across India in the meantime.
            </Text>
            <Pressable
              onPress={() =>
                searchQuery
                  ? setSearchQuery("")
                  : navigation.navigate("MainTabs", { initialTab: "Packages" })
              }
              style={styles.emptyBtn}
            >
              <Text style={styles.emptyBtnText}>
                {searchQuery ? "Clear Search" : "Browse All Packages"}
              </Text>
              <Feather name="arrow-right" size={15} color={COLORS.white} />
            </Pressable>
          </View>
        ) : (
          <View style={styles.cardsColumn}>
            {filteredDestinations.map((dest) => {
              const coverImg = resolvePublicOrRemoteImage(
                dest.cover_image,
                dest.state
              );
              const count = dest.tourCount || 1;
              return (
                <Pressable
                  key={dest.id}
                  onPress={() => handleOpenDestination(dest.slug || dest.state)}
                  accessibilityRole="button"
                  accessibilityLabel={`Explore ${dest.name}`}
                  style={({ pressed }) => [
                    styles.card,
                    pressed && styles.cardPressed,
                  ]}
                >
                  <View style={styles.cardImageWrap}>
                    <Image
                      source={coverImg}
                      style={styles.cardImage}
                      resizeMode="cover"
                    />
                    <View style={styles.countBadge}>
                      <Feather name="briefcase" size={11} color={COLORS.white} />
                      <Text style={styles.countBadgeText}>
                        {count} {count === 1 ? "Tour" : "Tours"}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.cardBody}>
                    <Text style={styles.stateEyebrow}>{dest.state}</Text>
                    <Text style={styles.cardTitle}>{dest.name}</Text>
                    <Text style={styles.cardDesc} numberOfLines={2}>
                      {dest.description ||
                        `Explore ${dest.name} tour packages and travel guide.`}
                    </Text>

                    {dest.best_time_to_visit ? (
                      <View style={styles.bestTimeRow}>
                        <Feather
                          name="calendar"
                          size={12}
                          color={COLORS.primaryOrange}
                        />
                        <Text style={styles.bestTimeText} numberOfLines={1}>
                          Best time: {dest.best_time_to_visit}
                        </Text>
                      </View>
                    ) : null}

                    <View style={styles.cardFooter}>
                      <Text style={styles.exploreText}>
                        Explore Destination
                      </Text>
                      <Feather
                        name="arrow-right"
                        size={16}
                        color={COLORS.primaryNavy}
                      />
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>

      <HamburgerDrawerModal
        visible={drawerVisible}
        activeSection="Destinations"
        onClose={() => setDrawerVisible(false)}
        onSelectTab={handleSelectTab}
        onOpenAllDestinations={() => setDrawerVisible(false)}
        onOpenDestination={handleOpenDestination}
        onOpenEnquiry={() => setEnquiryVisible(true)}
      />

      <QuickEnquiryModal
        visible={enquiryVisible}
        onClose={() => setEnquiryVisible(false)}
        defaultDestination="Custom India Holiday"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  headerSafe: {
    backgroundColor: COLORS.primaryNavy,
  },
  topNavRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SPACING.base,
    paddingTop: SPACING.xs,
    paddingBottom: SPACING.xs,
  },
  iconButton: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.lg,
    backgroundColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  breadcrumbText: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: "#CBD5E1",
  },
  heroHeader: {
    paddingHorizontal: SPACING.base,
    paddingTop: SPACING.xs,
    paddingBottom: SPACING.lg,
  },
  heroTitle: {
    fontFamily: FONTS.bold,
    fontSize: 22,
    color: COLORS.white,
    textAlign: "center",
  },
  heroSubtitle: {
    fontFamily: FONTS.regular,
    fontSize: 12.5,
    color: "#E2E8F0",
    textAlign: "center",
    marginTop: 4,
    lineHeight: 18,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 12,
    height: 44,
    marginTop: SPACING.md,
  },
  searchInput: {
    flex: 1,
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.textPrimary,
    paddingVertical: 0,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.base,
    paddingBottom: SPACING.xxl,
    maxWidth: 520,
    width: "100%",
    alignSelf: "center",
  },
  cardsColumn: {
    gap: SPACING.base,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xxl,
    borderWidth: 1,
    borderColor: COLORS.skyBlueBorder,
    overflow: "hidden",
    ...(SHADOWS.card || {}),
  },
  cardPressed: {
    transform: [{ scale: 0.99 }],
  },
  cardImageWrap: {
    position: "relative",
    width: "100%",
    height: 186,
    backgroundColor: "#E2E8F0",
  },
  cardImage: {
    width: "100%",
    height: "100%",
  },
  countBadge: {
    position: "absolute",
    top: 12,
    right: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(8, 43, 80, 0.88)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  countBadgeText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: COLORS.white,
  },
  cardBody: {
    padding: SPACING.base,
  },
  stateEyebrow: {
    fontFamily: FONTS.bold,
    fontSize: 10.5,
    color: COLORS.primaryOrange,
    textTransform: "uppercase",
    letterSpacing: 0.7,
    marginBottom: 2,
  },
  cardTitle: {
    fontFamily: FONTS.bold,
    fontSize: 18,
    color: COLORS.primaryNavy,
    marginBottom: 5,
  },
  cardDesc: {
    fontFamily: FONTS.regular,
    fontSize: 12.5,
    color: COLORS.textMuted,
    lineHeight: 18,
  },
  bestTimeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 8,
  },
  bestTimeText: {
    flex: 1,
    fontFamily: FONTS.medium,
    fontSize: 11.5,
    color: COLORS.textMuted,
  },
  cardFooter: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#E5EAF1",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  exploreText: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.primaryNavy,
  },
  emptyCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xxl,
    borderWidth: 1,
    borderColor: COLORS.skyBlueBorder,
    padding: SPACING.xxl,
    alignItems: "center",
  },
  emptyTitle: {
    fontFamily: FONTS.bold,
    fontSize: 17,
    color: COLORS.primaryNavy,
    marginTop: 12,
    textAlign: "center",
  },
  emptySub: {
    fontFamily: FONTS.regular,
    fontSize: 12.5,
    color: COLORS.textMuted,
    marginTop: 6,
    textAlign: "center",
    lineHeight: 18,
  },
  emptyBtn: {
    marginTop: SPACING.md,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: COLORS.primaryOrange,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: RADIUS.lg,
  },
  emptyBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.white,
  },
});
