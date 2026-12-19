import React from "react";
import Script from "next/script";

const DEFAULT_GTM_ID = "GTM-MNZZGC24";

/**
 * Loads Google Tag Manager / Google tag scripts non-blockingly (`afterInteractive`).
 * Uses environment variables when configured, falling back to the site's default GTM ID.
 */
export default function AnalyticsScripts() {
  const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();
  const gtmId = process.env.NEXT_PUBLIC_GTM_ID?.trim() || DEFAULT_GTM_ID;

  return (
    <>
      {gtmId && (
        <>
          <Script
            id="gtm-script"
            src={`https://www.googletagmanager.com/gtm.js?id=${gtmId}`}
            strategy="afterInteractive"
          />
          <Script
            id="gtag-init"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());${gaId ? `\ngtag('config', '${gaId}', { anonymize_ip: true });` : ""}`,
            }}
          />
        </>
      )}

      {gaId && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
            strategy="afterInteractive"
          />
          {!gtmId && (
            <Script
              id="ga4-init"
              strategy="afterInteractive"
              dangerouslySetInnerHTML={{
                __html: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${gaId}', { anonymize_ip: true });`,
              }}
            />
          )}
        </>
      )}
    </>
  );
}
