import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import { COLORS, FONTS, RADIUS, SPACING } from "../constants/theme";
import { useAuth } from "../hooks/useAuth";
import { useCatalog } from "../context/CatalogContext";
import { AppStackParamList, MainTabKey } from "../types/navigation";

interface HamburgerDrawerModalProps {
  visible: boolean;
  activeSection?: "Home" | "Packages" | "Destinations" | "Saved" | "Profile";
  onClose: () => void;
  onSelectTab: (tab: MainTabKey) => void;
  onOpenAllDestinations: () => void;
  onOpenDestination: (destinationKey: string) => void;
  onOpenEnquiry: () => void;
}

const SCREEN_WIDTH = Dimensions.get("window").width;
const DRAWER_WIDTH = Math.min(SCREEN_WIDTH * 0.88, 380);

export function HamburgerDrawerModal({
  visible,
  activeSection = "Home",
  onClose,
  onSelectTab,
  onOpenAllDestinations,
  onOpenDestination,
  onOpenEnquiry,
}: HamburgerDrawerModalProps) {
  const navigation =
    useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const { canAccessApp } = useAuth();
  const { destinations } = useCatalog();
  const [destinationsOpen, setDestinationsOpen] = useState(true);
  const slideAnim = useRef(new Animated.Value(DRAWER_WIDTH)).current;

  useEffect(() => {
    if (visible) {
      slideAnim.setValue(DRAWER_WIDTH);
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 240,
        useNativeDriver: true,
      }).start();
    }
  }, [visible, slideAnim]);

  const handleClose = () => {
    Animated.timing(slideAnim, {
      toValue: DRAWER_WIDTH,
      duration: 180,
      useNativeDriver: true,
    }).start(() => {
      onClose();
    });
  };

  const popularDestinations = useMemo(() => {
    if (destinations.length > 0) {
      return destinations.slice(0, 8).map((d) => ({
        name: d.name,
        slug: d.slug || d.state,
      }));
    }
    return [
      { name: "Jammu & Kashmir", slug: "jammu-and-kashmir" },
      { name: "Odisha", slug: "odisha" },
      { name: "Rajasthan", slug: "rajasthan" },
      { name: "Himachal Pradesh", slug: "himachal-pradesh" },
      { name: "Meghalaya", slug: "meghalaya" },
    ];
  }, [destinations]);

  const navigateAndClose = (fn: () => void) => {
    onClose();
    fn();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={handleClose}
    >
      <View style={styles.overlayRoot}>
        {/* Backdrop */}
        <Pressable
          style={styles.backdrop}
          onPress={handleClose}
          accessibilityLabel="Close menu"
        />

        {/* Slide Drawer Panel mirroring website Header.tsx */}
        <Animated.View
          style={[
            styles.drawerPanel,
            {
              width: DRAWER_WIDTH,
              transform: [{ translateX: slideAnim }],
            },
          ]}
        >
          <SafeAreaView edges={["top", "bottom"]} style={styles.drawerSafe}>
            {/* 1. Drawer Header */}
            <View style={styles.drawerHeader}>
              <View style={styles.logoPill}>
                <Image
                  source={require("../../assets/brand-logo.png")}
                  style={styles.logoImg}
                  resizeMode="contain"
                  accessibilityLabel="TourTripHolidays Logo"
                />
              </View>

              <Pressable
                onPress={handleClose}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Close Navigation Drawer"
                style={({ pressed }) => [
                  styles.closeBtn,
                  pressed && styles.closeBtnPressed,
                ]}
              >
                <Feather name="x" size={20} color="#E2E8F0" />
              </Pressable>
            </View>

            {/* 2. Scrollable Explore Tile Grid */}
            <ScrollView
              style={styles.scrollBody}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
            >
              <Text style={styles.sectionLabel}>EXPLORE</Text>

              <View style={styles.tileGrid}>
                {/* Home */}
                <Pressable
                  onPress={() => navigateAndClose(() => onSelectTab("Home"))}
                  style={[
                    styles.navTile,
                    activeSection === "Home" && styles.navTileActive,
                  ]}
                >
                  <View style={styles.navTileIconBox}>
                    <Feather
                      name="home"
                      size={18}
                      color={COLORS.primaryOrange}
                    />
                  </View>
                  <Text style={styles.navTileLabel}>Home</Text>
                </Pressable>

                {/* Packages */}
                <Pressable
                  onPress={() =>
                    navigateAndClose(() => onSelectTab("Packages"))
                  }
                  style={[
                    styles.navTile,
                    activeSection === "Packages" && styles.navTileActive,
                  ]}
                >
                  <View style={styles.navTileIconBox}>
                    <Feather
                      name="briefcase"
                      size={18}
                      color={COLORS.primaryOrange}
                    />
                  </View>
                  <Text style={styles.navTileLabel}>Packages</Text>
                </Pressable>

                {/* Kashmir */}
                <Pressable
                  onPress={() =>
                    navigateAndClose(() =>
                      onOpenDestination("jammu-and-kashmir")
                    )
                  }
                  style={styles.navTile}
                >
                  <View style={styles.navTileIconBox}>
                    <Feather
                      name="compass"
                      size={18}
                      color={COLORS.primaryOrange}
                    />
                  </View>
                  <Text style={styles.navTileLabel}>Kashmir</Text>
                </Pressable>

                {/* Destinations (All Destinations + Expandable Submenu) */}
                <Pressable
                  onPress={() =>
                    navigateAndClose(() => onOpenAllDestinations())
                  }
                  style={[
                    styles.navTile,
                    activeSection === "Destinations" && styles.navTileActive,
                  ]}
                >
                  <View style={styles.navTileIconBox}>
                    <Feather
                      name="map-pin"
                      size={18}
                      color={COLORS.primaryOrange}
                    />
                  </View>
                  <Text style={styles.navTileLabel}>Destinations</Text>
                </Pressable>

                {/* Saved */}
                <Pressable
                  onPress={() => navigateAndClose(() => onSelectTab("Saved"))}
                  style={[
                    styles.navTile,
                    activeSection === "Saved" && styles.navTileActive,
                  ]}
                >
                  <View style={styles.navTileIconBox}>
                    <Feather
                      name="heart"
                      size={18}
                      color={COLORS.primaryOrange}
                    />
                  </View>
                  <Text style={styles.navTileLabel}>Saved</Text>
                </Pressable>

                {/* Enquiries / Plan Trip */}
                <Pressable
                  onPress={() => navigateAndClose(() => onOpenEnquiry())}
                  style={styles.navTile}
                >
                  <View style={styles.navTileIconBox}>
                    <Feather
                      name="file-text"
                      size={18}
                      color={COLORS.primaryOrange}
                    />
                  </View>
                  <Text style={styles.navTileLabel}>Enquire</Text>
                </Pressable>
              </View>

              {/* Expandable Popular Destinations Drawer Section */}
              <View style={styles.popularBox}>
                <Pressable
                  onPress={() => setDestinationsOpen((prev) => !prev)}
                  style={styles.popularHeaderRow}
                >
                  <Text style={styles.popularLabel}>POPULAR DESTINATIONS</Text>
                  <Feather
                    name={destinationsOpen ? "chevron-up" : "chevron-down"}
                    size={15}
                    color="#CBD5E1"
                  />
                </Pressable>

                {destinationsOpen ? (
                  <View style={styles.chipsWrap}>
                    {popularDestinations.map((dest) => (
                      <Pressable
                        key={dest.slug}
                        onPress={() =>
                          navigateAndClose(() => onOpenDestination(dest.slug))
                        }
                        style={styles.destChip}
                      >
                        <Text style={styles.destChipText}>{dest.name}</Text>
                      </Pressable>
                    ))}
                    <Pressable
                      onPress={() =>
                        navigateAndClose(() => onOpenAllDestinations())
                      }
                      style={[styles.destChip, styles.destChipHighlight]}
                    >
                      <Text style={styles.destChipHighlightText}>
                        View All Destinations
                      </Text>
                      <Feather
                        name="arrow-right"
                        size={12}
                        color={COLORS.white}
                      />
                    </Pressable>
                  </View>
                ) : null}
              </View>
            </ScrollView>

            {/* 3. Drawer Bottom Action: Only Login Button with User Icon */}
            <View style={styles.drawerFooter}>
              <Pressable
                onPress={() => {
                  onClose();
                  if (canAccessApp) {
                    onSelectTab("Profile");
                  } else {
                    navigation.navigate("Login");
                  }
                }}
                style={styles.primaryFooterBtn}
              >
                <Feather name="user" size={16} color={COLORS.white} />
                <Text style={styles.primaryFooterBtnText}>
                  {canAccessApp ? "My Account" : "Login"}
                </Text>
              </Pressable>
            </View>
          </SafeAreaView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlayRoot: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  backdrop: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "rgba(8, 43, 80, 0.62)",
  },
  drawerPanel: {
    height: "100%",
    backgroundColor: COLORS.primaryNavy,
    shadowColor: "#000",
    shadowOffset: { width: -4, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 16,
  },
  drawerSafe: {
    flex: 1,
    justifyContent: "space-between",
  },
  drawerHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.12)",
  },
  logoPill: {
    backgroundColor: "rgba(255,255,255,0.98)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.md,
  },
  logoImg: {
    width: 124,
    height: 30,
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  closeBtnPressed: {
    backgroundColor: "rgba(255,255,255,0.18)",
  },
  scrollBody: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    gap: SPACING.md,
  },
  sectionLabel: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: "#94A3B8",
    letterSpacing: 1.6,
  },
  tileGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  navTile: {
    width: "31%",
    minHeight: 88,
    borderRadius: RADIUS.lg,
    padding: 10,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "rgba(18, 63, 104, 0.58)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
  },
  navTileActive: {
    backgroundColor: COLORS.secondaryNavy,
    borderColor: COLORS.primaryOrange,
  },
  navTileIconBox: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    backgroundColor: "rgba(8, 43, 80, 0.72)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  navTileLabel: {
    fontFamily: FONTS.semiBold,
    fontSize: 11.5,
    color: COLORS.white,
    textAlign: "center",
  },
  popularBox: {
    borderRadius: RADIUS.lg,
    backgroundColor: "rgba(18, 63, 104, 0.5)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    padding: 12,
    gap: 10,
  },
  popularHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  popularLabel: {
    fontFamily: FONTS.bold,
    fontSize: 10.5,
    color: "#CBD5E1",
    letterSpacing: 0.9,
  },
  chipsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
  },
  destChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.md,
    backgroundColor: "rgba(8, 43, 80, 0.75)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.14)",
  },
  destChipText: {
    fontFamily: FONTS.medium,
    fontSize: 11.5,
    color: "#E2E8F0",
  },
  destChipHighlight: {
    backgroundColor: COLORS.primaryOrange,
    borderColor: COLORS.primaryOrange,
  },
  destChipHighlightText: {
    fontFamily: FONTS.bold,
    fontSize: 11.5,
    color: COLORS.white,
  },
  drawerFooter: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.12)",
    backgroundColor: COLORS.primaryNavy,
  },
  primaryFooterBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 46,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.primaryOrange,
  },
  primaryFooterBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: COLORS.white,
  },
});
