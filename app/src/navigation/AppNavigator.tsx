import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { CatalogProvider } from "../context/CatalogContext";
import { WishlistProvider } from "../context/WishlistContext";
import { DestinationDetailScreen } from "../screens/DestinationDetailScreen";
import { DestinationsScreen } from "../screens/DestinationsScreen";
import { ForgotPasswordScreen } from "../screens/ForgotPasswordScreen";
import { LoginScreen } from "../screens/LoginScreen";
import { MainTabsScreen } from "../screens/MainTabsScreen";
import { PackageDetailScreen } from "../screens/PackageDetailScreen";
import { SignupScreen } from "../screens/SignupScreen";
import { AppStackParamList } from "../types/navigation";

const Stack = createNativeStackNavigator<AppStackParamList>();

export function AppNavigator() {
  return (
    <CatalogProvider>
      <WishlistProvider>
        <Stack.Navigator
          initialRouteName="MainTabs"
          screenOptions={{
            headerShown: false,
            animation: "slide_from_right",
          }}
        >
          <Stack.Screen name="MainTabs" component={MainTabsScreen} />
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Signup" component={SignupScreen} />
          <Stack.Screen
            name="ForgotPassword"
            component={ForgotPasswordScreen}
          />
          <Stack.Screen name="PackageDetail" component={PackageDetailScreen} />
          <Stack.Screen name="Destinations" component={DestinationsScreen} />
          <Stack.Screen
            name="DestinationDetail"
            component={DestinationDetailScreen}
          />
        </Stack.Navigator>
      </WishlistProvider>
    </CatalogProvider>
  );
}
