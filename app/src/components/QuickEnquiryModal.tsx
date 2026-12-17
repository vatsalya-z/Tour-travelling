import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Feather, Ionicons } from "@expo/vector-icons";
import { resolvePublicOrRemoteImage } from "../constants/publicImages";
import { COLORS, FONTS, RADIUS, SHADOWS, SPACING } from "../constants/theme";
import { useAuth } from "../hooks/useAuth";
import { submitMobileTripEnquiry } from "../services/tourCatalogService";
import { MobileTour } from "../types/tour";
import { AppTextInput } from "./AppTextInput";
import { AuthGateView } from "./AuthGateView";
import { StatusBanner } from "./StatusBanner";

type TravellingWith = "Solo" | "Couple" | "Friends" | "Family";

const TRAVELLING_WITH_OPTIONS: Array<{
  id: TravellingWith;
  label: string;
  subtitle: string;
  icon: React.ComponentProps<typeof Ionicons>["name"];
}> = [
  { id: "Solo", label: "Solo", subtitle: "Independent escape", icon: "person" },
  { id: "Couple", label: "Couple", subtitle: "Romantic getaway", icon: "heart" },
  { id: "Friends", label: "Friends", subtitle: "Group fun", icon: "people" },
  { id: "Family", label: "Family", subtitle: "Kids & elders friendly", icon: "home" },
];

const BOOKING_TIMELINE_OPTIONS = [
  "Within 48 Hours",
  "Within 3 to 4 days",
  "Within a week",
  "Within a month",
  "Just Researching",
] as const;

const TRAVEL_DATE_OPTIONS = [
  "Date Fixed",
  "My travel dates are flexible upto 15 days",
  "I'm just exploring as of now",
] as const;

const FLIGHT_ASSISTANCE_OPTIONS = [
  "Flight has been booked already",
  "I need help with flight booking",
  "No flights required",
] as const;

const CONTACT_TIME_OPTIONS = [
  "Morning 9 AM - 12 PM",
  "Noon 12 PM - 3 PM",
  "Noon 3 PM - 6 PM",
  "Evening 6 PM - 9 PM",
] as const;

const COUNTRY_CODES = [
  "+91",
  "+1",
  "+44",
  "+971",
  "+65",
  "+61",
  "+49",
  "+33",
] as const;

function getInitialTravelDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return d.toISOString().split("T")[0];
}

interface QuickEnquiryModalProps {
  visible: boolean;
  onClose: () => void;
  selectedTour?: MobileTour | null;
  defaultDestination?: string;
}

