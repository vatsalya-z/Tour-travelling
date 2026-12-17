export type MainTabKey = "Home" | "Packages" | "Saved" | "Profile";

export interface PackagesFilterPreset {
  search?: string;
  state?: string;
  category?: string;
  duration?: string;
}

export type AppStackParamList = {
  MainTabs:
    | {
        initialTab?: MainTabKey;
        preset?: PackagesFilterPreset;
      }
    | undefined;
  Login: { prefillEmail?: string } | undefined;
  Signup: undefined;
  ForgotPassword: { prefillEmail?: string } | undefined;
  PackageDetail: {
    tourIdOrSlug: string;
  };
  Destinations: undefined;
  DestinationDetail: {
    destinationKey: string;
  };
};

export type AuthStackParamList = AppStackParamList;
