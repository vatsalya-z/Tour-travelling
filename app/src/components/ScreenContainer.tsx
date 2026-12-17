import React, { useState } from "react";
import {
  Image,
  ImageSourcePropType,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { COLORS, SPACING } from "../constants/theme";

interface ScreenContainerProps {
  children: React.ReactNode;
  statusBarStyle?: "light" | "dark";
  topBackgroundColor?: string;
  backgroundImage?: ImageSourcePropType;
  centerContent?: boolean;
}

export function ScreenContainer({
  children,
  statusBarStyle,
  topBackgroundColor = COLORS.primaryNavy,
  backgroundImage,
  centerContent = false,
}: ScreenContainerProps) {
  const hasBgImage = Boolean(backgroundImage);
  const screenDims = useWindowDimensions();
  // Lock initial viewport height so opening the mobile keyboard does not
  // shrink or squash the background photo on Android resize mode.
  const [lockedHeight, setLockedHeight] = useState(screenDims.height);
  if (screenDims.height > lockedHeight) {
    setLockedHeight(screenDims.height);
  }

  const resolvedStatusBar = statusBarStyle ?? (hasBgImage ? "dark" : "light");

  return (
    <View
      style={[
        styles.outerRoot,
        { backgroundColor: hasBgImage ? COLORS.primaryNavy : topBackgroundColor },
      ]}
    >
      {backgroundImage ? (
        <Image
          source={backgroundImage}
          resizeMode="cover"
          style={[
            styles.fullScreenBgImage,
            {
              width: screenDims.width,
              height: Math.max(lockedHeight, screenDims.height),
            },
          ]}
        />
      ) : null}

      <SafeAreaView
        edges={["top", "left", "right", "bottom"]}
        style={[
          styles.safeArea,
          !hasBgImage && { backgroundColor: topBackgroundColor },
        ]}
      >
        <StatusBar style={resolvedStatusBar} />
        <KeyboardAvoidingView
          style={[
            styles.keyboardContainer,
            hasBgImage && styles.transparentSurface,
          ]}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 10}
        >
          <ScrollView
            style={[
              styles.scrollView,
              hasBgImage && styles.transparentSurface,
            ]}
            contentContainerStyle={[
              styles.scrollContent,
              centerContent && styles.scrollContentCentered,
            ]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            bounces={false}
          >
            <View
              style={[
                styles.inner,
                centerContent && styles.innerCentered,
              ]}
            >
              {children}
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  outerRoot: {
    flex: 1,
    position: "relative",
    overflow: "hidden",
  },
  fullScreenBgImage: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    minWidth: "100%",
    minHeight: "100%",
  },
  safeArea: {
    flex: 1,
  },
  transparentSurface: {
    backgroundColor: "transparent",
  },
  keyboardContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: SPACING.xl,
  },
  scrollContentCentered: {
    justifyContent: "center",
    paddingVertical: SPACING.md,
  },
  inner: {
    flex: 1,
    width: "100%",
    maxWidth: 460,
    alignSelf: "center",
  },
  innerCentered: {
    flex: 0,
  },
});
