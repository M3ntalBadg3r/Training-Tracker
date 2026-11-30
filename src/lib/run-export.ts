/**
 * Core export execution logic shared between the "Run Now" and cron-based execute endpoints.
 */

import prisma from "@/lib/prisma";
import { fetchReportData, type ReportType } from "@/lib/report-queries";
import { generateExportBuffer, getFileExtension, getMimeType } from "@/lib/server-export";
import {
  deliverLocal,
  deliverEmail,
  deliverGoogleDrive,
  deliverBox,
  deliverOneDrive,
  normaliseLocalExportConfig,
  ExportConfigError,
} from "@/lib/export-destinations";
import {
  markCredentialSuccess,
  markCredentialFailure,
  readCredentialConfig,
  describeDeliveryError,
} from "@/lib/credential-health";
import { cloudProviderDisabledMessage, isDeliveryProviderEnabled } from "@/lib/cloud-exports";
import { isCloudExportProviderId } from "@/lib/cloud-export-flag";
import type { ScheduledExport } from "@prisma/client";

function buildFilename(schedule: ScheduledExport): string {
  const now = new Date();
  const ts = now.toISOString().replace(/[:.]/g, "-").slice(0, 19);
  const ext = getFileExtension(schedule.format);
  const safe = schedule.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return `${safe}-${ts}.${ext}`;
}

async function getCredential(provider: string): Promise<Record<string, unknown> | null> {
  return readCredentialConfig(provider);
}

function requireRefreshToken(provider: string, cred: Record<string, unknown>): string {
  const token = typeof cred.refreshToken === "string" ? cred.refreshToken : "";
  if (!token) {
    throw new Error(`${provider} credential is missing a refresh token — please reconnect from Admin > Scheduled Exports.`);
  }
  return token;
}

export async function runExport(schedule: ScheduledExport): Promise<{ status: string; error?: string }> {
  let credentialProvider: string | null = null;
  try {
    // A cloud destination this server does not offer (CLOUD_EXPORT_PROVIDERS)
    // is refused here as well as at save time: a schedule saved while the
    // provider was enabled must stop delivering once it is not. Thrown as an
    // ExportConfigError so the message reaches lastError verbatim, and before
    // the report is built or `credentialProvider` is set, so no work is wasted
    // and the stored credential is not marked failed for a refusal that has
    // nothing to do with it.
    if (isCloudExportProviderId(schedule.destination) && !(await isDeliveryProviderEnabled(schedule.destination))) {
      throw new ExportConfigError(cloudProviderDisabledMessage(schedule.destination));
    }

    const reportResult = await fetchReportData(schedule.reportType as ReportType, schedule.companyId);
    const buffer = generateExportBuffer(reportResult.data, reportResult.columns, schedule.format, reportResult.title);
    const filename = buildFilename(schedule);
    const mimeType = getMimeType(schedule.format);
    const config = schedule.config as Record<string, unknown>;

    switch (schedule.destination) {
      case "local": {
        // Re-validate on every run, not just on save: `execute` replays rows
        // persisted before this check existed, so a path stored earlier must
        // still be rejected now.
        const local = normaliseLocalExportConfig(config);
        if ("error" in local) {
          console.warn(
            `[run-export] schedule ${schedule.id} ("${schedule.name}") has an out-of-root output path; refusing to deliver.`,
          );
          throw new ExportConfigError(local.error);
        }
        await deliverLocal(buffer, filename, local);
        break;
      }

      case "email": {
        credentialProvider = "email";
        const cred = await getCredential("email");
        if (!cred) throw new Error("Email credentials not configured");
        await deliverEmail(buffer, filename, mimeType, `Scheduled Report: ${schedule.name}`, {
          host: String(cred.host),
          port: Number(cred.port ?? 587),
          secure: Boolean(cred.secure),
          user: String(cred.user),
          password: String(cred.password),
          from: String(cred.from),
          to: String(config.to ?? cred.from),
          allowInsecureTls: cred.allowInsecureTls === true,
        });
        break;
      }

      case "google-drive": {
        credentialProvider = "google-drive";
        const cred = await getCredential("google-drive");
        if (!cred) throw new Error("Google Drive credentials not configured");
        await deliverGoogleDrive(buffer, filename, mimeType, {
          clientId: String(cred.clientId),
          clientSecret: String(cred.clientSecret),
          refreshToken: requireRefreshToken("google-drive", cred),
          folderId: config.folderId ? String(config.folderId) : (cred.folderId ? String(cred.folderId) : undefined),
        });
        break;
      }

      case "box": {
        credentialProvider = "box";
        const cred = await getCredential("box");
        if (!cred) throw new Error("Box credentials not configured");
        await deliverBox(buffer, filename, {
          clientId: String(cred.clientId),
          clientSecret: String(cred.clientSecret),
          refreshToken: requireRefreshToken("box", cred),
          folderId: config.folderId ? String(config.folderId) : (cred.folderId ? String(cred.folderId) : undefined),
        });
        break;
      }

      case "onedrive": {
        credentialProvider = "onedrive";
        const cred = await getCredential("onedrive");
        if (!cred) throw new Error("OneDrive credentials not configured");
        await deliverOneDrive(buffer, filename, {
          clientId: String(cred.clientId),
          clientSecret: String(cred.clientSecret),
          refreshToken: requireRefreshToken("onedrive", cred),
          tenantId: cred.tenantId ? String(cred.tenantId) : undefined,
          folderPath: config.folderPath ? String(config.folderPath) : (cred.folderPath ? String(cred.folderPath) : undefined),
        });
        break;
      }

      default:
        throw new Error(`Unknown destination: ${schedule.destination}`);
    }

    await prisma.scheduledExport.update({
      where: { id: schedule.id },
      data: { lastRunAt: new Date(), lastStatus: "success", lastError: null },
    });

    if (credentialProvider) {
      await markCredentialSuccess(credentialProvider);
    }

    return { status: "success" };
  } catch (err) {
    // A delivery failure carries the remote host's own answer, which for a
    // network destination describes what is reachable from this server. Our own
    // messages pass through; anything else is classified. The raw text is
    // logged, not stored.
    const { message, status } = describeDeliveryError(err, credentialProvider);
    await prisma.scheduledExport.update({
      where: { id: schedule.id },
      data: { lastRunAt: new Date(), lastStatus: "error", lastError: message },
    });

    if (credentialProvider) {
      await markCredentialFailure(credentialProvider, message, status);
    }

    return { status: "error", error: message };
  }
}
