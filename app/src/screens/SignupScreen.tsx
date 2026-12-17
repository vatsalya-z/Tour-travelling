import React, { useRef, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AppTextInput, AppTextInputRef } from "../components/AppTextInput";
import { BrandHeader } from "../components/BrandHeader";
import { PrimaryButton } from "../components/PrimaryButton";
import { ScreenContainer } from "../components/ScreenContainer";
import { StatusBanner } from "../components/StatusBanner";
import { TermsCheckbox } from "../components/TermsCheckbox";
import { PUBLIC_IMAGES } from "../constants/publicImages";
import { COLORS, FONTS, RADIUS, SHADOWS, SPACING } from "../constants/theme";
import { useAuth } from "../hooks/useAuth";
import {
  validateConfirmPasswordField,
  validateEmailField,
  validateFullNameField,
  validateSignupPasswordField,
} from "../hooks/useAuthValidation";
import { AuthStackParamList } from "../types/navigation";

type Props = NativeStackScreenProps<AuthStackParamList, "Signup">;

export function SignupScreen({ navigation }: Props) {
  const { signUp, signInAsDefaultGuest } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<{
    fullName?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
    terms?: string;
  }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const emailRef = useRef<AppTextInputRef>(null);
  const passwordRef = useRef<AppTextInputRef>(null);
  const confirmPasswordRef = useRef<AppTextInputRef>(null);

  const handleSignupSubmit = async () => {
    if (isSubmitting) return;
    setFormError(null);

    const fullNameErr = validateFullNameField(fullName);
    const emailErr = validateEmailField(email);
    const passwordErr = validateSignupPasswordField(password);
    const confirmErr = validateConfirmPasswordField(password, confirmPassword);
    const termsErr = acceptedTerms
      ? undefined
      : "Please accept the Terms & Conditions to create your account.";

    if (fullNameErr || emailErr || passwordErr || confirmErr || termsErr) {
      setFieldErrors({
        fullName: fullNameErr,
        email: emailErr,
        password: passwordErr,
        confirmPassword: confirmErr,
        terms: termsErr,
      });
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const result = await signUp({
        fullName,
        email,
        password,
      });

      if (!result.success) {
        setFormError(
          result.error || "Failed to create your account. Please try again."
        );
        return;
      }

      if (result.requiresEmailVerification) {
        await signInAsDefaultGuest(fullName.trim());
      }

      navigation.navigate("MainTabs", { initialTab: "Home" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScreenContainer
      backgroundImage={PUBLIC_IMAGES.destHimachal}
      statusBarStyle="light"
      centerContent
    >
      <View style={styles.cardWrapper}>
        <View style={styles.card}>
          <BrandHeader
            embeddedInCard
            title="Create Account"
            subtitle="Explore handcrafted domestic packages across all 28 states."
            onBack={() => navigation.goBack()}
          />

          {formError ? (
            <StatusBanner tone="error" message={formError} />
          ) : null}

              <AppTextInput
                compact
                label="Full Name"
                iconName="user"
                placeholder="Enter your full name"
                autoCapitalize="words"
                autoComplete="name"
                returnKeyType="next"
                editable={!isSubmitting}
                value={fullName}
                onChangeText={(val) => {
                  setFullName(val);
                  if (fieldErrors.fullName) {
                    setFieldErrors((p) => ({ ...p, fullName: undefined }));
                  }
                }}
                onSubmitEditing={() => emailRef.current?.focus()}
                error={fieldErrors.fullName}
              />

              <AppTextInput
                ref={emailRef}
                compact
                label="Email Address"
                iconName="mail"
                placeholder="you@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                returnKeyType="next"
                editable={!isSubmitting}
                value={email}
                onChangeText={(val) => {
                  setEmail(val);
                  if (fieldErrors.email) {
                    setFieldErrors((p) => ({ ...p, email: undefined }));
                  }
                  if (formError) setFormError(null);
                }}
                onSubmitEditing={() => passwordRef.current?.focus()}
                error={fieldErrors.email}
              />

              <AppTextInput
                ref={passwordRef}
                compact
                label="Password"
                iconName="lock"
                placeholder="8+ chars (letter & number)"
                isPassword
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="new-password"
                returnKeyType="next"
                editable={!isSubmitting}
                value={password}
                onChangeText={(val) => {
                  setPassword(val);
                  if (fieldErrors.password) {
                    setFieldErrors((p) => ({ ...p, password: undefined }));
                  }
                }}
                onSubmitEditing={() => confirmPasswordRef.current?.focus()}
                error={fieldErrors.password}
              />

              <AppTextInput
                ref={confirmPasswordRef}
                compact
                label="Confirm Password"
                iconName="check-circle"
                placeholder="Re-enter your password"
                isPassword
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="new-password"
                returnKeyType="done"
                editable={!isSubmitting}
                value={confirmPassword}
                onChangeText={(val) => {
                  setConfirmPassword(val);
                  if (fieldErrors.confirmPassword) {
                    setFieldErrors((p) => ({
                      ...p,
                      confirmPassword: undefined,
                    }));
                  }
                }}
                onSubmitEditing={handleSignupSubmit}
                error={fieldErrors.confirmPassword}
              />

              <TermsCheckbox
                compact
                checked={acceptedTerms}
                onToggle={() => {
                  setAcceptedTerms((prev) => !prev);
                  if (fieldErrors.terms) {
                    setFieldErrors((p) => ({ ...p, terms: undefined }));
                  }
                }}
                error={fieldErrors.terms}
              />

              <PrimaryButton
                compact
                title="Create Account"
                iconName="user-plus"
                loading={isSubmitting}
                onPress={handleSignupSubmit}
              />

              <View style={styles.footerDivider} />

              <View style={styles.switchRow}>
                <Text style={styles.switchPrompt}>
                  Already have an account?
                </Text>
                <Pressable
                  onPress={() => navigation.navigate("Login")}
                  disabled={isSubmitting}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel="Sign In"
                >
                  <Text style={styles.switchLink}>Sign In</Text>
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
    paddingVertical: 14,
    ...(SHADOWS.card || {}),
  },
  footerDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 10,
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
