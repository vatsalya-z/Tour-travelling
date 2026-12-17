import React, { useCallback, useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import { HamburgerDrawerModal } from "../components/HamburgerDrawerModal";
import { QuickEnquiryModal } from "../components/QuickEnquiryModal";
import { COLORS, FONTS, RADIUS, SPACING } from "../constants/theme";
import { useWishlist } from "../context/WishlistContext";
import {
  AppStackParamList,
  MainTabKey,
  PackagesFilterPreset,
} from "../types/navigation";
import { ExplorePackagesScreen } from "./ExplorePackagesScreen";
import { HomeScreen } from "./HomeScreen";
import { ProfileScreen } from "./ProfileScreen";
import { SavedPackagesScreen } from "./SavedPackagesScreen";

type Props = NativeStackScreenProps<AppStackParamList, "MainTabs">;

const TAB_ITEMS: Array<{
  key: MainTabKey;
  label: string;
  icon: React.ComponentProps<typeof Feather>["name"];
}> = [
  { key: "Home", label: "Home", icon: "compass" },
  { key: "Packages", label: "Packages", icon: "briefcase" },
  { key: "Saved", label: "Saved", icon: "heart" },
  { key: "Profile", label: "Account", icon: "user" },
];

export function MainTabsScreen({ route, navigation }: Props) {
  const { savedIds } = useWishlist();

  const [activeTab, setActiveTab] = useState<MainTabKey>(
    route.params?.initialTab || "Home"
  );
  const [packagesPreset, setPackagesPreset] = useState<
    PackagesFilterPreset | undefined
  >(route.params?.preset);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [enquiryVisible, setEnquiryVisible] = useState(false);

  useEffect(() => {
    if (route.params?.initialTab) {
      setActiveTab(route.params.initialTab);
    }
    if (route.params?.preset !== undefined) {
      setPackagesPreset(route.params.preset);
    }
  }, [route.params?.initialTab, route.params?.preset]);

  const handleSwitchTab = useCallback(
    (tab: MainTabKey, preset?: PackagesFilterPreset) => {
      if (preset !== undefined) {
        setPackagesPreset({ ...preset });
      }
      setActiveTab(tab);
    },
    []
  );

  const handleOpenPackage = useCallback(
    (tourIdOrSlug: string) => {
      navigation.navigate("PackageDetail", { tourIdOrSlug });
    },
    [navigation]
  );

  const handleOpenDestination = useCallback(
    (destinationKey: string) => {
      navigation.navigate("DestinationDetail", { destinationKey });
    },
    [navigation]
  );

  const handleOpenAllDestinations = useCallback(() => {
    navigation.navigate("Destinations");
  }, [navigation]);

  return (
    <View style={styles.root}>
      <StatusBar style="light" />

      {/* Top Safe Area aligned with Primary Navy Headers across all tabs */}
      <SafeAreaView
        edges={["top", "left", "right"]}
        style={styles.topSafeWrapper}
      >
        <View style={styles.screenViewport}>
          {activeTab === "Home" && (
            <HomeScreen
              onSwitchTab={handleSwitchTab}
              onOpenPackage={handleOpenPackage}
              onOpenDestination={handleOpenDestination}
              onOpenAllDestinations={handleOpenAllDestinations}
              onOpenMenu={() => setDrawerVisible(true)}
            />
          )}

          {activeTab === "Packages" && (
            <ExplorePackagesScreen
              preset={packagesPreset}
              onOpenPackage={handleOpenPackage}
              onOpenMenu={() => setDrawerVisible(true)}
            />
          )}

          {activeTab === "Saved" && (
            <SavedPackagesScreen
              onOpenPackage={handleOpenPackage}
              onBrowsePackages={() =>
                handleSwitchTab("Packages", {
                  search: "",
                  state: "all",
                  category: "all",
                })
              }
            />
          )}

          {activeTab === "Profile" && (
            <ProfileScreen onSwitchTab={(tab) => handleSwitchTab(tab)} />
          )}
        </View>
      </SafeAreaView>

      {/* StayPattern-Style Mobile Bottom Tab Bar */}
      <SafeAreaView edges={["bottom"]} style={styles.tabBarSafe}>
        <View style={styles.tabBar}>
          {TAB_ITEMS.map((tab) => {
            const focused = activeTab === tab.key;
            const showSavedBadge = tab.key === "Saved" && savedIds.length > 0;

            return (
              <Pressable
                key={tab.key}
                onPress={() => handleSwitchTab(tab.key)}
                accessibilityRole="tab"
                accessibilityState={{ selected: focused }}
                accessibilityLabel={tab.label}
                style={styles.tabButton}
              >
                <View
                  style={[
                    styles.tabIconPill,
                    focused && styles.tabIconPillActive,
                  ]}
                >
                  <Feather
                    name={tab.icon}
                    size={19}
                    color={focused ? COLORS.primaryOrange : COLORS.textMuted}
                  />
                  {showSavedBadge && (
                    <View style={styles.savedBadge}>
                      <Text style={styles.savedBadgeText}>
                        {savedIds.length > 9 ? "9+" : savedIds.length}
                      </Text>
                    </View>
                  )}
                </View>

                <Text
                  style={[
                    styles.tabLabel,
                    focused && styles.tabLabelActive,
                  ]}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </SafeAreaView>

      <HamburgerDrawerModal
        visible={drawerVisible}
        activeSection={activeTab}
        onClose={() => setDrawerVisible(false)}
        onSelectTab={(tab) => handleSwitchTab(tab)}
        onOpenAllDestinations={handleOpenAllDestinations}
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
  topSafeWrapper: {
    flex: 1,
    backgroundColor: COLORS.primaryNavy,
  },
  screenViewport: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  tabBarSafe: {
    backgroundColor: COLORS.card,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  tabBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingHorizontal: SPACING.xs,
    paddingTop: 6,
    paddingBottom: 6,
    backgroundColor: COLORS.card,
  },
  tabButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 2,
  },
  tabIconPill: {
    position: "relative",
    minWidth: 46,
    height: 30,
    borderRadius: RADIUS.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  tabIconPillActive: {
    backgroundColor: "#FFF3ED",
  },
  savedBadge: {
    position: "absolute",
    top: -2,
    right: 4,
    minWidth: 16,
    height: 16,
    paddingHorizontal: 3,
    borderRadius: 8,
    backgroundColor: COLORS.primaryOrange,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: COLORS.white,
  },
  savedBadgeText: {
    fontFamily: FONTS.bold,
    fontSize: 9,
    color: COLORS.white,
  },
  tabLabel: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  tabLabelActive: {
    fontFamily: FONTS.bold,
    color: COLORS.primaryOrange,
  },
});
