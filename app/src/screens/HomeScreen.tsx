import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { Feather, Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { QuickEnquiryModal } from "../components/QuickEnquiryModal";
import { TourPackageCard } from "../components/TourPackageCard";
import {
  PUBLIC_IMAGES,
  resolvePublicOrRemoteImage,
} from "../constants/publicImages";
import { COLORS, FONTS, RADIUS, SHADOWS, SPACING } from "../constants/theme";
import { useCatalog } from "../context/CatalogContext";
import { useAuth } from "../hooks/useAuth";
import {
  AppStackParamList,
  MainTabKey,
  PackagesFilterPreset,
} from "../types/navigation";

interface HomeScreenProps {
  onSwitchTab: (tab: MainTabKey, preset?: PackagesFilterPreset) => void;
  onOpenPackage: (tourIdOrSlug: string) => void;
  onOpenDestination: (destinationKey: string) => void;
  onOpenAllDestinations: () => void;
  onOpenMenu: () => void;
}

const HERO_SLIDES = [
  {
    id: "india",
    tag: "INCREDIBLE INDIA · ALL 28 STATES",
    title: "Explore Handcrafted Domestic Holidays",
    subtitle: "Verified stays, private transfers & 24/7 on-trip travel support.",
    image: PUBLIC_IMAGES.heroMobile,
    targetState: "",
  },
  {
    id: "kashmir",
    tag: "PARADISE ON EARTH · HIMALAYAN ESCAPES",
    title: "Magical Kashmir & Dal Lake Stays",
    subtitle: "Shikara rides, Gulmarg Gondola snow peaks & Pahalgam pine valleys.",
    image: PUBLIC_IMAGES.heroKashmir,
    targetState: "Jammu & Kashmir",
  },
  {
    id: "odisha",
    tag: "SOUL OF ODISHA · HERITAGE, ART & NATURE",
    title: "Ancient Temples, Crafts & Wetlands",
    subtitle: "Puri, UNESCO Konark Sun Temple, Raghurajpur art & Chilika lagoons.",
    image: PUBLIC_IMAGES.heroOdisha,
    targetState: "Odisha",
  },
  {
    id: "rajasthan",
    tag: "LAND OF KINGS · ROYAL HERITAGE",
    title: "Majestic Forts & Palaces of Rajasthan",
    subtitle: "Jaipur Amber Fort, Jodhpur Mehrangarh & Udaipur Lake Pichola.",
    image: PUBLIC_IMAGES.heroRajasthan,
    targetState: "Rajasthan",
  },
];

const TRAVELER_STORIES = [
  {
    id: "t1",
    name: "Rahul & Sneha Verma",
    trip: "Kashmir 5N/6D Winter Tour",
    quote:
      "Seamless airport pickup, warm Dal Lake houseboat hospitality, and a super courteous driver throughout Gulmarg and Pahalgam.",
    avatar: PUBLIC_IMAGES.travelerRahul,
  },
  {
    id: "t2",
    name: "Priya Nair",
    trip: "Odisha Art & Heritage Circuit",
    quote:
      "Meeting Pattachitra master artists in Raghurajpur and visiting Konark at sunrise was unforgettable. Perfectly curated!",
    avatar: PUBLIC_IMAGES.travelerPriya,
  },
  {
    id: "t3",
    name: "Amit Kulkarni",
    trip: "Royal Rajasthan Family Holiday",
    quote:
      "Every boutique heritage hotel and private cab transfer across Jaipur, Jodhpur, and Udaipur exceeded our family's expectations.",
    avatar: PUBLIC_IMAGES.travelerAmit,
  },
];

const TRUST_PILLARS = [
  {
    icon: "sliders" as const,
    title: "100% Customizable",
    sub: "Tailored itineraries",
  },
  {
    icon: "award" as const,
    title: "Best Price Assured",
    sub: "Transparent quotes",
  },
  {
    icon: "headphones" as const,
    title: "24/7 Trip Support",
    sub: "Dedicated coordinator",
  },
  {
    icon: "shield" as const,
    title: "Verified Partners",
    sub: "Stays & private cabs",
  },
];

export function HomeScreen({
  onSwitchTab,
  onOpenPackage,
  onOpenDestination,
  onOpenAllDestinations,
  onOpenMenu,
}: HomeScreenProps) {
  const navigation =
    useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const { canAccessApp } = useAuth();
  const { tours, destinations, isRefreshing, refreshCatalog } =
    useCatalog();

  const [activeMode, setActiveMode] = useState<"packages" | "destinations">(
    "packages"
  );
  const [searchText, setSearchText] = useState("");
  const [selectedStateLabel, setSelectedStateLabel] = useState<string>("");
  const [selectedDuration, setSelectedDuration] = useState<string>("all");
  const [isDurationDropdownOpen, setIsDurationDropdownOpen] = useState(false);
  const [travellerIdx, setTravellerIdx] = useState(0);
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [enquiryVisible, setEnquiryVisible] = useState(false);
  const [enquiryDestination, setEnquiryDestination] = useState(
    "Custom Domestic Holiday"
  );

  const TRAVELLER_CHOICES = [
    "2 Travellers",
    "4 Travellers",
    "Family Group",
    "Solo Trip",
  ];

  const durationOptions = useMemo(() => {
    const scopedTours = selectedStateLabel
      ? tours.filter((t) =>
          t.state.toLowerCase().includes(selectedStateLabel.toLowerCase())
        )
      : tours;
    const pool = scopedTours.length > 0 ? scopedTours : tours;

    const countsByDays = new Map<
      number,
      { days: number; nights: number; count: number }
    >();
    for (const tour of pool) {
      const days = Math.max(1, Number(tour.days) || 1);
      const nights = Math.max(0, Number(tour.nights) || days - 1);
      const existing = countsByDays.get(days);
      if (existing) {
        existing.count += 1;
      } else {
        countsByDays.set(days, { days, nights, count: 1 });
      }
    }

    const sorted = Array.from(countsByDays.values()).sort(
      (a, b) => a.days - b.days
    );

    return [
      {
        value: "all",
        label: "All Durations",
        sublabel: `${pool.length} ${pool.length === 1 ? "package" : "packages"}`,
        count: pool.length,
      },
      ...sorted.map((item) => ({
        value: `${item.days}d`,
        label: `${item.days} Days / ${item.nights} Nights`,
        sublabel: `${item.count} ${item.count === 1 ? "Tour" : "Tours"}`,
        count: item.count,
      })),
    ];
  }, [tours, selectedStateLabel]);

  const selectedDurationObj =
    durationOptions.find((opt) => opt.value === selectedDuration) ||
    durationOptions[0] || {
      value: "all",
      label: "All Durations",
      sublabel: "From catalog",
      count: tours.length,
    };

  const { width: windowWidth } = useWindowDimensions();
  const heroCardWidth = Math.min(windowWidth, 480) - SPACING.base * 2;
  const heroSnapInterval = heroCardWidth + SPACING.md;

  const heroScrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const isUserDraggingHeroRef = useRef(false);

  const featuredTours = useMemo(() => {
    const feat = tours.filter((t) => t.featured);
    return (feat.length > 0 ? feat : tours).slice(0, 6);
  }, [tours]);

  const popularFeedTours = useMemo(() => tours.slice(0, 4), [tours]);

  const sliderStates = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    const seen = new Set<string>();
    const items: Array<{
      key: string;
      label: string;
      state: string;
      slug: string;
      tourCount: number;
      coverImage: string | null;
    }> = [];

    for (const dest of destinations) {
      const stateKey = dest.state.toLowerCase();
      if (seen.has(stateKey)) continue;
      seen.add(stateKey);
      items.push({
        key: dest.id,
        label: dest.name.includes("Kashmir") ? "Kashmir" : dest.name,
        state: dest.state,
        slug: dest.slug,
        tourCount: dest.tourCount || 1,
        coverImage: dest.cover_image,
      });
    }

    for (const tour of tours) {
      const stateKey = (tour.state || "").trim().toLowerCase();
      if (!stateKey || seen.has(stateKey)) continue;
      seen.add(stateKey);
      const count = tours.filter(
        (t) => t.state.toLowerCase() === stateKey
      ).length;
      items.push({
        key: `state-${stateKey}`,
        label: tour.state.includes("Kashmir") ? "Kashmir" : tour.state,
        state: tour.state,
        slug: stateKey.replace(/[^a-z0-9]+/g, "-"),
        tourCount: count,
        coverImage: tour.cover_image,
      });
    }

    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.state.toLowerCase().includes(q)
    );
  }, [destinations, tours, searchText]);

  useEffect(() => {
    if (HERO_SLIDES.length <= 1 || heroSnapInterval <= 0) return;

    const timer = setInterval(() => {
      if (isUserDraggingHeroRef.current) return;
      setActiveSlide((prev) => {
        const nextIdx = (prev + 1) % HERO_SLIDES.length;
        heroScrollRef.current?.scrollTo({
          x: nextIdx * heroSnapInterval,
          animated: true,
        });
        return nextIdx;
      });
    }, 3500);

    return () => clearInterval(timer);
  }, [heroSnapInterval]);

  const handleHeroScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = e.nativeEvent.contentOffset.x;
    if (heroSnapInterval > 0) {
      const idx = Math.round(offsetX / heroSnapInterval);
      if (idx >= 0 && idx < HERO_SLIDES.length && idx !== activeSlide) {
        setActiveSlide(idx);
      }
    }
  };

  const handleJumpToHeroSlide = (idx: number) => {
    setActiveSlide(idx);
    heroScrollRef.current?.scrollTo({
      x: idx * heroSnapInterval,
      animated: true,
    });
  };

  const handleQuickSearchSubmit = () => {
    setIsSearchExpanded(false);
    setIsDurationDropdownOpen(false);
    onSwitchTab("Packages", {
      search: searchText.trim(),
      state: selectedStateLabel || "all",
      duration: selectedDuration || "all",
    });
  };

  const openCustomEnquiry = (destName = "Custom Domestic Holiday") => {
    setEnquiryDestination(destName);
    setEnquiryVisible(true);
  };

  return (
    <View style={styles.root}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={refreshCatalog}
            tintColor={COLORS.primaryOrange}
            colors={[COLORS.primaryOrange]}
          />
        }
      >
        {/* =================================================================
            1. STAYPATTERN-INSPIRED NAVY TOP BAR & HEADING
           ================================================================= */}
        <View style={styles.topHeaderBg}>
          <View style={styles.topBar}>
            <View style={styles.logoPill}>
              <Image
                source={require("../../assets/brand-logo.png")}
                style={styles.logoImg}
                resizeMode="contain"
                accessibilityLabel="TourTripHolidays Logo"
              />
            </View>

            <Pressable
              onPress={onOpenMenu}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Open navigation menu"
              style={({ pressed }) => [
                styles.hamburgerBtn,
                pressed && styles.hamburgerBtnPressed,
              ]}
            >
              <Feather name="menu" size={20} color={COLORS.white} />
            </Pressable>
          </View>

          <Text style={styles.heroHeadline}>
            Find your perfect holiday in India
          </Text>
        </View>

        {/* =================================================================
            2. FLOATING WHITE TRIP SEARCH CARD (OVERLAPPING NAVY HEADER)
           ================================================================= */}
        <View style={styles.floatingSearchWrapper}>
          <View style={styles.searchHubCard}>
            {/* Segmented Mode Tabs */}
            <View style={styles.modeTabsRow}>
              <Pressable
                onPress={() => setActiveMode("packages")}
                style={[
                  styles.modeTab,
                  activeMode === "packages" && styles.modeTabActive,
                ]}
              >
                <Feather
                  name="briefcase"
                  size={13}
                  color={
                    activeMode === "packages"
                      ? COLORS.white
                      : COLORS.primaryNavy
                  }
                />
                <Text
                  style={[
                    styles.modeTabText,
                    activeMode === "packages" && styles.modeTabTextActive,
                  ]}
                >
                  Packages
                </Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  setActiveMode("destinations");
                  setIsSearchExpanded(true);
                }}
                style={[
                  styles.modeTab,
                  activeMode === "destinations" && styles.modeTabActive,
                ]}
              >
                <Feather
                  name="map-pin"
                  size={13}
                  color={
                    activeMode === "destinations"
                      ? COLORS.white
                      : COLORS.primaryNavy
                  }
                />
                <Text
                  style={[
                    styles.modeTabText,
                    activeMode === "destinations" && styles.modeTabTextActive,
                  ]}
                >
                  Destinations
                </Text>
              </Pressable>
            </View>

            {/* Box 1: Destination / City / State Search */}
            <View
              style={[
                styles.cardFieldBox,
                isSearchExpanded && styles.cardFieldBoxFocused,
              ]}
            >
              <View style={styles.cardFieldLabelRow}>
                <Feather
                  name="map-pin"
                  size={11}
                  color={COLORS.primaryOrange}
                />
                <Text style={styles.cardFieldEyebrow}>
                  DESTINATION, CITY OR PACKAGE
                </Text>
                {(searchText || selectedStateLabel) ? (
                  <Pressable
                    onPress={() => {
                      setSearchText("");
                      setSelectedStateLabel("");
                    }}
                    hitSlop={8}
                    style={styles.fieldResetBtn}
                  >
                    <Text style={styles.fieldResetText}>Reset</Text>
                  </Pressable>
                ) : null}
              </View>

              <TextInput
                value={searchText}
                onFocus={() => setIsSearchExpanded(true)}
                onChangeText={(val) => {
                  setSearchText(val);
                  if (selectedStateLabel) setSelectedStateLabel("");
                  if (!isSearchExpanded) setIsSearchExpanded(true);
                }}
                placeholder={
                  selectedStateLabel || "Anywhere in India"
                }
                placeholderTextColor={
                  selectedStateLabel
                    ? COLORS.primaryNavy
                    : COLORS.textPrimary
                }
                returnKeyType="search"
                onSubmitEditing={handleQuickSearchSubmit}
                style={styles.cardFieldInput}
              />
            </View>

            {/* Expandable State Slider on Tap */}
            {isSearchExpanded ? (
              <View style={styles.stateSliderDrawer}>
                <View style={styles.stateSliderHeader}>
                  <Text style={styles.stateSliderTitle}>
                    SELECT STATE TO EXPLORE
                  </Text>
                  <Pressable
                    onPress={() => setIsSearchExpanded(false)}
                    hitSlop={8}
                    style={styles.closeSliderBtn}
                  >
                    <Feather
                      name="chevron-up"
                      size={14}
                      color={COLORS.primaryNavy}
                    />
                    <Text style={styles.closeSliderText}>Close</Text>
                  </Pressable>
                </View>

                {sliderStates.length > 0 ? (
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    contentContainerStyle={styles.stateSliderContent}
                  >
                    {sliderStates.map((item) => (
                      <Pressable
                        key={item.key}
                        onPress={() => {
                          setSelectedStateLabel(item.state);
                          setSearchText(item.label);
                          setIsSearchExpanded(false);
                        }}
                        style={styles.stateSliderCard}
                      >
                        <Image
                          source={resolvePublicOrRemoteImage(
                            item.coverImage,
                            item.state
                          )}
                          style={styles.stateSliderThumb}
                          resizeMode="cover"
                        />
                        <View style={styles.stateSliderMeta}>
                          <Text
                            style={styles.stateSliderName}
                            numberOfLines={1}
                          >
                            {item.label}
                          </Text>
                          <Text style={styles.stateSliderCount}>
                            {item.tourCount}{" "}
                            {item.tourCount === 1 ? "Tour" : "Tours"}
                          </Text>
                        </View>
                      </Pressable>
                    ))}
                  </ScrollView>
                ) : (
                  <Text style={styles.noStateMatchText}>
                    No matching state found — tap Search to check all tours.
                  </Text>
                )}
              </View>
            ) : null}

            {/* Row 2: Split Duration Dropdown & Travellers Boxes */}
            <View style={styles.splitRowWrap}>
              <Pressable
                onPress={() => {
                  setIsSearchExpanded(false);
                  setIsDurationDropdownOpen((prev) => !prev);
                }}
                accessibilityRole="button"
                accessibilityLabel="Select tour duration"
                style={[
                  styles.splitBox,
                  isDurationDropdownOpen && styles.cardFieldBoxFocused,
                ]}
              >
                <View style={styles.cardFieldLabelRow}>
                  <Feather
                    name="calendar"
                    size={11}
                    color={COLORS.primaryOrange}
                  />
                  <Text style={styles.cardFieldEyebrow}>DURATION</Text>
                  <Feather
                    name={isDurationDropdownOpen ? "chevron-up" : "chevron-down"}
                    size={13}
                    color={COLORS.primaryNavy}
                  />
                </View>
                <Text style={styles.splitValue} numberOfLines={1}>
                  {selectedDurationObj.label}
                </Text>
                <Text style={styles.splitSub} numberOfLines={1}>
                  {selectedDurationObj.sublabel}
                </Text>
              </Pressable>

              <Pressable
                onPress={() =>
                  setTravellerIdx(
                    (prev) => (prev + 1) % TRAVELLER_CHOICES.length
                  )
                }
                style={styles.splitBox}
              >
                <View style={styles.cardFieldLabelRow}>
                  <Feather
                    name="users"
                    size={11}
                    color={COLORS.primaryOrange}
                  />
                  <Text style={styles.cardFieldEyebrow}>TRAVELLERS</Text>
                </View>
                <Text style={styles.splitValue} numberOfLines={1}>
                  {TRAVELLER_CHOICES[travellerIdx]}
                </Text>
                <Text style={styles.splitSub}>Custom tours</Text>
              </Pressable>

              <View style={styles.centerOverlapPill} pointerEvents="none">
                <Text style={styles.centerOverlapPillText}>INDIA</Text>
              </View>
            </View>

            {/* DB-Driven Duration Dropdown List */}
            {isDurationDropdownOpen ? (
              <View style={styles.durationDropdownBox}>
                <View style={styles.stateSliderHeader}>
                  <Text style={styles.stateSliderTitle}>
                    SELECT TRIP DURATION
                  </Text>
                  <Pressable
                    onPress={() => setIsDurationDropdownOpen(false)}
                    hitSlop={8}
                    style={styles.closeSliderBtn}
                  >
                    <Feather
                      name="chevron-up"
                      size={14}
                      color={COLORS.primaryNavy}
                    />
                    <Text style={styles.closeSliderText}>Close</Text>
                  </Pressable>
                </View>

                <View style={styles.durationList}>
                  {durationOptions.map((opt) => {
                    const isSelected = selectedDuration === opt.value;
                    return (
                      <Pressable
                        key={opt.value}
                        onPress={() => {
                          setSelectedDuration(opt.value);
                          setIsDurationDropdownOpen(false);
                        }}
                        style={[
                          styles.durationOptionRow,
                          isSelected && styles.durationOptionRowActive,
                        ]}
                      >
                        <View style={styles.durationOptionLeft}>
                          <Feather
                            name={isSelected ? "check-circle" : "clock"}
                            size={14}
                            color={
                              isSelected
                                ? COLORS.primaryOrange
                                : COLORS.textMuted
                            }
                          />
                          <Text
                            style={[
                              styles.durationOptionText,
                              isSelected && styles.durationOptionTextActive,
                            ]}
                          >
                            {opt.label}
                          </Text>
                        </View>
                        <View
                          style={[
                            styles.durationCountBadge,
                            isSelected && styles.durationCountBadgeActive,
                          ]}
                        >
                          <Text
                            style={[
                              styles.durationCountText,
                              isSelected && styles.durationCountTextActive,
                            ]}
                          >
                            {opt.sublabel}
                          </Text>
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ) : null}

            {/* Primary Orange Full-Width CTA */}
            <Pressable
              onPress={handleQuickSearchSubmit}
              accessibilityRole="button"
              accessibilityLabel="Search packages"
              style={({ pressed }) => [
                styles.searchHeroBtn,
                pressed && styles.searchHeroBtnPressed,
              ]}
            >
              <Feather name="search" size={16} color={COLORS.white} />
              <Text style={styles.searchHeroBtnText}>SEARCH PACKAGES</Text>
            </Pressable>
          </View>
        </View>

        {/* =================================================================
            2B. QUICK ICON CATEGORY STRIP (REFERENCE LAYOUT)
           ================================================================= */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.quickStripScroll}
        >
          {[
            {
              label: "Packages",
              icon: "briefcase" as const,
              bg: "#EEF4FF",
              color: "#2563EB",
              onPress: () => onSwitchTab("Packages"),
            },
            {
              label: "Destinations",
              icon: "map-pin" as const,
              bg: "#FFF3ED",
              color: COLORS.primaryOrange,
              onPress: onOpenAllDestinations,
            },
            {
              label: "Kashmir",
              icon: "compass" as const,
              bg: "#ECFDF5",
              color: "#059669",
              onPress: () => onOpenDestination("jammu-and-kashmir"),
            },
            {
              label: "Odisha",
              icon: "sun" as const,
              bg: "#FEF3C7",
              color: "#D97706",
              onPress: () => onOpenDestination("odisha"),
            },
            {
              label: "Rajasthan",
              icon: "award" as const,
              bg: "#F3E8FF",
              color: "#7C3AED",
              onPress: () => onOpenDestination("rajasthan"),
            },
            {
              label: "Enquire",
              icon: "send" as const,
              bg: "#FFE4E6",
              color: "#E11D48",
              onPress: () => openCustomEnquiry("Custom Domestic Holiday"),
            },
          ].map((item) => (
            <Pressable
              key={item.label}
              onPress={item.onPress}
              style={styles.quickStripItem}
            >
              <View style={[styles.quickIconSquare, { backgroundColor: item.bg }]}>
                <Feather name={item.icon} size={20} color={item.color} />
              </View>
              <Text style={styles.quickStripLabel}>{item.label}</Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* =================================================================
            2C. LOG IN OR SIGN UP CARD (SHOWN WHEN NOT SIGNED IN)
           ================================================================= */}
        {!canAccessApp ? (
          <View style={styles.loginPromptWrap}>
            <View style={styles.loginPromptCard}>
              <View style={styles.loginPromptIconCircle}>
                <Feather name="user" size={18} color={COLORS.primaryOrange} />
              </View>
              <View style={styles.loginPromptTextCol}>
                <Text style={styles.loginPromptTitle}>Log in or sign up</Text>
                <Text style={styles.loginPromptSub} numberOfLines={2}>
                  Save favorite trips, unlock deals and track enquiries.
                </Text>
              </View>
              <Pressable
                onPress={() => navigation.navigate("Login")}
                accessibilityRole="button"
                accessibilityLabel="Login"
                style={styles.loginPromptBtn}
              >
                <Text style={styles.loginPromptBtnText}>LOGIN</Text>
              </Pressable>
            </View>
          </View>
        ) : null}

        {/* =================================================================
            2D. AUTO-SLIDING SCENIC PROMO CAROUSEL (CLEAN IMAGES ONLY)
           ================================================================= */}
        <View style={styles.heroCarouselSection}>
          <ScrollView
            ref={heroScrollRef}
            horizontal
            decelerationRate="fast"
            snapToInterval={heroSnapInterval}
            snapToAlignment="start"
            showsHorizontalScrollIndicator={false}
            onScrollBeginDrag={() => {
              isUserDraggingHeroRef.current = true;
            }}
            onScrollEndDrag={() => {
              isUserDraggingHeroRef.current = false;
            }}
            onMomentumScrollEnd={(e) => {
              isUserDraggingHeroRef.current = false;
              handleHeroScroll(e);
            }}
            contentContainerStyle={styles.heroCarouselContent}
          >
            {HERO_SLIDES.map((slide) => (
              <Pressable
                key={slide.id}
                onPress={() =>
                  slide.targetState
                    ? onOpenDestination(slide.targetState)
                    : onSwitchTab("Packages")
                }
                accessibilityRole="button"
                accessibilityLabel={slide.title}
                style={[styles.heroSlideCard, { width: heroCardWidth }]}
              >
                <Image
                  source={slide.image}
                  style={styles.heroSlideImage}
                  resizeMode="cover"
                />
              </Pressable>
            ))}
          </ScrollView>

          <View style={styles.dotsRow}>
            {HERO_SLIDES.map((s, idx) => (
              <Pressable
                key={s.id}
                hitSlop={8}
                onPress={() => handleJumpToHeroSlide(idx)}
                accessibilityRole="button"
                accessibilityLabel={`Show slide ${idx + 1}`}
                style={[
                  styles.dot,
                  idx === activeSlide && styles.dotActive,
                ]}
              />
            ))}
          </View>
        </View>

        {/* =================================================================
            3. TOP HOLIDAY DESTINATIONS (REAL public/images/destinations/*)
           ================================================================= */}
        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeaderRow}>
            <View>
              <Text style={styles.sectionEyebrow}>EXPLORE INDIA</Text>
              <Text style={styles.sectionTitle}>Top Holiday Destinations</Text>
            </View>
            <Pressable
              onPress={onOpenAllDestinations}
              hitSlop={8}
              style={styles.seeAllBtn}
            >
              <Text style={styles.seeAllText}>See All</Text>
              <Feather
                name="chevron-right"
                size={15}
                color={COLORS.primaryOrange}
              />
            </Pressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalListPad}
          >
            {destinations.map((dest) => {
              const imgSource = resolvePublicOrRemoteImage(
                dest.cover_image,
                dest.state
              );
              const shortName = dest.name.includes("Kashmir")
                ? "Kashmir"
                : dest.name;
              return (
                <Pressable
                  key={dest.id}
                  onPress={() => onOpenDestination(dest.slug)}
                  style={styles.destCard}
                >
                  <Image
                    source={imgSource}
                    style={styles.destCardPhoto}
                    resizeMode="cover"
                  />
                  <View style={styles.destCardFooter}>
                    <Text style={styles.destName} numberOfLines={1}>
                      {shortName}
                    </Text>
                    <Text style={styles.destTourCountSub}>
                      {dest.tourCount || 1}{" "}
                      {(dest.tourCount || 1) === 1 ? "Tour" : "Tours"}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* =================================================================
            4. HANDPICKED FEATURED PACKAGES (HORIZONTAL CAROUSEL)
           ================================================================= */}
        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeaderRow}>
            <View>
              <Text style={styles.sectionEyebrow}>BESTSELLER ITINERARIES</Text>
              <Text style={styles.sectionTitle}>Featured Holiday Packages</Text>
            </View>
            <Pressable
              onPress={() => onSwitchTab("Packages")}
              hitSlop={8}
              style={styles.seeAllBtn}
            >
              <Text style={styles.seeAllText}>All ({tours.length})</Text>
              <Feather
                name="chevron-right"
                size={15}
                color={COLORS.primaryOrange}
              />
            </Pressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalListPad}
          >
            {featuredTours.map((tour) => (
              <TourPackageCard
                key={tour.id}
                tour={tour}
                compact
                minimalSummary
                onPress={() => onOpenPackage(tour.slug)}
              />
            ))}
          </ScrollView>
        </View>

        {/* =================================================================
            6. SCENIC MOUNTAIN BANNER (Image Only, Tappable for Custom Enquiry)
           ================================================================= */}
        <View style={styles.promoSectionPad}>
          <Pressable
            onPress={() => openCustomEnquiry("Custom Domestic Holiday")}
            accessibilityRole="button"
            accessibilityLabel="Plan a custom domestic holiday"
            style={styles.promoBanner}
          >
            <Image
              source={PUBLIC_IMAGES.ctaMountains}
              style={styles.promoBannerImg}
              resizeMode="cover"
            />
          </Pressable>
        </View>

        {/* =================================================================
            7. ALL POPULAR PACKAGES PREVIEW FEED
           ================================================================= */}
        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeaderRow}>
            <View>
              <Text style={styles.sectionEyebrow}>VERIFIED STAYS & TRANSFERS</Text>
              <Text style={styles.sectionTitle}>Popular Domestic Packages</Text>
            </View>
          </View>

          <View style={styles.verticalListPad}>
            {popularFeedTours.map((tour) => (
              <TourPackageCard
                key={tour.id}
                tour={tour}
                minimalSummary
                onPress={() => onOpenPackage(tour.slug)}
              />
            ))}

            <Pressable
              onPress={() => onSwitchTab("Packages")}
              style={styles.viewAllPackagesBtn}
            >
              <Text style={styles.viewAllPackagesText}>
                Browse All {tours.length} Published Packages
              </Text>
              <Feather
                name="arrow-right"
                size={16}
                color={COLORS.primaryNavy}
              />
            </Pressable>
          </View>
        </View>

        {/* =================================================================
            8. TRUST ASSURANCES & VERIFIED TRAVELER STORIES
           ================================================================= */}
        <View style={styles.sectionBlock}>
          <View style={styles.trustGrid}>
            {TRUST_PILLARS.map((item) => (
              <View key={item.title} style={styles.trustCard}>
                <View style={styles.trustIconWrap}>
                  <Feather
                    name={item.icon}
                    size={16}
                    color={COLORS.primaryOrange}
                  />
                </View>
                <Text style={styles.trustTitle}>{item.title}</Text>
                <Text style={styles.trustSub}>{item.sub}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeaderRow}>
            <View>
              <Text style={styles.sectionEyebrow}>HAPPY TRAVELERS</Text>
              <Text style={styles.sectionTitle}>What Guests Say About Us</Text>
            </View>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalListPad}
          >
            {TRAVELER_STORIES.map((story) => (
              <View key={story.id} style={styles.reviewCard}>
                <View style={styles.starsRow}>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Ionicons
                      key={s}
                      name="star"
                      size={13}
                      color="#F59E0B"
                    />
                  ))}
                </View>
                <Text style={styles.reviewQuote} numberOfLines={4}>
                  &ldquo;{story.quote}&rdquo;
                </Text>
                <View style={styles.reviewerRow}>
                  <Image source={story.avatar} style={styles.reviewerAvatar} />
                  <View style={styles.reviewerMeta}>
                    <Text style={styles.reviewerName}>{story.name}</Text>
                    <Text style={styles.reviewerTrip}>{story.trip}</Text>
                  </View>
                </View>
              </View>
            ))}
          </ScrollView>
        </View>
      </ScrollView>

      <QuickEnquiryModal
        visible={enquiryVisible}
        onClose={() => setEnquiryVisible(false)}
        defaultDestination={enquiryDestination}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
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
  topHeaderBg: {
    backgroundColor: COLORS.primaryNavy,
    paddingTop: SPACING.sm + 2,
    paddingBottom: 42,
    paddingHorizontal: SPACING.base,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: SPACING.md,
  },
  hamburgerBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.14)",
    alignItems: "center",
    justifyContent: "center",
  },
  hamburgerBtnPressed: {
    backgroundColor: "rgba(255,255,255,0.24)",
  },
  logoPill: {
    backgroundColor: "rgba(255,255,255,0.98)",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: RADIUS.md,
  },
  logoImg: {
    width: 136,
    height: 32,
  },
  heroHeadline: {
    fontFamily: FONTS.bold,
    fontSize: 20,
    color: COLORS.white,
    lineHeight: 26,
    marginBottom: 4,
  },
  floatingSearchWrapper: {
    paddingHorizontal: SPACING.base,
    marginTop: -24,
  },
  searchHubCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xxl,
    borderWidth: 1,
    borderColor: COLORS.skyBlueBorder,
    padding: SPACING.md,
    gap: 10,
    ...(SHADOWS.card || {}),
  },
  modeTabsRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F1F5F9",
    borderRadius: RADIUS.lg,
    padding: 4,
    gap: 4,
  },
  modeTab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingVertical: 9,
    borderRadius: RADIUS.md,
  },
  modeTabActive: {
    backgroundColor: COLORS.primaryNavy,
  },
  modeTabText: {
    fontFamily: FONTS.semiBold,
    fontSize: 12,
    color: COLORS.primaryNavy,
  },
  modeTabTextActive: {
    color: COLORS.white,
  },
  cardFieldBox: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 12,
    paddingVertical: 9,
    backgroundColor: COLORS.white,
  },
  cardFieldBoxFocused: {
    borderColor: COLORS.primaryOrange,
  },
  cardFieldLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 2,
  },
  cardFieldEyebrow: {
    fontFamily: FONTS.bold,
    fontSize: 10,
    color: COLORS.textMuted,
    letterSpacing: 0.6,
    flex: 1,
  },
  fieldResetBtn: {
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  fieldResetText: {
    fontFamily: FONTS.bold,
    fontSize: 10.5,
    color: COLORS.primaryOrange,
  },
  cardFieldInput: {
    fontFamily: FONTS.bold,
    fontSize: 16,
    color: COLORS.primaryNavy,
    paddingVertical: 2,
  },
  splitRowWrap: {
    flexDirection: "row",
    gap: 8,
    position: "relative",
  },
  splitBox: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 11,
    paddingVertical: 9,
    backgroundColor: COLORS.white,
  },
  splitValue: {
    fontFamily: FONTS.bold,
    fontSize: 13.5,
    color: COLORS.primaryNavy,
    marginTop: 1,
  },
  splitSub: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 1,
  },
  durationDropdownBox: {
    borderWidth: 1,
    borderColor: COLORS.skyBlueBorder,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surfaceSubtle,
    padding: 10,
  },
  durationList: {
    gap: 6,
  },
  durationOptionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  durationOptionRowActive: {
    borderColor: COLORS.primaryOrange,
    backgroundColor: "#FFF7F4",
  },
  durationOptionLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  durationOptionText: {
    fontFamily: FONTS.semiBold,
    fontSize: 12.5,
    color: COLORS.primaryNavy,
  },
  durationOptionTextActive: {
    fontFamily: FONTS.bold,
    color: COLORS.primaryNavy,
  },
  durationCountBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surfaceSubtle,
  },
  durationCountBadgeActive: {
    backgroundColor: COLORS.primaryOrange,
  },
  durationCountText: {
    fontFamily: FONTS.semiBold,
    fontSize: 10.5,
    color: COLORS.textMuted,
  },
  durationCountTextActive: {
    color: COLORS.white,
  },
  centerOverlapPill: {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: [{ translateX: -22 }, { translateY: -11 }],
    backgroundColor: COLORS.primaryNavy,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  centerOverlapPillText: {
    fontFamily: FONTS.bold,
    fontSize: 9.5,
    color: COLORS.white,
    letterSpacing: 0.5,
  },
  searchHeroBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 48,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.primaryOrange,
    ...(SHADOWS.primaryButton || {}),
  },
  searchHeroBtnPressed: {
    backgroundColor: COLORS.primaryOrangePressed,
  },
  searchHeroBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: COLORS.white,
    letterSpacing: 0.5,
  },
  quickStripScroll: {
    paddingHorizontal: SPACING.base,
    paddingTop: SPACING.lg,
    gap: 14,
  },
  quickStripItem: {
    alignItems: "center",
    width: 64,
    gap: 6,
  },
  quickIconSquare: {
    width: 50,
    height: 50,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  quickStripLabel: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.primaryNavy,
    textAlign: "center",
  },
  loginPromptWrap: {
    paddingHorizontal: SPACING.base,
    marginTop: SPACING.lg,
  },
  loginPromptCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.skyBlueBorder,
    paddingHorizontal: 13,
    paddingVertical: 12,
    ...(SHADOWS.card || {}),
  },
  loginPromptIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#FFF3ED",
    alignItems: "center",
    justifyContent: "center",
  },
  loginPromptTextCol: {
    flex: 1,
  },
  loginPromptTitle: {
    fontFamily: FONTS.bold,
    fontSize: 13.5,
    color: COLORS.primaryNavy,
  },
  loginPromptSub: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    color: COLORS.textMuted,
    lineHeight: 15,
    marginTop: 1,
  },
  loginPromptBtn: {
    backgroundColor: COLORS.primaryNavy,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: RADIUS.md,
  },
  loginPromptBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 11.5,
    color: COLORS.white,
    letterSpacing: 0.4,
  },
  heroCarouselSection: {
    marginTop: SPACING.lg,
  },
  heroCarouselContent: {
    paddingHorizontal: SPACING.base,
    gap: SPACING.md,
  },
  heroSlideCard: {
    height: 184,
    borderRadius: RADIUS.xl,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: COLORS.skyBlueBorder,
  },
  heroSlideImage: {
    width: "100%",
    height: "100%",
    borderRadius: RADIUS.xl,
  },
  dotsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 10,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#CBD5E1",
  },
  dotActive: {
    width: 18,
    backgroundColor: COLORS.primaryOrange,
  },
  stateSliderDrawer: {
    marginTop: 12,
    paddingTop: 11,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  stateSliderHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 9,
  },
  stateSliderTitle: {
    fontFamily: FONTS.bold,
    fontSize: 10.5,
    letterSpacing: 0.7,
    color: COLORS.primaryOrange,
  },
  closeSliderBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.skyBlue,
  },
  closeSliderText: {
    fontFamily: FONTS.semiBold,
    fontSize: 11,
    color: COLORS.primaryNavy,
  },
  stateSliderContent: {
    gap: 10,
    paddingBottom: 2,
  },
  stateSliderCard: {
    width: 118,
    borderRadius: RADIUS.md + 2,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceSubtle,
    overflow: "hidden",
  },
  stateSliderThumb: {
    width: "100%",
    height: 68,
  },
  stateSliderMeta: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    backgroundColor: COLORS.white,
  },
  stateSliderName: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.primaryNavy,
  },
  stateSliderCount: {
    fontFamily: FONTS.medium,
    fontSize: 10.5,
    color: COLORS.primaryOrange,
  },
  noStateMatchText: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: COLORS.textMuted,
    paddingVertical: 6,
  },
  sectionBlock: {
    marginTop: SPACING.xl,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    paddingHorizontal: SPACING.base,
    marginBottom: SPACING.md,
  },
  sectionEyebrow: {
    fontFamily: FONTS.bold,
    fontSize: 10,
    color: COLORS.primaryOrange,
    letterSpacing: 0.8,
  },
  sectionTitle: {
    fontFamily: FONTS.bold,
    fontSize: 18,
    color: COLORS.primaryNavy,
    marginTop: 1,
  },
  seeAllBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    paddingBottom: 2,
  },
  seeAllText: {
    fontFamily: FONTS.bold,
    fontSize: 12.5,
    color: COLORS.primaryOrange,
  },
  horizontalListPad: {
    paddingHorizontal: SPACING.base,
  },
  verticalListPad: {
    paddingHorizontal: SPACING.base,
  },
  destCard: {
    width: 148,
    borderRadius: RADIUS.lg + 2,
    overflow: "hidden",
    marginRight: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  destCardPhoto: {
    width: "100%",
    height: 138,
  },
  destCardFooter: {
    paddingHorizontal: 10,
    paddingVertical: 9,
    backgroundColor: COLORS.white,
  },
  destName: {
    fontFamily: FONTS.bold,
    fontSize: 13.5,
    color: COLORS.primaryNavy,
  },
  destTourCountSub: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.primaryOrange,
    marginTop: 1,
  },
  themeCard: {
    width: 156,
    borderRadius: RADIUS.lg,
    overflow: "hidden",
    marginRight: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  themeCardPhoto: {
    width: "100%",
    height: 92,
  },
  themeCardFooter: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: COLORS.white,
  },
  themeTitle: {
    fontFamily: FONTS.bold,
    fontSize: 12.5,
    lineHeight: 17,
    color: COLORS.primaryNavy,
  },
  themeCount: {
    fontFamily: FONTS.medium,
    fontSize: 10.5,
    color: COLORS.textMuted,
    marginTop: 1,
  },
  promoSectionPad: {
    paddingHorizontal: SPACING.base,
    marginTop: SPACING.xl,
  },
  promoBanner: {
    height: 170,
    borderRadius: RADIUS.xl + 2,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  promoBannerImg: {
    width: "100%",
    height: "100%",
    borderRadius: RADIUS.xl + 2,
  },
  viewAllPackagesBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.skyBlueBorder,
    paddingVertical: 14,
    borderRadius: RADIUS.md,
    marginTop: 4,
  },
  viewAllPackagesText: {
    fontFamily: FONTS.bold,
    fontSize: 13.5,
    color: COLORS.primaryNavy,
  },
  trustGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: SPACING.base,
    gap: 10,
  },
  trustCard: {
    width: "48%",
    flexGrow: 1,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
  },
  trustIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: "#FFF3ED",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 7,
  },
  trustTitle: {
    fontFamily: FONTS.bold,
    fontSize: 12.5,
    color: COLORS.primaryNavy,
  },
  trustSub: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 1,
  },
  reviewCard: {
    width: 268,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.base,
    marginRight: SPACING.md,
  },
  starsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginBottom: 8,
  },
  reviewQuote: {
    fontFamily: FONTS.regular,
    fontSize: 12.5,
    lineHeight: 19,
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  reviewerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  reviewerAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  reviewerMeta: {
    flex: 1,
  },
  reviewerName: {
    fontFamily: FONTS.bold,
    fontSize: 12.5,
    color: COLORS.primaryNavy,
  },
  reviewerTrip: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.primaryOrange,
  },
});
