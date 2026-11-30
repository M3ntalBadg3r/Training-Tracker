import { NextRequest, NextResponse } from "next/server";
import { requireAuth, handleAuthError } from "@/lib/auth";
import { getCloudExportAvailability } from "@/lib/cloud-exports";

/**
 * Which cloud export destinations this server offers, for the Scheduled
 * Exports page (`lib/cloud-exports.ts`). Local disk and email are always
 * available and are not listed.
 *
 * Answers only names from a fixed list and how they were decided — never the
 * raw environment value, which could carry an operator's typo or comment.
 */
export async function GET(request: NextRequest) {
  try {
    await requireAuth(request, "Admin");
  } catch (error) {
    return handleAuthError(error);
  }

  const { enabled, source } = await getCloudExportAvailability();
  return NextResponse.json({ cloud: enabled, source });
}
