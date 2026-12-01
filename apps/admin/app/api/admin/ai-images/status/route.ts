import { NextResponse } from "next/server";
import { verifyAdminAuth } from "@/lib/supabase/auth-guard";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  getGeminiApiKey,
  getGeminiImageModel,
  getGeminiResearchModel,
} from "@/lib/ai/gemini-client";

export async function GET(request: Request) {
  const auth = await verifyAdminAuth(request);
  if (!auth.isAdmin) {
    return NextResponse.json(
      {
        success: false,
        message: auth.statusCode === 403 ? "Forbidden" : "Authentication required",
        error: auth.error || "Administrator privileges required",
      },
      { status: auth.statusCode || 401 }
    );
  }

  const googleSearchKey = Boolean((process.env.GOOGLE_SEARCH_API_KEY || "").trim());
  const googleSearchCx = Boolean((process.env.GOOGLE_SEARCH_CX || "").trim());

  return NextResponse.json({
    success: true,
    data: {
      geminiConfigured: Boolean(getGeminiApiKey()),
      googleImageSearchConfigured: googleSearchKey && googleSearchCx,
      googleSearchGroundingEnabled: Boolean(getGeminiApiKey()),
      supabaseConfigured: isSupabaseConfigured() && Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
      researchModel: getGeminiResearchModel(),
      imageModel: getGeminiImageModel(),
    },
  });
}
