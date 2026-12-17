import React from "react";
import * as Linking from "expo-linking";
import {
  DefaultTheme,
  LinkingOptions,
  NavigationContainer,
} from "@react-navigation/native";
import { COLORS } from "../constants/theme";
import { useAuth } from "../hooks/useAuth";
import { LoadingSplashScreen } from "../screens/LoadingSplashScreen";
import { AppNavigator } from "./AppNavigator";

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: COLORS.primaryOrange,
    background: COLORS.background,
    card: COLORS.card,
    text: COLORS.navyText,
    border: COLORS.border,
  },
};

const linkingConfig: LinkingOptions<Record<string, object | undefined>> = {
  prefixes: [Linking.createURL("/"), "tourtripholidays://"],
  config: {
    screens: {
      Login: "login",
      Signup: "signup",
      ForgotPassword: "forgot-password",
      MainTabs: "home",
      Destinations: "destinations",
      PackageDetail: "package/:tourIdOrSlug",
      DestinationDetail: "destination/:destinationKey",
    },
  },
};

export function RootNavigator() {
  const { isRestoringSession } = useAuth();

  // Hold on branded loading screen during initial SecureStore session check,
  // then launch straight into Home (MainTabs). Sign-in is requested on Wishlist/Enquiry.
  if (isRestoringSession) {
    return <LoadingSplashScreen />;
  }

  return (
    <NavigationContainer theme={navigationTheme} linking={linkingConfig}>
      <AppNavigator />
    </NavigationContainer>
  );
}
