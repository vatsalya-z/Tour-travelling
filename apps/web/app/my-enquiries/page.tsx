import React from "react";
import type { Metadata } from "next";
import MyEnquiriesClient from "./MyEnquiriesClient";
import { STATIC_PAGE_METADATA } from "@/data/seo/pageMetadata";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: STATIC_PAGE_METADATA.myEnquiries.title,
  useAbsoluteTitle: true,
  description: STATIC_PAGE_METADATA.myEnquiries.description,
  path: STATIC_PAGE_METADATA.myEnquiries.path,
  noIndex: true,
});

export default function MyEnquiriesPage() {
  return <MyEnquiriesClient />;
}
