"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import {
  Sparkles,
  Search,
  RefreshCw,
  Check,
  X,
  Upload,
  ExternalLink,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Layers,
  Image as ImageIcon,
  ShieldCheck,
  Compass,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Play,
} from "lucide-react";
import { getAdminBearerToken } from "@/lib/supabase/client";
import { Tour } from "@/types/tour";
import {
  AiPipelineStatus,
  ALL_IMAGE_SLOTS,
  GeneratedSlotPreview,
  ImageSlotKey,
  ResearchResult,
  SlotPromptSpec,
} from "@/types/ai-images";

interface AiTourImageStudioProps {
  initialTourId?: string;
  embeddedModal?: boolean;
  onCloseModal?: () => void;
  onImagesApproved?: (payload: {
    tourId: string;
    cover_image: string | null;
    gallery_images: string[];
  }) => void;
}

interface ConfigStatus {
  geminiConfigured: boolean;
  googleImageSearchConfigured: boolean;
  googleSearchGroundingEnabled: boolean;
  supabaseConfigured: boolean;
  researchModel: string;
  imageModel: string;
}

interface BulkTourJobState {
  tour: Tour;
  status: AiPipelineStatus;
  research?: ResearchResult;
  previews: Partial<Record<ImageSlotKey, GeneratedSlotPreview>>;
  error?: string;
  uploadedPaths?: string[];
  overwriteConfirmed: boolean;
}

const STATUS_BADGE_STYLES: Record<AiPipelineStatus, string> = {
  idle: "bg-slate-100 text-slate-600 border-slate-200",
  "Analysing Package": "bg-sky-50 text-sky-700 border-sky-200",
  "Researching on Google": "bg-indigo-50 text-indigo-700 border-indigo-200",
  "Preparing Image Prompts": "bg-violet-50 text-violet-700 border-violet-200",
  "Generating Images": "bg-amber-50 text-amber-800 border-amber-200",
  "Awaiting Admin Approval": "bg-orange-50 text-[#F04B16] border-orange-200",
  "Uploading Images": "bg-cyan-50 text-cyan-800 border-cyan-200",
  Completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Failed: "bg-red-50 text-red-700 border-red-200",
};

function isWorkingStatus(status: AiPipelineStatus): boolean {
  return (
    status === "Analysing Package" ||
    status === "Researching on Google" ||
    status === "Preparing Image Prompts" ||
    status === "Generating Images" ||
    status === "Uploading Images"
  );
}

function formatBytes(bytes: number): string {
  if (!bytes) return "0 KB";
  const kb = bytes / 1024;
  return kb >= 1024 ? `${(kb / 1024).toFixed(2)} MB` : `${Math.round(kb)} KB`;
}

