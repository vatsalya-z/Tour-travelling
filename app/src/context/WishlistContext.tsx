import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Modal, Pressable, StyleSheet, View } from "react-native";
import { AuthGateView } from "../components/AuthGateView";
import { COLORS, RADIUS } from "../constants/theme";
import { useAuth } from "../hooks/useAuth";
import { secureAuthStorage } from "../services/secureStorage";

const WISHLIST_STORAGE_KEY = "tth_saved_tour_ids_v1";

interface WishlistContextValue {
  savedIds: string[];
  isSaved: (tourId: string) => boolean;
  toggleSaved: (tourId: string) => void;
}

const WishlistContext = createContext<WishlistContextValue>({
  savedIds: [],
  isSaved: () => false,
  toggleSaved: () => {},
});

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { canAccessApp } = useAuth();
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [authPromptVisible, setAuthPromptVisible] = useState(false);

  useEffect(() => {
    let mounted = true;
    secureAuthStorage
      .getItem(WISHLIST_STORAGE_KEY)
      .then((raw) => {
        if (!mounted || !raw) return;
        try {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            setSavedIds(parsed.filter((item) => typeof item === "string"));
          }
        } catch {}
      })
      .catch(() => {});

    return () => {
      mounted = false;
    };
  }, []);

  const toggleSaved = useCallback(
    (tourId: string) => {
      if (!canAccessApp) {
        setAuthPromptVisible(true);
        return;
      }
      setSavedIds((prev) => {
        const next = prev.includes(tourId)
          ? prev.filter((id) => id !== tourId)
          : [tourId, ...prev];
        secureAuthStorage
          .setItem(WISHLIST_STORAGE_KEY, JSON.stringify(next))
          .catch(() => {});
        return next;
      });
    },
    [canAccessApp]
  );

  const isSaved = useCallback(
    (tourId: string) => canAccessApp && savedIds.includes(tourId),
    [canAccessApp, savedIds]
  );

  const value = useMemo(
    () => ({ savedIds: canAccessApp ? savedIds : [], isSaved, toggleSaved }),
    [canAccessApp, savedIds, isSaved, toggleSaved]
  );

  return (
    <WishlistContext.Provider value={value}>
      {children}

      <Modal
        visible={authPromptVisible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setAuthPromptVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <Pressable
            style={styles.dismissOverlay}
            onPress={() => setAuthPromptVisible(false)}
          />
          <View style={styles.modalCard}>
            <AuthGateView
              compact
              headerTitle="Saved Trips"
              title="Sign in to save trips"
              subtitle="Log in or create an account to save your favorite holiday packages to your wishlist."
              onBeforeNavigate={() => setAuthPromptVisible(false)}
              onClose={() => setAuthPromptVisible(false)}
            />
          </View>
        </View>
      </Modal>
    </WishlistContext.Provider>
  );
}

export function useWishlist(): WishlistContextValue {
  return useContext(WishlistContext);
}

const styles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(8, 43, 80, 0.56)",
    justifyContent: "center",
    paddingHorizontal: 18,
  },
  dismissOverlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  modalCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xxl,
    overflow: "hidden",
  },
});
