import React from "react";
import AiTourImageStudio from "@/components/admin/AiTourImageStudio";

interface AiTourImagesPageProps {
  searchParams?: Promise<{ tourId?: string }>;
}

export default async function AiTourImagesPage({
  searchParams,
}: AiTourImagesPageProps) {
  const params = searchParams ? await searchParams : {};
  return <AiTourImageStudio initialTourId={params.tourId} />;
}
