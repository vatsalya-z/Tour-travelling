import React, { useEffect, useRef, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import { AppTextInput, AppTextInputRef } from "../components/AppTextInput";
import { BrandHeader } from "../components/BrandHeader";
import { PrimaryButton } from "../components/PrimaryButton";
import { ScreenContainer } from "../components/ScreenContainer";
import { StatusBanner } from "../components/StatusBanner";
import { PUBLIC_IMAGES } from "../constants/publicImages";
import { COLORS, FONTS, RADIUS, SHADOWS, SPACING } from "../constants/theme";
import { useAuth } from "../hooks/useAuth";
import {
  validateLoginIdentifierField,
  validateLoginPasswordField,
} from "../hooks/useAuthValidation";
import { AuthStackParamList } from "../types/navigation";

type Props = NativeStackScreenProps<AuthStackParamList, "Login">;

export function LoginScreen({ navigation, route }: Props) {
  const { signIn, isConfigured } = useAuth();

  const [email, setEmail] = useState(route.params?.prefillEmail || "");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const passwordInputRef = useRef<AppTextInputRef>(null);

  useEffect(() => {
    if (route.params?.prefillEmail) {
      setEmail(route.params.prefillEmail);
    }
  }, [route.params?.prefillEmail]);

  const handleLoginSubmit = async () => {
    if (isSubmitting) return;

    setFormError(null);

    const identifierError = validateLoginIdentifierField(email);
    const passwordError = validateLoginPasswordField(password);

    if (identifierError || passwordError) {
      setFieldErrors({ email: identifierError, password: passwordError });
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const result = await signIn(email, password);
      if (!result.success) {
        setFormError(
          result.error || "Unable to sign in. Please check your credentials."
        );
        return;
      }

      if (navigation.canGoBack()) {
        navigation.goBack();
      } else {
        navigation.navigate("MainTabs", { initialTab: "Home" });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScreenContainer
      backgroundImage={PUBLIC_IMAGES.heroMobile}
      statusBarStyle="dark"
      centerContent
    >
      <View style={styles.cardWrapper}>
        <View style={styles.card}>
          <BrandHeader
            embeddedInCard
            title="Welcome Back"
            subtitle="Sign in to save trips and manage your holiday enquiries."
            onBack={
              navigation.canGoBack() ? () => navigation.goBack() : undefined
            }
          />

          {!isConfigured ? (
            <StatusBanner
              tone="warning"
              title="Supabase Not Configured"
              message="Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY in app/.env."
            />
          ) : null}

          {formError ? (
            <StatusBanner tone="error" message={formError} />
          ) : null}

          <AppTextInput
            compact
            label="Full Name or Email"
            iconName="user"
            placeholder="Enter your name or email"
            keyboardType="default"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="username"
            returnKeyType="next"
            editable={!isSubmitting}
            value={email}
            onChangeText={(val) => {
              setEmail(val);
              if (fieldErrors.email) {
                setFieldErrors((prev) => ({ ...prev, email: undefined }));
              }
              if (formError) setFormError(null);
            }}
            onSubmitEditing={() => passwordInputRef.current?.focus()}
            error={fieldErrors.email}
          />

          <AppTextInput
            ref={passwordInputRef}
            compact
            label="Password"
            iconName="lock"
            placeholder="Enter your password"
            isPassword
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="password"
            returnKeyType="done"
            editable={!isSubmitting}
            value={password}
            onChangeText={(val) => {
              setPassword(val);
              if (fieldErrors.password) {
                setFieldErrors((prev) => ({ ...prev, password: undefined }));
              }
              if (formError) setFormError(null);
            }}
            onSubmitEditing={handleLoginSubmit}
            error={fieldErrors.password}
          />

          <View style={styles.sessionInfoRow}>
            <Feather name="shield" size={13} color={COLORS.primaryOrange} />
            <Text style={styles.sessionInfoText}>
              Encrypted session stays signed in on this device
            </Text>
          </View>

          <PrimaryButton
            compact
            title="Sign In"
            iconName="arrow-right"
            loading={isSubmitting}
            onPress={handleLoginSubmit}
          />

          <View style={styles.footerDivider} />

          <View style={styles.switchRow}>
            <Text style={styles.switchPrompt}>New to TourTripHolidays?</Text>
            <Pressable
              onPress={() => navigation.navigate("Signup")}
              disabled={isSubmitting}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Create an account"
            >
              <Text style={styles.switchLink}>Create Account</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  cardWrapper: {
    paddingHorizontal: 14,
  },
  card: {
    backgroundColor: "rgba(255, 255, 255, 0.96)",
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.skyBlueBorder,
    paddingHorizontal: SPACING.base,
    paddingVertical: 15,
    ...(SHADOWS.card || {}),
  },
  sessionInfoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.skyBlue,
    borderWidth: 1,
    borderColor: COLORS.skyBlueBorder,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginBottom: 12,
  },
  sessionInfoText: {
    flex: 1,
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.primaryNavy,
  },
  footerDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 12,
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: 5,
  },
  switchPrompt: {
    fontFamily: FONTS.regular,
    fontSize: 12.5,
    color: COLORS.textMuted,
  },
  switchLink: {
    fontFamily: FONTS.bold,
    fontSize: 12.5,
    color: COLORS.primaryOrange,
  },
});
