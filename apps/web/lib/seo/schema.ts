import { SITE_CONFIG } from "@/data/seo/pageMetadata";
import { getCanonicalUrl, resolveAbsoluteAssetUrl } from "./canonical";
import type { Tour } from "@/types/tour";
import type { Blog } from "@/types/blog";

export interface BreadcrumbItem {
  name: string;
  href: string;
}

export interface FAQEntry {
  question: string;
  answer: string;
}

const ORG_ID = `${SITE_CONFIG.url}/#organization`;
const WEBSITE_ID = `${SITE_CONFIG.url}/#website`;

/**
 * Global TravelAgency / Organization + LocalBusiness JSON-LD Schema.
 * Uses strictly verified business facts visible on the website (no fabricated ratings or street numbers).
 */
export function buildOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": ["TravelAgency", "Organization"],
    "@id": ORG_ID,
    name: SITE_CONFIG.name,
    legalName: SITE_CONFIG.legalName,
    url: SITE_CONFIG.url,
    description: SITE_CONFIG.description,
    telephone: SITE_CONFIG.phone,
    email: SITE_CONFIG.email,
    image: resolveAbsoluteAssetUrl(SITE_CONFIG.defaultOgImage),
    logo: {
      "@type": "ImageObject",
      url: resolveAbsoluteAssetUrl(SITE_CONFIG.defaultOgImage),
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: SITE_CONFIG.address.addressLocality,
      addressRegion: SITE_CONFIG.address.addressRegion,
      addressCountry: SITE_CONFIG.address.addressCountry,
    },
    areaServed: {
      "@type": "Country",
      name: "India",
    },
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: SITE_CONFIG.phone,
        email: SITE_CONFIG.email,
        contactType: "customer service",
        areaServed: "IN",
        availableLanguage: ["English", "Hindi"],
      },
    ],
    sameAs: [...SITE_CONFIG.socialProfiles],
  };
}

/**
 * Global WebSite Schema with sitelinks SearchAction pointing to `/packages?search={search_term_string}`.
 */
export function buildWebSiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: SITE_CONFIG.url,
    name: SITE_CONFIG.name,
    description: SITE_CONFIG.description,
    inLanguage: SITE_CONFIG.language,
    publisher: {
      "@id": ORG_ID,
    },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_CONFIG.url}/packages?search={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

/**
 * WebPage / AboutPage / CollectionPage Schema linked to Organization & WebSite entities.
 */
export function buildWebPageSchema({
  type = "WebPage",
  title,
  description,
  path,
  image,
}: {
  type?: "WebPage" | "AboutPage" | "CollectionPage";
  title: string;
  description: string;
  path: string;
  image?: string;
}) {
  const url = getCanonicalUrl(path);
  return {
    "@context": "https://schema.org",
    "@type": type,
    "@id": `${url}/#webpage`,
    url,
    name: title,
    description,
    inLanguage: SITE_CONFIG.language,
    isPartOf: {
      "@id": WEBSITE_ID,
    },
    about: {
      "@id": ORG_ID,
    },
    ...(image
      ? {
          primaryImageOfPage: {
            "@type": "ImageObject",
            url: resolveAbsoluteAssetUrl(image),
          },
        }
      : {}),
  };
}

/**
 * BreadcrumbList JSON-LD Schema matching visible page breadcrumbs.
 */
export function buildBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.href.startsWith("http")
        ? item.href
        : item.href.includes("?")
        ? `${SITE_CONFIG.url}${item.href}`
        : getCanonicalUrl(item.href),
    })),
  };
}

/**
 * FAQPage JSON-LD Schema (rendered only when exact FAQ items are visibly present on the page).
 */