export function QuickEnquiryModal({
  visible,
  onClose,
  selectedTour,
  defaultDestination = "Kashmir",
}: QuickEnquiryModalProps) {
  const { user, profile, isGuestMode, canAccessApp } = useAuth();

  const initialName = isGuestMode
    ? ""
    : profile?.full_name?.trim() ||
      (typeof user?.user_metadata?.full_name === "string"
        ? user.user_metadata.full_name.trim()
        : "");
  const initialEmail = isGuestMode ? "" : profile?.email || user?.email || "";
  const initialPhone = isGuestMode ? "" : profile?.mobile_number || "";

  // Website LeadEnquiryModal 6-step + Success (step 7) flow
  const [step, setStep] = useState<number>(1);
  const [showCountryCodes, setShowCountryCodes] = useState(false);

  const [customerName, setCustomerName] = useState(initialName);
  const [countryCode, setCountryCode] = useState<string>("+91");
  const [customerPhone, setCustomerPhone] = useState(initialPhone);
  const [customerEmail, setCustomerEmail] = useState(initialEmail);
  const [travelDate, setTravelDate] = useState(getInitialTravelDate);
  const [travellersCount, setTravellersCount] = useState(2);
  const [message, setMessage] = useState("");

  const [travellingWith, setTravellingWith] = useState<TravellingWith>("Couple");
  const [bookingTimeline, setBookingTimeline] = useState<string>("Within a week");
  const [travelDateFlexibility, setTravelDateFlexibility] =
    useState<string>("Date Fixed");
  const [flightAssistance, setFlightAssistance] = useState<string>(
    "I need help with flight booking"
  );
  const [preferredContactTime, setPreferredContactTime] =
    useState<string>("Noon 12 PM - 3 PM");

  const [step1Errors, setStep1Errors] = useState<{
    customerName?: string;
    customerPhone?: string;
    customerEmail?: string;
    travelDate?: string;
    travellersCount?: string;
  }>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const subjectTitle =
    selectedTour?.name || defaultDestination || "Custom Domestic Holiday";
  const heroThumb = resolvePublicOrRemoteImage(
    selectedTour?.cover_image,
    `${selectedTour?.state || ""} ${subjectTitle}`
  );

  useEffect(() => {
    if (visible) {
      setStep(1);
      setShowCountryCodes(false);
      setStep1Errors({});
      setSubmitError(null);
      setCustomerName((prev) => prev || initialName);
      setCustomerEmail((prev) => prev || initialEmail);
      setCustomerPhone((prev) => prev || initialPhone);
      setTravelDate((prev) => prev || getInitialTravelDate());
    }
  }, [visible, initialName, initialEmail, initialPhone]);

  const validateStep1 = (): boolean => {
    const errors: typeof step1Errors = {};

    if (!customerName.trim() || customerName.trim().length < 2) {
      errors.customerName = "Please enter your full name.";
    }

    const cleanPhone = customerPhone.replace(/\D/g, "");
    if (!cleanPhone || cleanPhone.length < 10) {
      errors.customerPhone = "Please enter a valid 10-digit mobile number.";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!customerEmail.trim() || !emailRegex.test(customerEmail.trim())) {
      errors.customerEmail = "Please enter a valid email address.";
    }

    const trimmedDate = travelDate.trim();
    if (!trimmedDate || !/^\d{4}-\d{2}-\d{2}$/.test(trimmedDate)) {
      errors.travelDate = "Use YYYY-MM-DD format.";
    } else {
      const selected = new Date(trimmedDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (isNaN(selected.getTime()) || selected < today) {
        errors.travelDate = "Date cannot be in the past.";
      }
    }

    if (!travellersCount || travellersCount < 1) {
      errors.travellersCount = "At least 1 traveller required.";
    }

    setStep1Errors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleStep1Continue = () => {
    if (validateStep1()) {
      setStep(2);
    }
  };

  const handleFinalSubmit = async () => {
    if (submitting) return;
    setSubmitError(null);
    setSubmitting(true);

    try {
      const unitPrice =
        selectedTour?.discounted_price || selectedTour?.price || 0;
      const res = await submitMobileTripEnquiry({
        tourId: selectedTour?.id || null,
        tourName: subjectTitle,
        destinationName: selectedTour?.state || defaultDestination,
        customerName,
        customerEmail,
        countryCode,
        customerPhone,
        travellersCount,
        travelDate,
        estimatedPrice: unitPrice > 0 ? unitPrice * travellersCount : 0,
        specialRequests: message,
        travellingWith,
        bookingTimeline,
        travelDateFlexibility,
        flightAssistance,
        preferredContactTime,
      });

      if (!res.success) {
        setSubmitError(
          res.error || "Failed to submit enquiry. Please check your connection."
        );
        return;
      }

      setStep(7);
    } finally {
      setSubmitting(false);
    }
  };

  const firstName = customerName.trim()
    ? customerName.trim().split(/\s+/)[0]
    : "Traveler";

  const renderPersistentHeader = () => (
    <View style={styles.persistentHeader}>
      <View style={styles.persistentLeft}>
        <View style={styles.checkBadgeCircle}>
          <Feather name="check" size={18} color={COLORS.white} />
        </View>
        <View style={styles.persistentTextCol}>
          <Text style={styles.thanksTitle}>
            Thanks <Text style={styles.thanksName}>{firstName}!</Text>
          </Text>
          <Text style={styles.thanksSub}>
            We have few more questions to curate your trip
          </Text>
        </View>
      </View>

      <Pressable
        onPress={onClose}
        hitSlop={10}
        accessibilityRole="button"
        accessibilityLabel="Close enquiry form"
        style={styles.closeBtn}
      >
        <Feather name="x" size={18} color={COLORS.primaryNavy} />
      </Pressable>
    </View>
  );

  const renderStepFooter = (
    backStep: number,
    onContinue: () => void,
    isFinal = false
  ) => (
    <View style={styles.stepFooter}>
      <Pressable
        onPress={() => setStep(backStep)}
        disabled={submitting}
        style={({ pressed }) => [
          styles.backStepBtn,
          pressed && { opacity: 0.75 },
        ]}
      >
        <Feather name="chevron-left" size={16} color={COLORS.primaryNavy} />
        <Text style={styles.backStepText}>Back</Text>
      </Pressable>

      <Pressable
        onPress={onContinue}
        disabled={submitting}
        style={({ pressed }) => [
          styles.nextStepBtn,
          pressed && { backgroundColor: COLORS.primaryOrangePressed },
          submitting && { opacity: 0.65 },
        ]}
      >
        {submitting ? (
          <>
            <ActivityIndicator size="small" color={COLORS.white} />
            <Text style={styles.nextStepText}>Submitting...</Text>
          </>
        ) : (
          <>
            <Text style={styles.nextStepText}>
              {isFinal ? "Submit Enquiry" : "Continue"}
            </Text>
            <Feather
              name={isFinal ? "check" : "chevron-right"}
              size={16}
              color={COLORS.white}
            />
          </>
        )}
      </Pressable>
    </View>
  );

  const renderRadioOptions = (
    options: readonly string[],
    selectedValue: string,
    onSelect: (val: string) => void
  ) => (
    <View style={styles.radioList}>
      {options.map((opt) => {
        const isSelected = selectedValue === opt;
        return (
          <Pressable
            key={opt}
            onPress={() => onSelect(opt)}
            accessibilityRole="radio"
            accessibilityState={{ selected: isSelected }}
            style={[
              styles.radioCard,
              isSelected && styles.radioCardSelected,
            ]}
          >
            <View
              style={[
                styles.radioOuter,
                isSelected && styles.radioOuterSelected,
              ]}
            >
              {isSelected ? <View style={styles.radioInnerDot} /> : null}
            </View>
            <Text
              style={[
                styles.radioLabel,
                isSelected && styles.radioLabelSelected,
              ]}
            >
              {opt}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <Pressable style={styles.backdropDismiss} onPress={onClose} />

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.sheetContainer}
        >
          <View style={styles.sheet}>
            <View style={styles.handleBar} />

            {!canAccessApp ? (
              <AuthGateView
                compact
                headerTitle="Enquire Now"
                title="Sign in to send an enquiry"
                subtitle="Sign in or create an account so our travel specialists can send and track your holiday quote."
                onBeforeNavigate={onClose}
                onClose={onClose}
              />
            ) : (
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.scrollBody}
            >
              {/* =========================================================
                  STEP 1: Website-Style Basic Travel Enquiry Form
                 ========================================================= */}
              {step === 1 && (
                <>
                  {/* Step 1 Header with Package Image + Title */}
                  <View style={styles.step1Header}>
                    <View style={styles.step1TitleGroup}>
                      <Image
                        source={heroThumb}
                        style={styles.step1Thumb}
                        resizeMode="cover"
                      />
                      <View style={styles.step1TitleTextCol}>
                        <Text style={styles.step1Heading} numberOfLines={2}>
                          {subjectTitle}
                        </Text>
                        <Text style={styles.step1Sub}>Plan your next trip</Text>
                      </View>
                    </View>

                    <Pressable
                      onPress={onClose}
                      hitSlop={10}
                      accessibilityRole="button"
                      accessibilityLabel="Close enquiry form"
                      style={styles.closeBtn}
                    >
                      <Feather name="x" size={18} color={COLORS.primaryNavy} />
                    </Pressable>
                  </View>

                  {/* No Cost EMI Pill */}
                  <View style={styles.emiBadge}>
                    <Text style={styles.emiBadgeText}>
                      No Cost EMI options available
                    </Text>
                    <Feather
                      name="arrow-up-right"
                      size={13}
                      color={COLORS.primaryNavy}
                    />
                  </View>

                  {/* 1. Full Name */}
                  <AppTextInput
                    compact
                    label="Your Full Name *"
                    iconName="user"
                    placeholder="Your Full Name"
                    value={customerName}
                    onChangeText={(val) => {
                      setCustomerName(val);
                      if (step1Errors.customerName) {
                        setStep1Errors((p) => ({ ...p, customerName: undefined }));
                      }
                    }}
                    error={step1Errors.customerName}
                  />

                  {/* 2. Country Code + Mobile Number */}
                  <View style={styles.fieldBlock}>
                    <Text style={styles.fieldLabel}>Mobile Number *</Text>
                    <View style={styles.phoneRow}>
                      <Pressable
                        onPress={() => setShowCountryCodes((v) => !v)}
                        style={styles.countryPickerBtn}
                        accessibilityRole="button"
                        accessibilityLabel="Select country code"
                      >
                        <Text style={styles.countryPickerText}>
                          {countryCode}
                        </Text>
                        <Feather
                          name={showCountryCodes ? "chevron-up" : "chevron-down"}
                          size={14}
                          color={COLORS.primaryNavy}
                        />
                      </Pressable>

                      <View
                        style={[
                          styles.phoneInputShell,
                          Boolean(step1Errors.customerPhone) &&
                            styles.inputErrorBorder,
                        ]}
                      >
                        <TextInput
                          value={customerPhone}
                          onChangeText={(val) => {
                            setCustomerPhone(val);
                            if (step1Errors.customerPhone) {
                              setStep1Errors((p) => ({
                                ...p,
                                customerPhone: undefined,
                              }));
                            }
                          }}
                          placeholder="Mobile Number"
                          placeholderTextColor={COLORS.textPlaceholder}
                          keyboardType="phone-pad"
                          maxLength={15}
                          style={styles.phoneTextInput}
                        />
                      </View>
                    </View>

                    {showCountryCodes ? (
                      <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.countryChipsRow}
                      >
                        {COUNTRY_CODES.map((code) => (
                          <Pressable
                            key={code}
                            onPress={() => {
                              setCountryCode(code);
                              setShowCountryCodes(false);
                            }}
                            style={[
                              styles.countryChip,
                              countryCode === code && styles.countryChipActive,
                            ]}
                          >
                            <Text
                              style={[
                                styles.countryChipText,
                                countryCode === code &&
                                  styles.countryChipTextActive,
                              ]}
                            >
                              {code}
                            </Text>
                          </Pressable>
                        ))}
                      </ScrollView>
                    ) : null}

                    {step1Errors.customerPhone ? (
                      <Text style={styles.inlineError}>
                        {step1Errors.customerPhone}
                      </Text>
                    ) : null}
                  </View>

                  {/* 3. Email Address */}
                  <AppTextInput
                    compact
                    label="Email Address *"
                    iconName="mail"
                    placeholder="Email Address"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={customerEmail}
                    onChangeText={(val) => {
                      setCustomerEmail(val);
                      if (step1Errors.customerEmail) {
                        setStep1Errors((p) => ({
                          ...p,
                          customerEmail: undefined,
                        }));
                      }
                    }}
                    error={step1Errors.customerEmail}
                  />

                  {/* 4. Travel Date & Travellers Count (2-Column Grid) */}
                  <View style={styles.twoColRow}>
                    <View style={styles.halfCol}>
                      <Text style={styles.fieldLabel}>Travel Date *</Text>
                      <View
                        style={[
                          styles.compactInputBox,
                          Boolean(step1Errors.travelDate) &&
                            styles.inputErrorBorder,
                        ]}
                      >
                        <Feather
                          name="calendar"
                          size={14}
                          color={COLORS.primaryOrange}
                        />
                        <TextInput
                          value={travelDate}
                          onChangeText={(val) => {
                            setTravelDate(val);
                            if (step1Errors.travelDate) {
                              setStep1Errors((p) => ({
                                ...p,
                                travelDate: undefined,
                              }));
                            }
                          }}
                          placeholder="YYYY-MM-DD"
                          placeholderTextColor={COLORS.textPlaceholder}
                          style={styles.compactTextInput}
                        />
                      </View>
                      {step1Errors.travelDate ? (
                        <Text style={styles.inlineError}>
                          {step1Errors.travelDate}
                        </Text>
                      ) : null}
                    </View>

                    <View style={styles.halfCol}>
                      <Text style={styles.fieldLabel}>Travellers Count *</Text>
                      <View style={styles.travellersBox}>
                        <Pressable
                          onPress={() =>
                            setTravellersCount((c) => Math.max(1, c - 1))
                          }
                          style={styles.stepMiniBtn}
                          accessibilityLabel="Decrease travellers"
                        >
                          <Feather
                            name="minus"
                            size={14}
                            color={COLORS.primaryNavy}
                          />
                        </Pressable>
                        <Text style={styles.travellersVal}>
                          {travellersCount}
                        </Text>
                        <Pressable
                          onPress={() =>
                            setTravellersCount((c) => Math.min(99, c + 1))
                          }
                          style={styles.stepMiniBtn}
                          accessibilityLabel="Increase travellers"
                        >
                          <Feather
                            name="plus"
                            size={14}
                            color={COLORS.primaryNavy}
                          />
                        </Pressable>
                      </View>
                    </View>
                  </View>

                  {/* 5. Message (Optional) */}
                  <AppTextInput
                    compact
                    label="Message (Optional)"
                    iconName="message-square"
                    placeholder="Message (optional)"
                    value={message}
                    onChangeText={setMessage}
                    multiline
                  />

                  {/* Connect with Expert Button */}
                  <Pressable
                    onPress={handleStep1Continue}
                    accessibilityRole="button"
                    accessibilityLabel="Connect with Expert"
                    style={({ pressed }) => [
                      styles.connectPrimaryBtn,
                      pressed && { backgroundColor: COLORS.primaryOrangePressed },
                    ]}
                  >
                    <Text style={styles.connectPrimaryText}>
                      Connect with Expert
                    </Text>
                    <Feather
                      name="chevron-right"
                      size={18}
                      color={COLORS.white}
                    />
                  </Pressable>
                </>
              )}

              {/* =========================================================
                  STEP 2: Planning This Trip With?
                 ========================================================= */}
              {step === 2 && (
                <>
                  {renderPersistentHeader()}
                  <View style={styles.questionHeaderRow}>
                    <Text style={styles.questionTitle}>
                      Planning this trip with?
                    </Text>
                    <Text style={styles.stepCounter}>STEP 2 OF 6</Text>
                  </View>

                  <View style={styles.grid2x2}>
                    {TRAVELLING_WITH_OPTIONS.map((opt) => {
                      const isSelected = travellingWith === opt.id;
                      return (
                        <Pressable
                          key={opt.id}
                          onPress={() => setTravellingWith(opt.id)}
                          style={[
                            styles.groupCard,
                            isSelected && styles.groupCardSelected,
                          ]}
                        >
                          {isSelected ? (
                            <View style={styles.groupCheckDot}>
                              <Feather
                                name="check"
                                size={11}
                                color={COLORS.white}
                              />
                            </View>
                          ) : null}

                          <View
                            style={[
                              styles.groupIconCircle,
                              isSelected && styles.groupIconCircleSelected,
                            ]}
                          >
                            <Ionicons
                              name={opt.icon}
                              size={24}
                              color={
                                isSelected
                                  ? COLORS.primaryOrange
                                  : COLORS.primaryNavy
                              }
                            />
                          </View>
                          <Text
                            style={[
                              styles.groupCardLabel,
                              isSelected && styles.groupCardLabelSelected,
                            ]}
                          >
                            {opt.label}
                          </Text>
                          <Text style={styles.groupCardSub}>
                            {opt.subtitle}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>

                  {renderStepFooter(1, () => setStep(3))}
                </>
              )}

              {/* =========================================================
                  STEP 3: Booking Timeline
                 ========================================================= */}
              {step === 3 && (
                <>
                  {renderPersistentHeader()}
                  <View style={styles.questionHeaderRow}>
                    <Text style={styles.questionTitle}>
                      How soon would you like to book this trip?
                    </Text>
                    <Text style={styles.stepCounter}>STEP 3 OF 6</Text>
                  </View>

                  {renderRadioOptions(
                    BOOKING_TIMELINE_OPTIONS,
                    bookingTimeline,
                    setBookingTimeline
                  )}

                  {renderStepFooter(2, () => setStep(4))}
                </>
              )}

              {/* =========================================================
                  STEP 4: Travel Date Flexibility
                 ========================================================= */}
              {step === 4 && (
                <>
                  {renderPersistentHeader()}
                  <View style={styles.questionHeaderRow}>
                    <Text style={styles.questionTitle}>
                      Is your travel date fixed?
                    </Text>
                    <Text style={styles.stepCounter}>STEP 4 OF 6</Text>
                  </View>

                  {renderRadioOptions(
                    TRAVEL_DATE_OPTIONS,
                    travelDateFlexibility,
                    setTravelDateFlexibility
                  )}

                  {renderStepFooter(3, () => setStep(5))}
                </>
              )}

              {/* =========================================================
                  STEP 5: Flight Booking Assistance
                 ========================================================= */}
              {step === 5 && (
                <>
                  {renderPersistentHeader()}
                  <View style={styles.questionHeaderRow}>
                    <Text style={styles.questionTitle}>
                      Do you need help with flight booking?
                    </Text>
                    <Text style={styles.stepCounter}>STEP 5 OF 6</Text>
                  </View>

                  {renderRadioOptions(
                    FLIGHT_ASSISTANCE_OPTIONS,
                    flightAssistance,
                    setFlightAssistance
                  )}

                  {renderStepFooter(4, () => setStep(6))}
                </>
              )}

              {/* =========================================================
                  STEP 6: Preferred Contact Time & Submit
                 ========================================================= */}
              {step === 6 && (
                <>
                  {renderPersistentHeader()}
                  <View style={styles.questionHeaderRow}>
                    <Text style={styles.questionTitle}>
                      What is the best time to get in touch with you?
                    </Text>
                    <Text style={styles.stepCounter}>STEP 6 OF 6</Text>
                  </View>

                  {submitError ? (
                    <StatusBanner tone="error" message={submitError} />
                  ) : null}

                  {renderRadioOptions(
                    CONTACT_TIME_OPTIONS,
                    preferredContactTime,
                    setPreferredContactTime
                  )}

                  {renderStepFooter(5, handleFinalSubmit, true)}
                </>
              )}

              {/* =========================================================
                  STEP 7: Final Confirmation Screen
                 ========================================================= */}
              {step === 7 && (
                <View style={styles.successBox}>
                  <View style={styles.successCircle}>
                    <Feather name="check" size={34} color={COLORS.white} />
                  </View>
                  <Text style={styles.successTitle}>
                    Thank you,{" "}
                    <Text style={{ color: COLORS.primaryOrange }}>
                      {firstName}!
                    </Text>
                  </Text>
                  <Text style={styles.successText}>
                    Our destination expert will reach out to you shortly!
                  </Text>

                  <Pressable
                    onPress={onClose}
                    style={({ pressed }) => [
                      styles.donePrimaryBtn,
                      pressed && { opacity: 0.9 },
                    ]}
                  >
                    <Text style={styles.donePrimaryText}>Done</Text>
                  </Pressable>
                </View>
              )}
            </ScrollView>
            )}
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(8, 43, 80, 0.56)",
    justifyContent: "flex-end",
  },
  backdropDismiss: {
    flex: 1,
  },
  sheetContainer: {
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
  },
  sheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: RADIUS.xxl + 4,
    borderTopRightRadius: RADIUS.xxl + 4,
    maxHeight: "90%",
    paddingBottom: SPACING.lg,
  },
  handleBar: {
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.borderStrong,
    alignSelf: "center",
    marginTop: 10,
    marginBottom: 8,
  },
  scrollBody: {
    paddingHorizontal: SPACING.base,
    paddingBottom: SPACING.base,
  },
  step1Header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.sm,
    marginBottom: 10,
  },
  step1TitleGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    flex: 1,
  },
  step1Thumb: {
    width: 52,
    height: 52,
    borderRadius: RADIUS.md + 2,
    backgroundColor: COLORS.surfaceSubtle,
  },
  step1TitleTextCol: {
    flex: 1,
  },
  step1Heading: {
    fontFamily: FONTS.bold,
    fontSize: 16,
    lineHeight: 21,
    color: COLORS.primaryNavy,
  },
  step1Sub: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 1,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.surfaceSubtle,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  emiBadge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.skyBlue,
    borderWidth: 1,
    borderColor: COLORS.skyBlueBorder,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
    marginBottom: 12,
  },
  emiBadgeText: {
    fontFamily: FONTS.bold,
    fontSize: 11.5,
    color: COLORS.primaryNavy,
    textDecorationLine: "underline",
  },
  fieldBlock: {
    marginBottom: 10,
  },
  fieldLabel: {
    fontFamily: FONTS.semiBold,
    fontSize: 12,
    color: COLORS.primaryNavy,
    marginBottom: 4,
  },
  phoneRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  countryPickerBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    minHeight: 44,
    paddingHorizontal: 11,
    backgroundColor: COLORS.inputBg,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 10,
  },
  countryPickerText: {
    fontFamily: FONTS.semiBold,
    fontSize: 13.5,
    color: COLORS.primaryNavy,
  },
  phoneInputShell: {
    flex: 1,
    minHeight: 44,
    backgroundColor: COLORS.inputBg,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    justifyContent: "center",
  },
  phoneTextInput: {
    fontFamily: FONTS.medium,
    fontSize: 13.5,
    color: COLORS.navyText,
    paddingVertical: 8,
  },
  inputErrorBorder: {
    borderColor: COLORS.danger,
    backgroundColor: COLORS.white,
  },
  countryChipsRow: {
    gap: 6,
    paddingTop: 7,
  },
  countryChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surfaceSubtle,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  countryChipActive: {
    backgroundColor: COLORS.primaryNavy,
    borderColor: COLORS.primaryNavy,
  },
  countryChipText: {
    fontFamily: FONTS.semiBold,
    fontSize: 12,
    color: COLORS.primaryNavy,
  },
  countryChipTextActive: {
    color: COLORS.white,
  },
  inlineError: {
    fontFamily: FONTS.medium,
    fontSize: 11.5,
    color: COLORS.danger,
    marginTop: 4,
  },
  twoColRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 10,
  },
  halfCol: {
    flex: 1,
  },
  compactInputBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    minHeight: 44,
    backgroundColor: COLORS.inputBg,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 10,
  },
  compactTextInput: {
    flex: 1,
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.navyText,
    paddingVertical: 8,
  },
  travellersBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 44,
    backgroundColor: COLORS.inputBg,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 8,
  },
  stepMiniBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.skyBlueBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  travellersVal: {
    fontFamily: FONTS.bold,
    fontSize: 15,
    color: COLORS.primaryNavy,
  },
  connectPrimaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: COLORS.primaryOrange,
    minHeight: 48,
    borderRadius: RADIUS.md,
    marginTop: 4,
    ...(SHADOWS.primaryButton || {}),
  },
  connectPrimaryText: {
    fontFamily: FONTS.bold,
    fontSize: 14.5,
    color: COLORS.white,
  },
  persistentHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    paddingBottom: 12,
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  persistentLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  checkBadgeCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primaryOrange,
    alignItems: "center",
    justifyContent: "center",
  },
  persistentTextCol: {
    flex: 1,
  },
  thanksTitle: {
    fontFamily: FONTS.bold,
    fontSize: 15.5,
    color: COLORS.primaryNavy,
  },
  thanksName: {
    color: COLORS.primaryOrange,
  },
  thanksSub: {
    fontFamily: FONTS.medium,
    fontSize: 11.5,
    color: COLORS.textMuted,
  },
  questionHeaderRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 12,
  },
  questionTitle: {
    flex: 1,
    fontFamily: FONTS.bold,
    fontSize: 15.5,
    lineHeight: 21,
    color: COLORS.primaryNavy,
  },
  stepCounter: {
    fontFamily: FONTS.bold,
    fontSize: 10.5,
    color: COLORS.textMuted,
    letterSpacing: 0.7,
    marginTop: 3,
  },
  grid2x2: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginVertical: 4,
  },
  groupCard: {
    width: "48.3%",
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    paddingHorizontal: 10,
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  groupCardSelected: {
    borderColor: COLORS.primaryOrange,
    backgroundColor: "#FFF5F0",
  },
  groupCheckDot: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.primaryOrange,
    alignItems: "center",
    justifyContent: "center",
  },
  groupIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.skyBlue,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  groupIconCircleSelected: {
    backgroundColor: "#FFE8DD",
  },
  groupCardLabel: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: COLORS.primaryNavy,
  },
  groupCardLabelSelected: {
    color: COLORS.primaryOrange,
  },
  groupCardSub: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 1,
  },
  radioList: {
    gap: 9,
    marginVertical: 4,
  },
  radioCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  radioCardSelected: {
    borderColor: COLORS.primaryOrange,
    backgroundColor: "#FFF5F0",
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: COLORS.borderStrong,
    alignItems: "center",
    justifyContent: "center",
  },
  radioOuterSelected: {
    borderColor: COLORS.primaryOrange,
    backgroundColor: COLORS.primaryOrange,
  },
  radioInnerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.white,
  },
  radioLabel: {
    flex: 1,
    fontFamily: FONTS.semiBold,
    fontSize: 13.5,
    color: COLORS.textPrimary,
  },
  radioLabelSelected: {
    color: COLORS.primaryOrange,
  },
  stepFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  backStepBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    backgroundColor: COLORS.white,
  },
  backStepText: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.primaryNavy,
  },
  nextStepBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primaryOrange,
    ...(SHADOWS.primaryButton || {}),
  },
  nextStepText: {
    fontFamily: FONTS.bold,
    fontSize: 13.5,
    color: COLORS.white,
  },
  successBox: {
    alignItems: "center",
    paddingVertical: SPACING.xl,
    paddingHorizontal: SPACING.sm,
  },
  successCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.primaryOrange,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SPACING.base,
  },
  successTitle: {
    fontFamily: FONTS.bold,
    fontSize: 22,
    color: COLORS.primaryNavy,
    textAlign: "center",
  },
  successText: {
    fontFamily: FONTS.medium,
    fontSize: 13.5,
    lineHeight: 20,
    color: COLORS.textMuted,
    textAlign: "center",
    marginTop: 8,
    marginBottom: SPACING.xl,
  },
  donePrimaryBtn: {
    backgroundColor: COLORS.primaryNavy,
    paddingHorizontal: 36,
    paddingVertical: 12,
    borderRadius: RADIUS.pill,
  },
  donePrimaryText: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: COLORS.white,
  },
});
