import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import { AppTextInput } from "../components/AppTextInput";
import { BrandHeader } from "../components/BrandHeader";
import { PrimaryButton } from "../components/PrimaryButton";
import { ScreenContainer } from "../components/ScreenContainer";
import { StatusBanner } from "../components/StatusBanner";
import { PUBLIC_IMAGES } from "../constants/publicImages";
import { COLORS, FONTS, RADIUS, SHADOWS, SPACING } from "../constants/theme";
import { useAuth } from "../hooks/useAuth";
import { validateEmailField } from "../hooks/useAuthValidation";
import { AuthStackParamList } from "../types/navigation";

type Props = NativeStackScreenProps<AuthStackParamList, "ForgotPassword">;

export function ForgotPasswordScreen({ navigation, route }: Props) {
  const { sendPasswordReset } = useAuth();

  const [email, setEmail] = useState(route.params?.prefillEmail || "");
  const [emailError, setEmailError] = useState<string | undefined>(undefined);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmationMessage, setConfirmationMessage] = useState<string | null>(
    null
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleResetSubmit = async () => {
    if (isSubmitting) return;
    setFormError(null);

    const err = validateEmailField(email);
    if (err) {
      setEmailError(err);
      return;
    }

    setEmailError(undefined);
    setIsSubmitting(true);

    try {
      const result = await sendPasswordReset(email);
      if (!result.success) {
        setFormError(
          result.error ||
            "Unable to request password recovery right now. Please try again."
        );
        return;
      }

      setConfirmationMessage(
        result.message ||
          "If an account exists for that email address, password reset instructions have been sent."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScreenContainer
      backgroundImage={PUBLIC_IMAGES.whyChoose}
      statusBarStyle="light"
      centerContent
    >
      <View style={styles.cardWrapper}>
        <View style={styles.card}>
          <BrandHeader
            embeddedInCard
            title="Forgot Password?"
            subtitle="Enter your registered email to receive reset instructions."
            onBack={() => navigation.goBack()}
          />

          {confirmationMessage ? (
            <View style={styles.sentContainer}>
              <View style={styles.iconCircle}>
                <Feather
                  name="check-circle"
                  size={24}
                  color={COLORS.success}
                />
              </View>

              <Text style={styles.sentTitle}>Check Your Inbox</Text>
              <Text style={styles.sentDescription}>{confirmationMessage}</Text>

              <PrimaryButton
                compact
                title="Back to Sign In"
                variant="navy"
                iconName="arrow-left"
                onPress={() =>
                  navigation.navigate("Login", {
                    prefillEmail: email.trim().toLowerCase(),
                  })
                }
                style={styles.fullWidth}
              />
            </View>
          ) : (
            <>
              {formError ? (
                <StatusBanner tone="error" message={formError} />
              ) : null}

              <AppTextInput
                compact
                label="Registered Email Address"
                iconName="mail"
                placeholder="you@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                returnKeyType="done"
                editable={!isSubmitting}
                value={email}
                onChangeText={(val) => {
                  setEmail(val);
                  if (emailError) setEmailError(undefined);
                  if (formError) setFormError(null);
                }}
                onSubmitEditing={handleResetSubmit}
                error={emailError}
              />

              <PrimaryButton
                compact
                title="Send Reset Instructions"
                iconName="send"
                loading={isSubmitting}
                onPress={handleResetSubmit}
              />

              <View style={styles.footerDivider} />

              <Pressable
                onPress={() => navigation.goBack()}
                disabled={isSubmitting}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Back to Sign In"
                style={styles.backToLoginLink}
              >
                <Feather
                  name="arrow-left"
                  size={14}
                  color={COLORS.primaryNavy}
                />
                <Text style={styles.backToLoginText}>Back to Sign In</Text>
              </Pressable>
            </>
          )}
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
  sentContainer: {
    alignItems: "center",
    paddingVertical: SPACING.xs,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.successBg,
    borderWidth: 1,
    borderColor: COLORS.successBorder,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SPACING.sm,
  },
  sentTitle: {
    fontFamily: FONTS.bold,
    fontSize: 17,
    color: COLORS.primaryNavy,
    marginBottom: 6,
    textAlign: "center",
  },
  sentDescription: {
    fontFamily: FONTS.regular,
    fontSize: 12.5,
    lineHeight: 18.5,
    color: COLORS.textMuted,
    textAlign: "center",
    marginBottom: SPACING.base,
  },
  fullWidth: {
    width: "100%",
  },
  footerDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 12,
  },
  backToLoginLink: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 2,
  },
  backToLoginText: {
    fontFamily: FONTS.semiBold,
    fontSize: 12.5,
    color: COLORS.primaryNavy,
  },
});
