/**
 * Which cloud export destinations this server offers — the server half of the
 * `CLOUD_EXPORT_PROVIDERS` flag (`lib/cloud-export-flag.ts` documents the flag
 * itself).
 *
 * Every place that could reach a cloud provider asks here, not the UI: the
 * schedule and credential write routes, the connection test, the OAuth start
 * and callback, the daily credential check, the health summary behind the
 * expiry banner, and `run-export.ts` at delivery time. Hiding the options on
 * the page is what an admin sees; this is what actually holds.
 *
 * **When the flag is absent** a provider stays enabled if it is already in use
 * — a stored credential, or a schedule whose destination is that provider.
 * That is what lets an upgrade introduce the default-off rule without breaking
 * an install that already exports to a cloud provider, and it works however
 * the new code arrived (scripted update, manual pull, restored backup). Once
 * the flag is set, it is the whole answer and the database is not consulted.
 *
 * Server-only: imports Prisma.
 */

import prisma from "@/lib/prisma";
import {
  CLOUD_EXPORT_PROVIDER_IDS,
  CLOUD_EXPORT_PROVIDER_LABELS,
  isCloudExportProviderId,
  readCloudExportFlag,
  type CloudExportProviderId,
} from "@/lib/cloud-export-flag";

export interface CloudExportAvailability {
  /** The cloud providers this server offers, in canonical order. */
  enabled: CloudExportProviderId[];
  /**
   * `env` — the flag decided. `inUse` — the flag is absent, and `enabled` is
   * exactly the providers that were already configured.
   */
  source: "env" | "inUse";
}

export async function getCloudExportAvailability(): Promise<CloudExportAvailability> {
  const flag = readCloudExportFlag();
  if (flag.mode === "explicit") {
    return { enabled: flag.providers, source: "env" };
  }

  const ids = [...CLOUD_EXPORT_PROVIDER_IDS];
  const [credentials, schedules] = await Promise.all([
    prisma.exportCredential.findMany({
      where: { provider: { in: ids } },
      select: { provider: true },
    }),
    prisma.scheduledExport.findMany({
      where: { destination: { in: ids } },
      select: { destination: true },
      distinct: ["destination"],
    }),
  ]);
  const inUse = new Set<string>([
    ...credentials.map((c) => c.provider),
    ...schedules.map((s) => s.destination),
  ]);
  return {
    enabled: CLOUD_EXPORT_PROVIDER_IDS.filter((id) => inUse.has(id)),
    source: "inUse",
  };
}

/**
 * Whether a destination or credential provider may be used. `local` and
 * `email` are always allowed; a cloud provider only when enabled; anything
 * else is not a provider this server knows, and is refused.
 */
export async function isDeliveryProviderEnabled(provider: string): Promise<boolean> {
  if (provider === "local" || provider === "email") return true;
  if (!isCloudExportProviderId(provider)) return false;
  const { enabled } = await getCloudExportAvailability();
  return enabled.includes(provider);
}

/** The fixed message every refusal uses. Names the provider and the setting, nothing else. */
export function cloudProviderDisabledMessage(provider: string): string {
  const label = isCloudExportProviderId(provider) ? CLOUD_EXPORT_PROVIDER_LABELS[provider] : "This destination";
  return `${label} exports are not enabled on this server. A server administrator can enable them with the CLOUD_EXPORT_PROVIDERS setting.`;
}

/**
 * Validate a schedule's destination before it is stored: one of the known
 * destinations, and — for a cloud provider — one this server offers. Returns
 * the 400 message, or null when it is acceptable.
 *
 * The routes call this only when a destination is being set or changed, so an
 * existing schedule on a provider that has since been disabled can still be
 * renamed, paused, deleted or moved to another destination.
 */
export async function destinationProblem(destination: unknown): Promise<string | null> {
  if (typeof destination !== "string") return "Unknown destination";
  if (destination === "local" || destination === "email") return null;
  if (!isCloudExportProviderId(destination)) return "Unknown destination";
  return (await isDeliveryProviderEnabled(destination)) ? null : cloudProviderDisabledMessage(destination);
}
