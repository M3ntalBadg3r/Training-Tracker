import { NextRequest, NextResponse } from "next/server";
import { requireAuth, handleAuthError, AuthError } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { authorizeCronRequest } from "@/lib/cron-nonce";
import { checkCredential, getCredentialHealthSummary } from "@/lib/credential-health";
import { isDeliveryProviderEnabled } from "@/lib/cloud-exports";

interface CheckBody {
  provider?: string;
}

/**
 * Run health checks against the configured credentials.
 *
 * Auth: either an admin session OR a valid HMAC `X-Cron-Signature` header.
 * Body: optional `{provider}` to check just one provider; omitted = all configured.
 */
export async function POST(request: NextRequest) {
  const cronAuthorised =
    request.headers.get("x-auto-credential-check") === "true" &&
    (await authorizeCronRequest(request));

  if (!cronAuthorised) {
    try {
      await requireAuth(request, "Admin");
    } catch (error) {
      return handleAuthError(error as AuthError);
    }
  }

  let body: CheckBody = {};
  try {
    if (request.headers.get("content-type")?.includes("application/json")) {
      body = (await request.json()) as CheckBody;
    }
  } catch {
    body = {};
  }

  const providers = body.provider
    ? [body.provider]
    : (await prisma.exportCredential.findMany({ select: { provider: true } })).map(
        (r: { provider: string }) => r.provider,
      );

  const results: Array<{ provider: string; status: string; error?: string }> = [];
  for (const provider of providers) {
    // A stored credential for a provider this server does not offer is kept,
    // but never contacted: the daily check would otherwise go on probing a
    // vendor the organisation has not approved.
    if (!(await isDeliveryProviderEnabled(provider))) continue;
    try {
      const result = await checkCredential(provider);
      results.push({ provider, status: result.status, error: result.error });
    } catch (err) {
      // The probe already classifies its own transport failures; anything
      // reaching here is unexpected, so log it and stay generic.
      console.warn(`[credentials/check] ${provider} check threw:`, err);
      results.push({
        provider,
        status: "failed",
        error: "The connection test failed. See the server log for details.",
      });
    }
  }

  const summary = await getCredentialHealthSummary();
  return NextResponse.json({ checked: results.length, results, summary });
}
