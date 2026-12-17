import React, { useEffect, useMemo, useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { TourPackageCard } from "../components/TourPackageCard";
import { COLORS, FONTS, RADIUS, SPACING } from "../constants/theme";
import { useCatalog } from "../context/CatalogContext";
import { PackagesFilterPreset } from "../types/navigation";

interface ExplorePackagesScreenProps {
  preset?: PackagesFilterPreset;
  onOpenPackage: (tourIdOrSlug: string) => void;
  onOpenMenu?: () => void;
}

type SortKey = "featured" | "price-asc" | "duration-asc";

export function ExplorePackagesScreen({
  preset,
  onOpenPackage,
  onOpenMenu,
}: ExplorePackagesScreenProps) {
  const { tours, destinations, categories, isRefreshing, refreshCatalog } =
    useCatalog();

  const [searchQuery, setSearchQuery] = useState(preset?.search || "");
  const [selectedState, setSelectedState] = useState(preset?.state || "all");
  const [selectedCategory, setSelectedCategory] = useState(
    preset?.category || "all"
  );
  const [selectedDuration, setSelectedDuration] = useState(
    preset?.duration || "all"
  );
  const [sortBy, setSortBy] = useState<SortKey>("featured");

  useEffect(() => {
    if (!preset) return;
    if (preset.search !== undefined) setSearchQuery(preset.search);
    if (preset.state !== undefined) setSelectedState(preset.state || "all");
    if (preset.category !== undefined) {
      setSelectedCategory(preset.category || "all");
    }
    if (preset.duration !== undefined) {
      setSelectedDuration(preset.duration || "all");
    }
  }, [preset]);

  const filteredTours = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return tours
      .filter((tour) => {
        if (selectedState !== "all") {
          const ts = tour.state.toLowerCase();
          const target = selectedState.toLowerCase();
          const stateMatch =
            ts.includes(target) ||
            target.includes(ts) ||
            (target.includes("kashmir") && ts.includes("kashmir"));
          if (!stateMatch) return false;
        }

        if (selectedCategory !== "all") {
          if (tour.category.toLowerCase() !== selectedCategory.toLowerCase()) {
            return false;
          }
        }

        if (selectedDuration && selectedDuration !== "all") {
          const exactDayMatch = selectedDuration.match(/^(\d+)d$/i);
          if (exactDayMatch) {
            const targetDays = Number(exactDayMatch[1]);
            if (tour.days !== targetDays) {
              return false;
            }
          } else {
            if (
              selectedDuration.includes("4–5") &&
              (tour.days < 4 || tour.days > 5)
            ) {
              return false;
            }
            if (
              selectedDuration.includes("6–8") &&
              (tour.days < 6 || tour.days > 8)
            ) {
              return false;
            }
            if (selectedDuration.includes("9+") && tour.days < 9) {
              return false;
            }
          }
        }

        if (q) {
          const haystack = [
            tour.name,
            tour.state,
            tour.destination?.name || "",
            tour.category,
            tour.route || "",
            tour.pickup_location || "",
            tour.short_description || "",
            tour.description || "",
            ...tour.highlights,
            ...tour.itinerary.map((d) => `${d.title} ${d.description}`),
          ]
            .join(" ")
            .toLowerCase();

          const tokens = q.split(/\s+/).filter(Boolean);
          if (!tokens.every((tok) => haystack.includes(tok))) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === "price-asc") {
          const pa = a.discounted_price || a.price || Number.MAX_SAFE_INTEGER;
          const pb = b.discounted_price || b.price || Number.MAX_SAFE_INTEGER;
          return pa - pb;
        }
        if (sortBy === "duration-asc") {
          return a.days - b.days;
        }
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return 0;
      });
  }, [tours, searchQuery, selectedState, selectedCategory, selectedDuration, sortBy]);

  const hasFilters =
    searchQuery.trim().length > 0 ||
    selectedState !== "all" ||
    selectedCategory !== "all" ||
    selectedDuration !== "all";

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedState("all");
    setSelectedCategory("all");
    setSelectedDuration("all");
  };

  return (
    <View style={styles.root}>
      {/* Sticky Search & Filter Header */}
      <View style={styles.topHeader}>
        <View style={styles.headerTopRow}>
          <View style={styles.headerTitleCol}>
            <Text style={styles.headerTitle}>Holiday Packages</Text>
            <Text style={styles.headerSub}>
              Search destinations, cities, states & curated travel themes
            </Text>
          </View>
          {onOpenMenu ? (
            <Pressable
              onPress={onOpenMenu}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Open navigation menu"
              style={styles.menuButton}
            >
              <Feather name="menu" size={20} color={COLORS.white} />
            </Pressable>
          ) : null}
        </View>

        <View style={styles.searchBar}>
          <Feather name="search" size={17} color={COLORS.primaryOrange} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Kashmir, Odisha, Puri, Gulmarg, Jaipur..."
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
        {/* State / Destination Filter Pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.pillsRow}
        >
          <Pressable
            onPress={() => setSelectedState("all")}
            style={[
              styles.filterPill,
              selectedState === "all" && styles.filterPillActive,
            ]}
          >
            <Text
              style={[
                styles.filterPillText,
                selectedState === "all" && styles.filterPillTextActive,
              ]}
            >
              All States ({tours.length})
            </Text>
          </Pressable>

          {destinations.map((d) => {
            const active =
              selectedState.toLowerCase() === d.state.toLowerCase();
            const label = d.name.includes("Kashmir") ? "Kashmir" : d.name;
            return (
              <Pressable
                key={d.id}
                onPress={() => setSelectedState(active ? "all" : d.state)}
                style={[styles.filterPill, active && styles.filterPillActive]}
              >
                <Text
                  style={[
                    styles.filterPillText,
                    active && styles.filterPillTextActive,
                  ]}
                >
                  {label} ({d.tourCount || 0})
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Category Filter Pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryPillsRow}
        >
          <Pressable
            onPress={() => setSelectedCategory("all")}
            style={[
              styles.catChip,
              selectedCategory === "all" && styles.catChipActive,
            ]}
          >
            <Text
              style={[
                styles.catChipText,
                selectedCategory === "all" && styles.catChipTextActive,
              ]}
            >
              All Themes
            </Text>
          </Pressable>

          {categories.map((cat) => {
            const active =
              selectedCategory.toLowerCase() === cat.name.toLowerCase();
            return (
              <Pressable
                key={cat.name}
                onPress={() =>
                  setSelectedCategory(active ? "all" : cat.name)
                }
                style={[styles.catChip, active && styles.catChipActive]}
              >
                <Text
                  style={[
                    styles.catChipText,
                    active && styles.catChipTextActive,
                  ]}
                >
                  {cat.name}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Toolbar: Result Count, Sort & Reset */}
        <View style={styles.toolbarRow}>
          <Text style={styles.resultCountText}>
            Showing{" "}
            <Text style={styles.resultCountStrong}>{filteredTours.length}</Text>{" "}
            {filteredTours.length === 1 ? "package" : "packages"}
          </Text>

          <View style={styles.toolbarRight}>
            {hasFilters ? (
              <Pressable onPress={resetFilters} style={styles.resetInlineBtn}>
                <Feather
                  name="rotate-ccw"
                  size={12}
                  color={COLORS.primaryOrange}
                />
                <Text style={styles.resetInlineText}>Reset</Text>
              </Pressable>
            ) : null}

            <Pressable
              onPress={() =>
                setSortBy((prev) =>
                  prev === "featured"
                    ? "price-asc"
                    : prev === "price-asc"
                      ? "duration-asc"
                      : "featured"
                )
              }
              style={styles.sortChip}
            >
              <Feather name="sliders" size={12} color={COLORS.primaryNavy} />
              <Text style={styles.sortChipText}>
                {sortBy === "featured"
                  ? "Sort: Popular"
                  : sortBy === "price-asc"
                    ? "Price: Low-High"
                    : "Duration: Short"}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Package Cards or Empty State */}
        <View style={styles.cardsPad}>
          {filteredTours.length === 0 ? (
            <View style={styles.emptyCard}>
              <View style={styles.emptyIconCircle}>
                <Feather name="compass" size={26} color={COLORS.primaryNavy} />
              </View>
              <Text style={styles.emptyTitle}>No Matching Packages Found</Text>
              <Text style={styles.emptySub}>
                Try clearing one of your active filters or searching another
                destination across India.
              </Text>
              <Pressable onPress={resetFilters} style={styles.emptyResetBtn}>
                <Text style={styles.emptyResetText}>Reset All Filters</Text>
              </Pressable>
            </View>
          ) : (
            filteredTours.map((tour) => (
              <TourPackageCard
                key={tour.id}
                tour={tour}
                onPress={() => onOpenPackage(tour.slug)}
              />
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  topHeader: {
    backgroundColor: COLORS.primaryNavy,
    paddingHorizontal: SPACING.base,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.base,
    borderBottomLeftRadius: RADIUS.xl + 2,
    borderBottomRightRadius: RADIUS.xl + 2,
  },
  headerTitle: {
    fontFamily: FONTS.bold,
    fontSize: 20,
    color: COLORS.white,
  },
  headerSub: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: "#CBD5E1",
    marginTop: 1,
    marginBottom: SPACING.md,
  },
  headerTopRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 10,
  },
  headerTitleCol: {
    flex: 1,
  },
  menuButton: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.lg,
    backgroundColor: "rgba(255,255,255,0.14)",
    alignItems: "center",
    justifyContent: "center",
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    minHeight: 46,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontFamily: FONTS.medium,
    fontSize: 13.5,
    color: COLORS.navyText,
    paddingVertical: 10,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: SPACING.xxl,
    maxWidth: 480,
    width: "100%",
    alignSelf: "center",
  },
  pillsRow: {
    paddingHorizontal: SPACING.base,
    paddingTop: SPACING.md,
    gap: 8,
  },
  filterPill: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.skyBlueBorder,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
  },
  filterPillActive: {
    backgroundColor: COLORS.primaryNavy,
    borderColor: COLORS.primaryNavy,
  },
  filterPillText: {
    fontFamily: FONTS.semiBold,
    fontSize: 12,
    color: COLORS.primaryNavy,
  },
  filterPillTextActive: {
    color: COLORS.white,
  },
  categoryPillsRow: {
    paddingHorizontal: SPACING.base,
    paddingTop: 8,
    gap: 7,
  },
  catChip: {
    backgroundColor: COLORS.surfaceSubtle,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  catChipActive: {
    backgroundColor: COLORS.primaryOrange,
    borderColor: COLORS.primaryOrange,
  },
  catChipText: {
    fontFamily: FONTS.medium,
    fontSize: 11.5,
    color: COLORS.textPrimary,
  },
  catChipTextActive: {
    fontFamily: FONTS.bold,
    color: COLORS.white,
  },
  toolbarRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.md,
  },
  resultCountText: {
    fontFamily: FONTS.regular,
    fontSize: 12.5,
    color: COLORS.textMuted,
  },
  resultCountStrong: {
    fontFamily: FONTS.bold,
    color: COLORS.primaryNavy,
  },
  toolbarRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  resetInlineBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  resetInlineText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.primaryOrange,
  },
  sortChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.sm,
  },
  sortChipText: {
    fontFamily: FONTS.semiBold,
    fontSize: 11.5,
    color: COLORS.primaryNavy,
  },
  cardsPad: {
    paddingHorizontal: SPACING.base,
  },
  emptyCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.xl,
    alignItems: "center",
    marginTop: SPACING.sm,
  },
  emptyIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.skyBlue,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SPACING.md,
  },
  emptyTitle: {
    fontFamily: FONTS.bold,
    fontSize: 16,
    color: COLORS.primaryNavy,
    marginBottom: 4,
  },
  emptySub: {
    fontFamily: FONTS.regular,
    fontSize: 12.5,
    lineHeight: 18,
    color: COLORS.textMuted,
    textAlign: "center",
    marginBottom: SPACING.base,
  },
  emptyResetBtn: {
    backgroundColor: COLORS.primaryNavy,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
  },
  emptyResetText: {
    fontFamily: FONTS.bold,
    fontSize: 12.5,
    color: COLORS.white,
  },
});
