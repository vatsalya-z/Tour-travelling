/**
 * Privacy-Safe Conversion & Engagement Event Helper for GA4 and GTM.
 * Strictly avoids transmitting any personally identifiable customer information (no name, phone, or email).
 */

export type SeoConversionEvent =
  | "generate_lead"
  | "contact_phone_click"
  | "contact_whatsapp_click"
  | "open_enquiry_modal"
  | "newsletter_subscribe";

interface EventParams {
  destination?: string;
  tour_slug?: string;
  source_page?: string;
  source_cta?: string;
  group_type?: string;
}

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: Record<string, unknown>[];
  }
}

export function trackSeoConversion(event: SeoConversionEvent, params: EventParams = {}): void {
  if (typeof window === "undefined") return;

  const safePayload: Record<string, string> = {};
  if (params.destination) safePayload.destination = String(params.destination).slice(0, 80);
  if (params.tour_slug) safePayload.tour_slug = String(params.tour_slug).slice(0, 80);
  if (params.source_page) safePayload.source_page = String(params.source_page).slice(0, 100);
  if (params.source_cta) safePayload.source_cta = String(params.source_cta).slice(0, 80);
  if (params.group_type) safePayload.group_type = String(params.group_type).slice(0, 40);

  try {
    if (typeof window.gtag === "function") {
      window.gtag("event", event, safePayload);
    } else if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push({
        event,
        ...safePayload,
      });
    }
  } catch {
    // Analytics must never interrupt user interactions
  }
}
