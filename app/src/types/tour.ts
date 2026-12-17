export interface MobileTourItineraryDay {
  day: number;
  title: string;
  description: string;
  activities?: string;
  meals?: string;
  accommodation?: string;
  image?: string;
}

export interface MobileTourFAQ {
  question: string;
  answer: string;
}

export interface MobileDestinationAttraction {
  name: string;
  description?: string;
}

export interface MobileDestination {
  id: string;
  name: string;
  slug: string;
  state: string;
  description: string | null;
  cover_image: string | null;
  best_time_to_visit?: string | null;
  attractions?: Array<string | MobileDestinationAttraction>;
  status: "published" | "draft";
  tourCount?: number;
}

export interface MobileTour {
  id: string;
  name: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  destination_id: string | null;
  destination?: Partial<MobileDestination>;
  state: string;
  category: string;
  tour_type: string;
  cover_image: string | null;
  gallery_images: string[];
  price: number;
  discounted_price: number | null;
  days: number;
  nights: number;
  pickup_location: string | null;
  drop_location: string | null;
  route?: string | null;
  tour_availability?: string | null;
  highlights: string[];
  itinerary: MobileTourItineraryDay[];
  inclusions: string[];
  exclusions: string[];
  faqs: MobileTourFAQ[];
  featured: boolean;
  status: "published" | "draft";
}

export interface TripEnquiryInput {
  tourId?: string | null;
  tourName?: string;
  destinationName?: string;
  customerName: string;
  customerEmail: string;
  countryCode?: string;
  customerPhone: string;
  travellersCount: number;
  travelDate: string;
  estimatedPrice?: number;
  specialRequests?: string;
  travellingWith?: "Solo" | "Couple" | "Friends" | "Family";
  bookingTimeline?: string;
  travelDateFlexibility?: string;
  flightAssistance?: string;
  preferredContactTime?: string;
}