export function buildFAQSchema(faqs: readonly FAQEntry[]) {
  if (!Array.isArray(faqs) || faqs.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

/**
 * ItemList Schema for Tour Package Catalogs (Homepage Featured & `/packages` Catalog).
 */
export function buildTourCatalogItemListSchema(tours: Pick<Tour, "name" | "slug" | "cover_image" | "price" | "discounted_price">[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Curated Domestic India Tour Packages by TourTripHolidays",
    itemListElement: tours.slice(0, 12).map((tour, index) => {
      const tourUrl = getCanonicalUrl(`/tours/${tour.slug}`);
      const effectivePrice = tour.discounted_price || tour.price;
      return {
        "@type": "ListItem",
        position: index + 1,
        url: tourUrl,
        name: tour.name,
        item: {
          "@type": "TouristTrip",
          name: tour.name,
          url: tourUrl,
          image: resolveAbsoluteAssetUrl(tour.cover_image),
          provider: {
            "@id": ORG_ID,
          },
          ...(effectivePrice && effectivePrice > 0
            ? {
                offers: {
                  "@type": "Offer",
                  price: effectivePrice,
                  priceCurrency: "INR",
                  availability: "https://schema.org/InStock",
                  url: tourUrl,
                },
              }
            : {}),
        },
      };
    }),
  };
}

/**
 * Comprehensive TouristTrip + Service/Offer JSON-LD for Individual Tour Detail Pages (`/tours/[slug]`).
 */
export function buildTourDetailSchema(tour: Tour) {
  const tourUrl = getCanonicalUrl(`/tours/${tour.slug}`);
  const effectivePrice = tour.discounted_price || tour.price;
  const destName = tour.destination?.name || tour.state || "India";

  return {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    "@id": `${tourUrl}/#trip`,
    name: tour.name,
    description: tour.short_description || tour.description || `${tour.name} by TourTripHolidays`,
    url: tourUrl,
    image: [
      resolveAbsoluteAssetUrl(tour.cover_image),
      ...(Array.isArray(tour.gallery_images)
        ? tour.gallery_images.slice(0, 4).map((img) => resolveAbsoluteAssetUrl(img))
        : []),
    ],
    touristType: tour.category || tour.tour_type || "Domestic Travelers",
    provider: {
      "@id": ORG_ID,
    },
    contentLocation: {
      "@type": "Place",
      name: destName,
      address: {
        "@type": "PostalAddress",
        addressRegion: tour.state || destName,
        addressCountry: "IN",
      },
    },
    ...(effectivePrice && effectivePrice > 0
      ? {
          offers: {
            "@type": "Offer",
            price: effectivePrice,
            priceCurrency: "INR",
            availability: "https://schema.org/InStock",
            url: tourUrl,
            seller: {
              "@id": ORG_ID,
            },
          },
        }
      : {
          offers: {
            "@type": "Offer",
            priceCurrency: "INR",
            availability: "https://schema.org/InStock",
            url: tourUrl,
            description: "Customizable itinerary — contact TourTripHolidays for personalized quote",
            seller: {
              "@id": ORG_ID,
            },
          },
        }),
    ...(Array.isArray(tour.itinerary) && tour.itinerary.length > 0
      ? {
          itinerary: {
            "@type": "ItemList",
            numberOfItems: tour.itinerary.length,
            itemListElement: tour.itinerary.map((day, idx) => ({
              "@type": "ListItem",
              position: day.day || idx + 1,
              name: `Day ${day.day || idx + 1}: ${day.title}`,
              description: day.description,
            })),
          },
        }
      : {}),
  };
}

/**
 * BlogPosting JSON-LD Schema for Individual Blog Detail Pages (`/blog/[slug]`).
 */
export function buildBlogPostingSchema(blog: Blog) {
  const articleUrl = getCanonicalUrl(`/blog/${blog.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${articleUrl}/#article`,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": articleUrl,
    },
    headline: blog.title,
    description: blog.seo_description || blog.excerpt || blog.title,
    image: [resolveAbsoluteAssetUrl(blog.featured_image)],
    author: {
      "@type": "Organization",
      name: blog.author_name || "TourTripHolidays Editorial",
      url: SITE_CONFIG.url,
    },
    publisher: {
      "@id": ORG_ID,
    },
    datePublished: blog.published_at || blog.created_at,
    dateModified: blog.updated_at || blog.published_at || blog.created_at,
    articleSection: blog.category || "India Travel Guide",
    keywords: blog.focus_keyword || blog.category || "India Travel",
    inLanguage: SITE_CONFIG.language,
  };
}
