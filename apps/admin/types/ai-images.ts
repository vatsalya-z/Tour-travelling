export type ImageSlotKey =
  | "cover"
  | "gallery-1"
  | "gallery-2"
  | "gallery-3"
  | "gallery-4";

export const ALL_IMAGE_SLOTS: ImageSlotKey[] = [
  "cover",
  "gallery-1",
  "gallery-2",
  "gallery-3",
  "gallery-4",
];

export type AiPipelineStatus =
  | "idle"
  | "Analysing Package"
  | "Researching on Google"
  | "Preparing Image Prompts"
  | "Generating Images"
  | "Awaiting Admin Approval"
  | "Uploading Images"
  | "Completed"
  | "Failed";

export interface VisualReference {
  id: string;
  title: string;
  source: "google_images" | "google_search" | "wikimedia";
  sourceDomain: string;
  contextUrl: string;
  thumbnailUrl?: string;
  license?: string;
  permitForGeminiReference: boolean;
  queryUsed: string;
}

export interface PackageAnalysis {
  tourId: string;
  tourSlug: string;
  tourName: string;
  destinationName: string;
  state: string;
  category: string;
  tourType: string;
  theme: string;
  durationLabel: string;
  routeSummary: string;
  attractions: string[];
  experiences: string[];
  searchQueries: string[];
  existingCoverImage: string | null;
  existingGalleryImages: string[];
}

export interface SlotPromptSpec {
  slot: ImageSlotKey;
  label: string;
  roleDescription: string;
  subject: string;
  location: string;
  prompt: string;
  aspectRatio: "16:9";
  targetPath: string;
}

export interface ResearchResult {
  analysis: PackageAnalysis;
  researchSummary: string;
  visualCharacteristics: string[];
  references: VisualReference[];
  trustedSources: Array<{ title: string; url: string }>;
  slotPrompts: SlotPromptSpec[];
  researchModel: string;
  googleImageSearchUsed: boolean;
}

export type SlotApprovalState = "pending" | "approved" | "rejected";

export interface GeneratedSlotPreview {
  slot: ImageSlotKey;
  label: string;
  subject: string;
  location: string;
  prompt: string;
  targetPath: string;
  previewDataUrl: string;
  mimeType: "image/webp";
  byteSize: number;
  width: number;
  height: number;
  modelUsed: string;
  approvalState: SlotApprovalState;
}
