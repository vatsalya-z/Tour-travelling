import React, { useCallback, useEffect, useState } from "react";
import * as SplashScreen from "expo-splash-screen";
import {
  useFonts,
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
} from "@expo-google-fonts/poppins";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AuthProvider } from "./src/context/AuthContext";
import { RootNavigator } from "./src/navigation/RootNavigator";
import { LoadingSplashScreen } from "./src/screens/LoadingSplashScreen";

// Keep native splash screen visible until brand fonts are loaded
SplashScreen.preventAutoHideAsync().catch(() => {});

const LAUNCH_LOGO_DURATION_MS = 1400;

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });
  const [launchSplashDone, setLaunchSplashDone] = useState(false);

  const hideNativeSplash = useCallback(async () => {
    if (fontsLoaded || fontError) {
      await SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded, fontError]);

  useEffect(() => {
    hideNativeSplash();
  }, [hideNativeSplash]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLaunchSplashDone(true);
    }, LAUNCH_LOGO_DURATION_MS);
    return () => clearTimeout(timer);
  }, []);

  const isFontReady = fontsLoaded || Boolean(fontError);

  return (
    <SafeAreaProvider>
      <AuthProvider>
        {!isFontReady || !launchSplashDone ? (
          <LoadingSplashScreen fontReady={fontsLoaded} />
        ) : (
          <RootNavigator />
        )}
      </AuthProvider>
    </SafeAreaProvider>
  );
}
