import type { Metadata, Viewport } from "next";
import { Poppins, Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/features/auth/AuthContext";
import JsonLd from "@/components/seo/JsonLd";
import AnalyticsScripts from "@/components/seo/AnalyticsScripts";
import { SITE_CONFIG, STATIC_PAGE_METADATA } from "@/data/seo/pageMetadata";
import { buildOrganizationSchema, buildWebSiteSchema } from "@/lib/seo/schema";
import { resolveAbsoluteAssetUrl } from "@/lib/seo/canonical";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
  preload: true,
  adjustFontFallback: true,
  fallback: ["system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
  preload: true,
  adjustFontFallback: true,
  fallback: ["system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: SITE_CONFIG.themeColor,
};

const DEFAULT_GOOGLE_SITE_VERIFICATION = "ky6H1ZzIp2yac5UPZ4EMagPlXPiW3_X-QNNT--0gZCo";
const googleVerification =
  process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim() ||
  DEFAULT_GOOGLE_SITE_VERIFICATION;
const bingVerification = process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION?.trim();

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: {
    default: STATIC_PAGE_METADATA.home.title,
    template: `%s | ${SITE_CONFIG.name}`,
  },
  description: STATIC_PAGE_METADATA.home.description,
  applicationName: SITE_CONFIG.name,
  authors: [{ name: SITE_CONFIG.name, url: SITE_CONFIG.url }],
  creator: SITE_CONFIG.name,
  publisher: SITE_CONFIG.name,
  category: "travel",
  alternates: {
    canonical: SITE_CONFIG.url,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: STATIC_PAGE_METADATA.home.title,
    description: STATIC_PAGE_METADATA.home.description,
    url: SITE_CONFIG.url,
    siteName: SITE_CONFIG.name,
    locale: SITE_CONFIG.locale,
    type: "website",
    images: [
      {
        url: resolveAbsoluteAssetUrl(SITE_CONFIG.defaultOgImage),
        width: 1200,
        height: 630,
        alt: STATIC_PAGE_METADATA.home.ogImageAlt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: STATIC_PAGE_METADATA.home.title,
    description: STATIC_PAGE_METADATA.home.description,
    images: [resolveAbsoluteAssetUrl(SITE_CONFIG.defaultOgImage)],
  },
  verification: {
    ...(googleVerification ? { google: googleVerification } : {}),
    ...(bingVerification
      ? {
          other: {
            "msvalidate.01": bingVerification,
          },
        }
      : {}),
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: SITE_CONFIG.name,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const globalSchemas = [buildOrganizationSchema(), buildWebSiteSchema()];

  return (
    <html lang="en" className={`scroll-smooth ${poppins.variable} ${inter.variable}`}>
      <body
        className={`${poppins.className} min-h-screen bg-white text-[#10264A] font-sans antialiased flex flex-col overflow-x-hidden selection:bg-[#F15A24]/20 selection:text-[#F15A24]`}
      >
        <JsonLd data={globalSchemas} />
        <AnalyticsScripts />
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