export default function AiTourImageStudio({
  initialTourId,
  embeddedModal = false,
  onCloseModal,
  onImagesApproved,
}: AiTourImageStudioProps) {
  const [mode, setMode] = useState<"single" | "bulk">("single");
  const [tours, setTours] = useState<Tour[]>([]);
  const [loadingTours, setLoadingTours] = useState(true);
  const [configStatus, setConfigStatus] = useState<ConfigStatus | null>(null);

  // Single tour workflow state
  const [selectedTourId, setSelectedTourId] = useState<string>(initialTourId || "");
  const [status, setStatus] = useState<AiPipelineStatus>("idle");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [research, setResearch] = useState<ResearchResult | null>(null);
  const [editablePrompts, setEditablePrompts] = useState<Record<string, string>>({});
  const [customNotes, setCustomNotes] = useState<Record<string, string>>({});
  const [expandedPrompts, setExpandedPrompts] = useState<Record<string, boolean>>({});
  const [previews, setPreviews] = useState<Partial<Record<ImageSlotKey, GeneratedSlotPreview>>>({});
  const [regeneratingSlot, setRegeneratingSlot] = useState<ImageSlotKey | null>(null);
  const [overwriteConfirmed, setOverwriteConfirmed] = useState(false);
  const [uploadedPaths, setUploadedPaths] = useState<string[]>([]);

  // Bulk workflow state
  const [bulkSelectedIds, setBulkSelectedIds] = useState<Set<string>>(new Set());
  const [bulkSearch, setBulkSearch] = useState("");
  const [bulkRunning, setBulkRunning] = useState(false);
  const [bulkJobs, setBulkJobs] = useState<Record<string, BulkTourJobState>>({});
  const [activeBulkPreviewTourId, setActiveBulkPreviewTourId] = useState<string | null>(null);

  const authHeaders = useCallback(async (): Promise<Record<string, string>> => {
    const token = await getAdminBearerToken();
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (token) headers["Authorization"] = `Bearer ${token}`;
    return headers;
  }, []);

  const loadToursAndStatus = useCallback(async () => {
    setLoadingTours(true);
    try {
      const headers = await authHeaders();
      const [toursRes, statusRes] = await Promise.all([
        fetch("/api/tours?status=all&limit=100", { headers }),
        fetch("/api/admin/ai-images/status", { headers }),
      ]);

      const toursJson = await toursRes.json();
      if (toursJson?.success && Array.isArray(toursJson.data)) {
        const list = toursJson.data as Tour[];
        setTours(list);
        if (!selectedTourId && list.length > 0) {
          setSelectedTourId(initialTourId || list[0].id);
        }
      }

      const statusJson = await statusRes.json();
      if (statusJson?.success && statusJson.data) {
        setConfigStatus(statusJson.data as ConfigStatus);
      }
    } catch (err) {
      console.error("[AiTourImageStudio] Load error:", err);
    } finally {
      setLoadingTours(false);
    }
  }, [authHeaders, initialTourId, selectedTourId]);

  useEffect(() => {
    loadToursAndStatus();
  }, [loadToursAndStatus]);

  useEffect(() => {
    if (initialTourId) {
      setSelectedTourId(initialTourId);
    }
  }, [initialTourId]);

  const selectedTour = useMemo(
    () => tours.find((t) => t.id === selectedTourId) || null,
    [tours, selectedTourId]
  );

  const hasExistingImages = useMemo(() => {
    if (!selectedTour) return false;
    const hasCover = Boolean(selectedTour.cover_image && selectedTour.cover_image.trim());
    const hasGallery =
      Array.isArray(selectedTour.gallery_images) && selectedTour.gallery_images.length > 0;
    return hasCover || hasGallery;
  }, [selectedTour]);

  const resetSingleState = () => {
    setStatus("idle");
    setErrorMsg("");
    setResearch(null);
    setEditablePrompts({});
    setCustomNotes({});
    setPreviews({});
    setOverwriteConfirmed(false);
    setUploadedPaths([]);
  };

  const handleSelectTour = (newId: string) => {
    setSelectedTourId(newId);
    resetSingleState();
  };

  /**
   * Finds the highest-priority open-licensed reference thumbnail if permitted
   */
  const pickPermittedReferenceUrl = (res: ResearchResult): string | undefined => {
    const permitted = res.references.find(
      (r) => r.permitForGeminiReference && r.thumbnailUrl
    );
    return permitted?.thumbnailUrl;
  };

  /**
   * Calls Research -> Slot Prompt Preparation -> Sequential/Controlled Gemini Image Generation
   */
  const runResearchAndGenerateAll = async (researchOnly = false) => {
    if (!selectedTourId) return;
    setErrorMsg("");
    setUploadedPaths([]);
    setOverwriteConfirmed(false);
    setPreviews({});

    try {
      setStatus("Analysing Package");
      const headers = await authHeaders();

      // Slight visual phase progression while the server runs Analysis -> Google Research -> Prompt Architect
      const researchTimer = setTimeout(() => setStatus("Researching on Google"), 900);
      const promptTimer = setTimeout(() => setStatus("Preparing Image Prompts"), 3000);

      let resJson: any;
      try {
        const res = await fetch("/api/admin/ai-images/research", {
          method: "POST",
          headers,
          body: JSON.stringify({ tourId: selectedTourId }),
        });
        resJson = await res.json();
        if (!res.ok || !resJson?.success) {
          throw new Error(resJson?.error || resJson?.message || "Google research failed");
        }
      } finally {
        clearTimeout(researchTimer);
        clearTimeout(promptTimer);
      }

      const researchData = resJson.data as ResearchResult;
      setResearch(researchData);

      const promptMap: Record<string, string> = {};
      for (const spec of researchData.slotPrompts) {
        promptMap[spec.slot] = spec.prompt;
      }
      setEditablePrompts(promptMap);

      if (researchOnly) {
        setStatus("Preparing Image Prompts");
        return;
      }

      await generateAllSlotsFromResearch(researchData, promptMap);
    } catch (err: any) {
      setStatus("Failed");
      setErrorMsg(err?.message || "Failed to analyze package or research on Google.");
    }
  };

  const generateSingleSlotInternal = async (
    spec: SlotPromptSpec,
    promptOverride: string,
    permittedRefUrl?: string,
    note?: string
  ): Promise<GeneratedSlotPreview> => {
    const headers = await authHeaders();
    const res = await fetch("/api/admin/ai-images/generate-slot", {
      method: "POST",
      headers,
      body: JSON.stringify({
        tourId: selectedTourId,
        slot: spec.slot,
        label: spec.label,
        subject: spec.subject,
        location: spec.location,
        targetPath: spec.targetPath,
        prompt: promptOverride,
        customNote: note || "",
        permittedReferenceImageUrl: permittedRefUrl,
      }),
    });

    const json = await res.json();
    if (!res.ok || !json?.success || !json?.data) {
      throw new Error(json?.error || json?.message || `Failed generating ${spec.label}`);
    }
    return json.data as GeneratedSlotPreview;
  };

  const generateAllSlotsFromResearch = async (
    researchData: ResearchResult,
    promptOverrides: Record<string, string>
  ) => {
    setStatus("Generating Images");
    setErrorMsg("");

    const permittedRef = pickPermittedReferenceUrl(researchData);
    const specs = researchData.slotPrompts;

    // Controlled concurrency: max 2 slots at a time to stay well within Gemini API quotas & Vercel timeouts
    const failedSlots: string[] = [];
    for (let i = 0; i < specs.length; i += 2) {
      const batch = specs.slice(i, i + 2);
      const settled = await Promise.allSettled(
        batch.map((spec, idx) =>
          generateSingleSlotInternal(
            spec,
            promptOverrides[spec.slot] || spec.prompt,
            i === 0 && idx === 0 ? permittedRef : undefined
          )
        )
      );

      settled.forEach((result, idx) => {
        const slotKey = batch[idx].slot;
        if (result.status === "fulfilled") {
          setPreviews((prev) => ({
            ...prev,
            [slotKey]: result.value,
          }));
        } else {
          failedSlots.push(
            `${batch[idx].label}: ${result.reason?.message || "Generation failed"}`
          );
        }
      });

      // Gentle pacing between batches
      if (i + 2 < specs.length) {
        await new Promise((r) => setTimeout(r, 600));
      }
    }

    if (failedSlots.length === specs.length) {
      setStatus("Failed");
      setErrorMsg(failedSlots.join(" | "));
    } else if (failedSlots.length > 0) {
      setStatus("Awaiting Admin Approval");
      setErrorMsg(
        `Some slots could not be generated (${failedSlots.join("; ")}). You can regenerate them individually below.`
      );
    } else {
      setStatus("Awaiting Admin Approval");
    }
  };

  const handleRegenerateSlot = async (spec: SlotPromptSpec) => {
    if (!research) return;
    setRegeneratingSlot(spec.slot);
    setErrorMsg("");

    try {
      const promptText = editablePrompts[spec.slot] || spec.prompt;
      const noteText = customNotes[spec.slot] || "";
      const preview = await generateSingleSlotInternal(
        spec,
        promptText,
        undefined,
        noteText
      );
      setPreviews((prev) => ({
        ...prev,
        [spec.slot]: preview,
      }));
      setStatus("Awaiting Admin Approval");
    } catch (err: any) {
      setErrorMsg(err?.message || `Failed to regenerate ${spec.label}`);
    } finally {
      setRegeneratingSlot(null);
    }
  };

  const setSlotApproval = (slot: ImageSlotKey, approvalState: "approved" | "rejected") => {
    setPreviews((prev) => {
      const existing = prev[slot];
      if (!existing) return prev;
      return {
        ...prev,
        [slot]: { ...existing, approvalState },
      };
    });
  };

  const approveAllGenerated = () => {
    setPreviews((prev) => {
      const next = { ...prev };
      for (const slot of ALL_IMAGE_SLOTS) {
        if (next[slot]) {
          next[slot] = { ...next[slot]!, approvalState: "approved" };
        }
      }
      return next;
    });
  };

  const approvedPreviews = useMemo(
    () =>
      ALL_IMAGE_SLOTS.map((slot) => previews[slot]).filter(
        (p): p is GeneratedSlotPreview => Boolean(p && p.approvalState === "approved")
      ),
    [previews]
  );

  const handleUploadApproved = async () => {
    if (!selectedTourId || approvedPreviews.length === 0) return;

    if (hasExistingImages && !overwriteConfirmed) {
      setErrorMsg(
        "Please tick the explicit overwrite confirmation box before replacing existing tour images."
      );
      return;
    }

    setStatus("Uploading Images");
    setErrorMsg("");

    try {
      const headers = await authHeaders();
      const res = await fetch("/api/admin/ai-images/approve", {
        method: "POST",
        headers,
        body: JSON.stringify({
          tourId: selectedTourId,
          overwriteConfirmed,
          images: approvedPreviews.map((p) => ({
            slot: p.slot,
            dataUrl: p.previewDataUrl,
          })),
        }),
      });

      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.error || json?.message || "Failed to upload approved images");
      }

      const data = json.data as {
        tourId: string;
        cover_image: string | null;
        gallery_images: string[];
        uploadedPaths: string[];
      };

      setUploadedPaths(data.uploadedPaths || []);
      setStatus("Completed");

      // Refresh local tour record state
      setTours((prev) =>
        prev.map((t) =>
          t.id === data.tourId
            ? {
                ...t,
                cover_image: data.cover_image,
                gallery_images: data.gallery_images,
              }
            : t
        )
      );

      onImagesApproved?.({
        tourId: data.tourId,
        cover_image: data.cover_image,
        gallery_images: data.gallery_images,
      });
    } catch (err: any) {
      setStatus("Failed");
      setErrorMsg(err?.message || "Failed to upload approved images to Supabase Storage.");
    }
  };

  // =========================================================================
  // BULK GENERATION HANDLERS (Controlled Concurrency & Quota-Safe)
  // =========================================================================
  const filteredBulkTours = useMemo(() => {
    const q = bulkSearch.toLowerCase().trim();
    if (!q) return tours;
    return tours.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        (t.state || "").toLowerCase().includes(q) ||
        (t.category || "").toLowerCase().includes(q)
    );
  }, [tours, bulkSearch]);

  const toggleBulkSelect = (tourId: string) => {
    setBulkSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(tourId)) next.delete(tourId);
      else next.add(tourId);
      return next;
    });
  };

  const updateBulkJob = (tourId: string, patch: Partial<BulkTourJobState>) => {
    setBulkJobs((prev) => {
      const current = prev[tourId];
      if (!current) return prev;
      return {
        ...prev,
        [tourId]: { ...current, ...patch },
      };
    });
  };

  const startBulkGeneration = async () => {
    const selectedList = tours.filter((t) => bulkSelectedIds.has(t.id));
    if (selectedList.length === 0 || bulkRunning) return;

    setBulkRunning(true);

    // Initialize job map
    const initialJobs: Record<string, BulkTourJobState> = {};
    for (const t of selectedList) {
      initialJobs[t.id] = {
        tour: t,
        status: "Analysing Package",
        previews: {},
        overwriteConfirmed: false,
      };
    }
    setBulkJobs((prev) => ({ ...prev, ...initialJobs }));

    const headers = await authHeaders();

    // Process 1 package at a time (controlled concurrency) to respect Gemini API quotas
    for (const tour of selectedList) {
      try {
        updateBulkJob(tour.id, { status: "Researching on Google", error: undefined });

        const resResearch = await fetch("/api/admin/ai-images/research", {
          method: "POST",
          headers,
          body: JSON.stringify({ tourId: tour.id }),
        });
        const researchJson = await resResearch.json();
        if (!resResearch.ok || !researchJson?.success) {
          throw new Error(researchJson?.error || "Research failed");
        }

        const researchData = researchJson.data as ResearchResult;
        updateBulkJob(tour.id, {
          status: "Generating Images",
          research: researchData,
        });

        const permittedRef = pickPermittedReferenceUrl(researchData);
        const generatedMap: Partial<Record<ImageSlotKey, GeneratedSlotPreview>> = {};

        for (let i = 0; i < researchData.slotPrompts.length; i += 2) {
          const batch = researchData.slotPrompts.slice(i, i + 2);
          const settled = await Promise.allSettled(
            batch.map(async (spec, idx) => {
              const resGen = await fetch("/api/admin/ai-images/generate-slot", {
                method: "POST",
                headers,
                body: JSON.stringify({
                  tourId: tour.id,
                  slot: spec.slot,
                  label: spec.label,
                  subject: spec.subject,
                  location: spec.location,
                  targetPath: spec.targetPath,
                  prompt: spec.prompt,
                  permittedReferenceImageUrl:
                    i === 0 && idx === 0 ? permittedRef : undefined,
                }),
              });
              const genJson = await resGen.json();
              if (!resGen.ok || !genJson?.success) {
                throw new Error(genJson?.error || `Failed ${spec.label}`);
              }
              const preview = genJson.data as GeneratedSlotPreview;
              return { ...preview, approvalState: "pending" as const };
            })
          );

          settled.forEach((r, idx) => {
            if (r.status === "fulfilled") {
              generatedMap[batch[idx].slot] = r.value;
            }
          });

          updateBulkJob(tour.id, { previews: { ...generatedMap } });
          if (i + 2 < researchData.slotPrompts.length) {
            await new Promise((r) => setTimeout(r, 900));
          }
        }

        if (Object.keys(generatedMap).length === 0) {
          throw new Error("No images could be generated for this tour.");
        }

        updateBulkJob(tour.id, { status: "Awaiting Admin Approval" });
      } catch (err: any) {
        updateBulkJob(tour.id, {
          status: "Failed",
          error: err?.message || "Bulk generation failed",
        });
      }

      // Quota cooldown between tours
      await new Promise((r) => setTimeout(r, 1200));
    }

    setBulkRunning(false);
  };

  const handleBulkApproveAndUpload = async (tourId: string) => {
    const job = bulkJobs[tourId];
    if (!job) return;

    const existingHasImages =
      Boolean(job.tour.cover_image) ||
      (Array.isArray(job.tour.gallery_images) && job.tour.gallery_images.length > 0);

    if (existingHasImages && !job.overwriteConfirmed) {
      updateBulkJob(tourId, {
        error: "Confirm overwrite checkbox before replacing existing images.",
      });
      return;
    }

    const readyImages = ALL_IMAGE_SLOTS.map((s) => job.previews[s]).filter(
      (p): p is GeneratedSlotPreview => Boolean(p && p.approvalState !== "rejected")
    );

    if (readyImages.length === 0) return;

    updateBulkJob(tourId, { status: "Uploading Images", error: undefined });

    try {
      const headers = await authHeaders();
      const res = await fetch("/api/admin/ai-images/approve", {
        method: "POST",
        headers,
        body: JSON.stringify({
          tourId,
          overwriteConfirmed: job.overwriteConfirmed,
          images: readyImages.map((p) => ({
            slot: p.slot,
            dataUrl: p.previewDataUrl,
          })),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        throw new Error(json?.error || "Upload failed");
      }

      updateBulkJob(tourId, {
        status: "Completed",
        uploadedPaths: json.data?.uploadedPaths || [],
      });

      setTours((prev) =>
        prev.map((t) =>
          t.id === tourId
            ? {
                ...t,
                cover_image: json.data?.cover_image ?? t.cover_image,
                gallery_images: json.data?.gallery_images ?? t.gallery_images,
              }
            : t
        )
      );
    } catch (err: any) {
      updateBulkJob(tourId, {
        status: "Failed",
        error: err?.message || "Upload failed",
      });
    }
  };

  const activeBulkJob = activeBulkPreviewTourId ? bulkJobs[activeBulkPreviewTourId] : null;

  return (
    <div className="space-y-5 font-sans">
      {/* Studio Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white rounded-2xl border border-[#E5EAF1] p-4 sm:p-5 shadow-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            {!embeddedModal && (
              <Link
                href="/admin/tours"
                className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-[#082B50] mr-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Tours</span>
              </Link>
            )}
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FFF4EE] text-[#F04B16] border border-[#FDDCD0] text-[11px] font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Tour Visual Studio</span>
            </span>
            {configStatus && (
              <span className="text-[11px] font-medium text-slate-500">
                Research: <strong className="text-[#082B50]">{configStatus.researchModel}</strong> •
                Image: <strong className="text-[#082B50]">{configStatus.imageModel}</strong>
              </span>
            )}
          </div>
          <h1 className="text-lg sm:text-xl font-black text-[#082B50] font-display">
            Google Reference Research &amp; Gemini Destination Images
          </h1>
          <p className="text-xs text-[#64748B]">
            Analyzes real Supabase package details, researches destinations on Google, previews 5 unique 16:9 WebP images, and uploads only after your approval.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          {!embeddedModal && (
            <div className="inline-flex rounded-xl border border-[#E5EAF1] bg-[#F8FAFC] p-1">
              <button
                type="button"
                onClick={() => setMode("single")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  mode === "single"
                    ? "bg-[#082B50] text-white shadow-xs"
                    : "text-slate-600 hover:text-[#082B50]"
                }`}
              >
                Single Package
              </button>
              <button
                type="button"
                onClick={() => setMode("bulk")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  mode === "bulk"
                    ? "bg-[#082B50] text-white shadow-xs"
                    : "text-slate-600 hover:text-[#082B50]"
                }`}
              >
                Bulk Generate
              </button>
            </div>
          )}

          {embeddedModal && onCloseModal && (
            <button
              type="button"
              onClick={onCloseModal}
              className="p-2 rounded-xl border border-[#E5EAF1] text-slate-500 hover:text-[#082B50] hover:bg-slate-50 cursor-pointer"
              aria-label="Close AI Studio"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Missing API Key Banner */}
      {configStatus && !configStatus.geminiConfigured && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 flex items-start gap-3 text-xs text-amber-900">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">GEMINI_API_KEY is not configured on the server.</p>
            <p className="mt-0.5 text-amber-800">
              Add <code className="font-mono bg-amber-100 px-1 rounded">GEMINI_API_KEY</code> to{" "}
              <code className="font-mono bg-amber-100 px-1 rounded">apps/admin/.env.local</code> (and Vercel Project Environment Variables), then restart the server.
            </p>
          </div>
        </div>
      )}

      {/* ===================================================================
          MODE 1: SINGLE PACKAGE WORKFLOW
          =================================================================== */}
      {mode === "single" && (
        <div className="space-y-5">
          {/* Package Selection & Action Bar */}
          <div className="bg-white rounded-2xl border border-[#E5EAF1] p-4 sm:p-5 shadow-xs space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3">
              <div className="flex-1 space-y-1.5">
                <label className="block text-xs font-bold text-[#172B4D]">
                  Select Existing Tour Package
                </label>
                <select
                  value={selectedTourId}
                  onChange={(e) => handleSelectTour(e.target.value)}
                  disabled={loadingTours || isWorkingStatus(status) || embeddedModal}
                  className="w-full h-11 px-3.5 text-xs sm:text-sm bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl text-[#172B4D] font-semibold focus:bg-white focus:outline-hidden disabled:opacity-70"
                >
                  {loadingTours ? (
                    <option value="">Loading packages from Supabase...</option>
                  ) : tours.length === 0 ? (
                    <option value="">No tours found</option>
                  ) : (
                    tours.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({t.state || t.destination?.name || "India"} • {t.days}D/{t.nights}N)
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold ${STATUS_BADGE_STYLES[status]}`}
                >
                  {isWorkingStatus(status) && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  {status === "Completed" && <CheckCircle2 className="w-3.5 h-3.5" />}
                  {status === "Failed" && <AlertTriangle className="w-3.5 h-3.5" />}
                  <span>{status === "idle" ? "Ready" : status}</span>
                </span>

                <button
                  type="button"
                  onClick={() => runResearchAndGenerateAll(true)}
                  disabled={!selectedTourId || isWorkingStatus(status) || !configStatus?.geminiConfigured}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[#E5EAF1] bg-white hover:bg-[#F8FAFC] text-[#082B50] text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Research Only</span>
                </button>

                <button
                  type="button"
                  onClick={() => runResearchAndGenerateAll(false)}
                  disabled={!selectedTourId || isWorkingStatus(status) || !configStatus?.geminiConfigured}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#F04B16] hover:bg-[#d94012] text-white text-xs font-bold shadow-sm cursor-pointer disabled:opacity-50"
                >
                  {isWorkingStatus(status) ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  <span>Research &amp; Generate 5 AI Images</span>
                </button>
              </div>
            </div>

            {errorMsg && (
              <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {status === "Completed" && uploadedPaths.length > 0 && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs text-emerald-800 space-y-1">
                <div className="flex items-center gap-2 font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Uploaded to Supabase Storage &amp; Updated Tour Record</span>
                </div>
                <p className="font-mono text-[11px] text-emerald-700">
                  {uploadedPaths.join(" • ")}
                </p>
              </div>
            )}
          </div>

          {/* Google Research Summary & References */}
          {research && (
            <div className="bg-white rounded-2xl border border-[#E5EAF1] p-4 sm:p-5 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E5EAF1]">
                <div>
                  <h2 className="text-sm font-bold text-[#082B50] flex items-center gap-2">
                    <Compass className="w-4 h-4 text-[#F04B16]" />
                    <span>Google Visual Research &amp; Package Analysis</span>
                  </h2>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Theme: <strong className="text-[#082B50]">{research.analysis.theme}</strong> •{" "}
                    Route: {research.analysis.routeSummary}
                  </p>
                </div>

                {Object.keys(previews).length === 0 && (
                  <button
                    type="button"
                    onClick={() => generateAllSlotsFromResearch(research, editablePrompts)}
                    disabled={isWorkingStatus(status)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#082B50] hover:bg-[#123F68] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Generate All 5 Images from Prompts</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-7 space-y-3">
                  <p className="text-xs text-slate-700 leading-relaxed bg-[#F8FAFC] p-3 rounded-xl border border-[#E5EAF1]">
                    {research.researchSummary}
                  </p>

                  {research.visualCharacteristics.length > 0 && (
                    <div>
                      <p className="text-[11px] font-bold text-[#082B50] uppercase tracking-wider mb-1.5">
                        Verified Visual Cues Used in Prompts
                      </p>
                      <ul className="space-y-1 text-xs text-slate-600 list-disc pl-4">
                        {research.visualCharacteristics.map((c, idx) => (
                          <li key={idx}>{c}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {research.analysis.searchQueries.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {research.analysis.searchQueries.map((q, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-semibold"
                        >
                          <Search className="w-2.5 h-2.5" />
                          <span>{q}</span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Visual References Panel (Research Only) */}
                <div className="lg:col-span-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-[#082B50] uppercase tracking-wider">
                      Google &amp; Tourism References
                    </span>
                    <span className="text-[10px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                      Reference Only — Not Saved
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-1">
                    {research.references.slice(0, 6).map((ref) => (
                      <a
                        key={ref.id}
                        href={ref.contextUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group rounded-xl border border-[#E5EAF1] bg-[#F8FAFC] hover:border-[#082B50]/40 overflow-hidden flex flex-col transition-all"
                      >
                        {ref.thumbnailUrl && (
                          <div className="aspect-[16/10] w-full bg-slate-200 overflow-hidden">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={ref.thumbnailUrl}
                              alt={ref.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        <div className="p-2 space-y-0.5">
                          <p className="text-[10px] font-bold text-[#172B4D] line-clamp-1 group-hover:text-[#F04B16]">
                            {ref.title}
                          </p>
                          <div className="flex items-center justify-between text-[9px] text-slate-500">
                            <span className="truncate">{ref.sourceDomain}</span>
                            <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                          </div>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Generated 5-Slot Preview & Approval Grid */}
          {research && (
            <div className="bg-white rounded-2xl border border-[#E5EAF1] p-4 sm:p-5 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E5EAF1]">
                <div>
                  <h2 className="text-sm font-bold text-[#082B50] flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-[#F04B16]" />
                    <span>Generated Image Previews (5 Unique Slots)</span>
                  </h2>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Approve, reject, or regenerate any individual slot before uploading to Supabase Storage.
                  </p>
                </div>

                {Object.keys(previews).length > 0 && (
                  <button
                    type="button"
                    onClick={approveAllGenerated}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold cursor-pointer self-start"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Approve All Generated</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {research.slotPrompts.map((spec) => {
                  const preview = previews[spec.slot];
                  const isRegen = regeneratingSlot === spec.slot;
                  const isPromptOpen = Boolean(expandedPrompts[spec.slot]);

                  return (
                    <div
                      key={spec.slot}
                      className={`rounded-2xl border overflow-hidden flex flex-col bg-[#FAFCFF] transition-all ${
                        preview?.approvalState === "approved"
                          ? "border-emerald-400 ring-2 ring-emerald-100"
                          : preview?.approvalState === "rejected"
                          ? "border-red-300 opacity-75"
                          : "border-[#E5EAF1]"
                      }`}
                    >
                      {/* Slot Header */}
                      <div className="p-3 bg-white border-b border-[#E5EAF1] flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#082B50] text-white">
                              {spec.label}
                            </span>
                            {preview && (
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                  preview.approvalState === "approved"
                                    ? "bg-emerald-100 text-emerald-800"
                                    : preview.approvalState === "rejected"
                                    ? "bg-red-100 text-red-700"
                                    : "bg-amber-100 text-amber-800"
                                }`}
                              >
                                {preview.approvalState}
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-bold text-[#172B4D] truncate mt-1">
                            {spec.subject}
                          </p>
                          <p className="text-[10px] text-slate-500 font-mono truncate">
                            {spec.targetPath}
                          </p>
                        </div>
                      </div>

                      {/* Image Preview Box */}
                      <div className="relative aspect-[16/9] w-full bg-slate-100 flex items-center justify-center overflow-hidden">
                        {isRegen || (!preview && status === "Generating Images") ? (
                          <div className="flex flex-col items-center gap-1.5 text-slate-500">
                            <RefreshCw className="w-5 h-5 animate-spin text-[#F04B16]" />
                            <span className="text-[11px] font-semibold">
                              Generating 16:9 WebP...
                            </span>
                          </div>
                        ) : preview ? (
                          <>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={preview.previewDataUrl}
                              alt={spec.subject}
                              className="w-full h-full object-cover"
                            />
                            <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-black/70 text-white text-[10px] font-semibold">
                              {preview.width}×{preview.height} • {formatBytes(preview.byteSize)}
                            </span>
                          </>
                        ) : (
                          <div className="text-center p-4 text-slate-400 text-xs">
                            Prompt ready — click Generate
                          </div>
                        )}
                      </div>

                      {/* Controls & Prompt Editor */}
                      <div className="p-3 space-y-2.5 flex-1 flex flex-col justify-between">
                        <div>
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedPrompts((prev) => ({
                                ...prev,
                                [spec.slot]: !prev[spec.slot],
                              }))
                            }
                            className="w-full flex items-center justify-between text-[11px] font-bold text-slate-600 hover:text-[#082B50] cursor-pointer"
                          >
                            <span>Prompt &amp; Regeneration Note</span>
                            {isPromptOpen ? (
                              <ChevronUp className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            )}
                          </button>

                          {isPromptOpen && (
                            <div className="mt-2 space-y-2">
                              <textarea
                                rows={3}
                                value={editablePrompts[spec.slot] ?? spec.prompt}
                                onChange={(e) =>
                                  setEditablePrompts((prev) => ({
                                    ...prev,
                                    [spec.slot]: e.target.value,
                                  }))
                                }
                                className="w-full p-2 text-[11px] bg-white border border-[#E5EAF1] rounded-lg text-[#172B4D] leading-relaxed"
                              />
                              <input
                                type="text"
                                placeholder="Optional tweak note (e.g. warmer sunrise light)..."
                                value={customNotes[spec.slot] || ""}
                                onChange={(e) =>
                                  setCustomNotes((prev) => ({
                                    ...prev,
                                    [spec.slot]: e.target.value,
                                  }))
                                }
                                className="w-full h-8 px-2.5 text-[11px] bg-white border border-[#E5EAF1] rounded-lg text-[#172B4D]"
                              />
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 pt-1">
                          <button
                            type="button"
                            disabled={!preview || isRegen}
                            onClick={() => setSlotApproval(spec.slot, "approved")}
                            className={`flex-1 inline-flex items-center justify-center gap-1 py-2 px-2 rounded-lg text-[11px] font-bold cursor-pointer disabled:opacity-40 transition-colors ${
                              preview?.approvalState === "approved"
                                ? "bg-emerald-600 text-white"
                                : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"
                            }`}
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Approve</span>
                          </button>

                          <button
                            type="button"
                            disabled={!preview || isRegen}
                            onClick={() => setSlotApproval(spec.slot, "rejected")}
                            className={`flex-1 inline-flex items-center justify-center gap-1 py-2 px-2 rounded-lg text-[11px] font-bold cursor-pointer disabled:opacity-40 transition-colors ${
                              preview?.approvalState === "rejected"
                                ? "bg-red-600 text-white"
                                : "bg-red-50 text-red-700 hover:bg-red-100 border border-red-200"
                            }`}
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </button>

                          <button
                            type="button"
                            disabled={isRegen || isWorkingStatus(status)}
                            onClick={() => handleRegenerateSlot(spec)}
                            className="inline-flex items-center justify-center gap-1 py-2 px-2.5 rounded-lg bg-[#082B50] hover:bg-[#123F68] text-white text-[11px] font-bold cursor-pointer disabled:opacity-40"
                            title="Regenerate this image"
                          >
                            <RefreshCw className={`w-3.5 h-3.5 ${isRegen ? "animate-spin" : ""}`} />
                            <span>Regenerate</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Explicit Overwrite Protection + Upload Footer */}
              {Object.keys(previews).length > 0 && (
                <div className="pt-4 border-t border-[#E5EAF1] space-y-3">
                  {hasExistingImages && selectedTour && (
                    <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 space-y-2">
                      <div className="flex items-start gap-2 text-xs text-amber-900">
                        <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold">
                            Existing Tour Images Detected — Overwrite Confirmation Required
                          </p>
                          <p className="text-[11px] text-amber-800 mt-0.5">
                            This package already has existing images (
                            {selectedTour.cover_image ? "1 cover" : "0 cover"} •{" "}
                            {selectedTour.gallery_images?.length || 0} gallery). Existing images are never overwritten automatically.
                          </p>
                        </div>
                      </div>

                      <label className="flex items-center gap-2 text-xs font-bold text-amber-950 cursor-pointer pt-1">
                        <input
                          type="checkbox"
                          checked={overwriteConfirmed}
                          onChange={(e) => setOverwriteConfirmed(e.target.checked)}
                          className="w-4 h-4 accent-[#F04B16] rounded cursor-pointer"
                        />
                        <span>
                          I explicitly approve replacing existing tour images with the {approvedPreviews.length} approved AI image(s).
                        </span>
                      </label>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <p className="text-xs text-slate-600">
                      <strong className="text-[#082B50]">{approvedPreviews.length}</strong> of{" "}
                      <strong>{Object.keys(previews).length}</strong> generated image(s) approved for upload.
                    </p>

                    <button
                      type="button"
                      onClick={handleUploadApproved}
                      disabled={
                        approvedPreviews.length === 0 ||
                        isWorkingStatus(status) ||
                        (hasExistingImages && !overwriteConfirmed)
                      }
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#16A36A] hover:bg-[#128a58] text-white text-xs font-bold shadow-sm cursor-pointer disabled:opacity-45"
                    >
                      {status === "Uploading Images" ? (
                        <RefreshCw className="w-4 h-4 animate-spin" />
                      ) : (
                        <Upload className="w-4 h-4" />
                      )}
                      <span>
                        Approve &amp; Upload ({approvedPreviews.length}) to Supabase Storage
                      </span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ===================================================================
          MODE 2: BULK GENERATION WITH CONTROLLED CONCURRENCY
          =================================================================== */}
      {mode === "bulk" && (
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-[#E5EAF1] p-4 sm:p-5 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-[#082B50] flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#F04B16]" />
                  <span>Bulk AI Image Generation (Quota-Safe Queue)</span>
                </h2>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Processes selected packages sequentially with controlled concurrency. All generated images pause at{" "}
                  <strong>Awaiting Admin Approval</strong> before updating Supabase.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setBulkSelectedIds(new Set(filteredBulkTours.map((t) => t.id)))}
                  disabled={bulkRunning}
                  className="px-3 py-2 rounded-lg border border-[#E5EAF1] text-xs font-bold text-[#082B50] hover:bg-slate-50 cursor-pointer"
                >
                  Select All ({filteredBulkTours.length})
                </button>
                <button
                  type="button"
                  onClick={startBulkGeneration}
                  disabled={bulkRunning || bulkSelectedIds.size === 0 || !configStatus?.geminiConfigured}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F04B16] hover:bg-[#d94012] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  {bulkRunning ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  <span>Generate for Selected ({bulkSelectedIds.size})</span>
                </button>
              </div>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Filter packages by name, state, or category..."
                value={bulkSearch}
                onChange={(e) => setBulkSearch(e.target.value)}
                className="w-full h-10 pl-9 pr-3 text-xs bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl text-[#172B4D]"
              />
            </div>

            <div className="divide-y divide-[#E5EAF1] border border-[#E5EAF1] rounded-xl overflow-hidden">
              {filteredBulkTours.map((tour) => {
                const job = bulkJobs[tour.id];
                const checked = bulkSelectedIds.has(tour.id);
                const previewCount = job ? Object.keys(job.previews).length : 0;

                return (
                  <div
                    key={tour.id}
                    className="p-3 bg-white hover:bg-[#FAFCFF] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={bulkRunning}
                        onChange={() => toggleBulkSelect(tour.id)}
                        className="w-4 h-4 accent-[#F04B16] cursor-pointer shrink-0"
                      />
                      <div className="w-14 h-10 rounded-lg bg-slate-100 border border-[#E5EAF1] overflow-hidden shrink-0">
                        {tour.cover_image ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={tour.cover_image}
                            alt={tour.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-400">
                            <ImageIcon className="w-4 h-4" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#172B4D] truncate">{tour.name}</p>
                        <p className="text-[11px] text-slate-500">
                          {tour.state || tour.destination?.name || "India"} • {tour.days}D/{tour.nights}N •{" "}
                          {tour.gallery_images?.length || 0} gallery images
                        </p>
                        {job?.error && (
                          <p className="text-[11px] text-red-600 mt-0.5">{job.error}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                      {job && (
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[10px] font-bold ${STATUS_BADGE_STYLES[job.status]}`}
                        >
                          {isWorkingStatus(job.status) && (
                            <RefreshCw className="w-3 h-3 animate-spin" />
                          )}
                          <span>
                            {job.status}
                            {previewCount > 0 && job.status === "Generating Images"
                              ? ` (${previewCount}/5)`
                              : ""}
                          </span>
                        </span>
                      )}

                      {job && previewCount > 0 && (
                        <button
                          type="button"
                          onClick={() => setActiveBulkPreviewTourId(tour.id)}
                          className="px-3 py-1.5 rounded-lg bg-[#082B50] text-white text-[11px] font-bold hover:bg-[#123F68] cursor-pointer"
                        >
                          Review ({previewCount}) &amp; Approve
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bulk Review Drawer/Modal */}
          {activeBulkJob && (
            <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-5 space-y-4 shadow-2xl">
                <div className="flex items-center justify-between border-b border-[#E5EAF1] pb-3">
                  <div>
                    <h3 className="text-sm font-bold text-[#082B50]">
                      Review Generated Images: {activeBulkJob.tour.name}
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      {activeBulkJob.research?.researchSummary}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveBulkPreviewTourId(null)}
                    className="p-1.5 rounded-lg border border-[#E5EAF1] text-slate-500 hover:text-[#082B50] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {ALL_IMAGE_SLOTS.map((slot) => {
                    const p = activeBulkJob.previews[slot];
                    if (!p) return null;
                    return (
                      <div
                        key={slot}
                        className="rounded-xl border border-[#E5EAF1] overflow-hidden bg-[#FAFCFF]"
                      >
                        <div className="aspect-[16/9] bg-slate-100 relative">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={p.previewDataUrl}
                            alt={p.subject}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="p-2.5 space-y-1">
                          <span className="text-[10px] font-bold text-[#F04B16] uppercase">
                            {p.label}
                          </span>
                          <p className="text-xs font-bold text-[#172B4D] line-clamp-1">
                            {p.subject}
                          </p>
                          <p className="text-[10px] text-slate-500 font-mono truncate">
                            {p.targetPath}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {(Boolean(activeBulkJob.tour.cover_image) ||
                  (activeBulkJob.tour.gallery_images?.length || 0) > 0) && (
                  <label className="flex items-center gap-2 p-3 rounded-xl bg-amber-50 border border-amber-300 text-xs font-bold text-amber-950 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={activeBulkJob.overwriteConfirmed}
                      onChange={(e) =>
                        updateBulkJob(activeBulkJob.tour.id, {
                          overwriteConfirmed: e.target.checked,
                        })
                      }
                      className="w-4 h-4 accent-[#F04B16]"
                    />
                    <span>
                      I confirm overwriting existing images for {activeBulkJob.tour.name}.
                    </span>
                  </label>
                )}

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E5EAF1]">
                  <button
                    type="button"
                    onClick={() => setActiveBulkPreviewTourId(null)}
                    className="px-4 py-2 rounded-xl border border-[#E5EAF1] text-xs font-bold text-slate-600 cursor-pointer"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBulkApproveAndUpload(activeBulkJob.tour.id)}
                    disabled={activeBulkJob.status === "Uploading Images"}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#16A36A] hover:bg-[#128a58] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Approve &amp; Upload to Supabase Storage</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
