/**
 * The `CLOUD_EXPORT_PROVIDERS` environment flag: which cloud delivery
 * destinations (Google Drive, Box, OneDrive) this server offers for scheduled
 * exports.
 *
 * Cloud exports are OFF unless named here. They were never tested against a
 * real tenant, need an OAuth app registered with each vendor and the instance
 * reachable from the internet, and an organisation is unlikely to approve
 * sending report data to a vendor it has not adopted. So the default is the
 * two destinations that stay inside the organisation: local disk and email.
 *
 * Three states, and the difference between the last two is load-bearing:
 *
 *   - a list (`onedrive`, `google-drive,box`, `all`) — exactly those providers;
 *   - set but blank (`CLOUD_EXPORT_PROVIDERS=""`) or `none` — none at all;
 *   - **absent** — no explicit choice has been made. The server then keeps any
 *     provider that is already in use (a stored credential or a schedule
 *     pointing at it) and hides the rest, so an upgrade never silently stops a
 *     working export. That fallback lives in `lib/cloud-exports.ts`, because
 *     it needs the database.
 *
 * Read per call, never captured at module load, so changing `.env` takes
 * effect on a restart with no rebuild. It must never become a `NEXT_PUBLIC_`
 * variable: those are inlined into the client bundle at build time, which
 * would make the setting a rebuild and put it in every visitor's JavaScript.
 *
 * Zero imports, like `roles.ts`/`csp.ts`: `src/instrumentation.ts` imports this
 * at boot to report unknown names, and that module must not pull in Prisma.
 */

export const CLOUD_EXPORT_PROVIDERS_ENV = "CLOUD_EXPORT_PROVIDERS";

/** Every cloud destination the code knows how to deliver to. */
export const CLOUD_EXPORT_PROVIDER_IDS = ["google-drive", "box", "onedrive"] as const;
export type CloudExportProviderId = (typeof CLOUD_EXPORT_PROVIDER_IDS)[number];

export const CLOUD_EXPORT_PROVIDER_LABELS: Record<CloudExportProviderId, string> = {
  "google-drive": "Google Drive",
  box: "Box",
  onedrive: "OneDrive",
};

export function isCloudExportProviderId(value: unknown): value is CloudExportProviderId {
  return typeof value === "string" && (CLOUD_EXPORT_PROVIDER_IDS as readonly string[]).includes(value);
}

export type CloudExportFlag =
  | { mode: "unset" }
  | { mode: "explicit"; providers: CloudExportProviderId[]; unknown: string[] };

/**
 * Parse the flag. Names are comma- or whitespace-separated and case-insensitive;
 * `all` means every provider and `none` means none. An unrecognised name is
 * ignored and returned in `unknown` (the boot check names it) rather than
 * throwing — a typo in `.env` must not stop the server, and ignoring it fails
 * closed: the provider it was meant to be stays off.
 */
export function parseCloudExportFlag(raw: string | undefined): CloudExportFlag {
  if (raw === undefined) return { mode: "unset" };
  const providers = new Set<CloudExportProviderId>();
  const unknown: string[] = [];
  for (const token of raw.split(/[\s,]+/)) {
    const name = token.trim().toLowerCase();
    if (!name || name === "none") continue;
    if (name === "all") {
      for (const id of CLOUD_EXPORT_PROVIDER_IDS) providers.add(id);
    } else if (isCloudExportProviderId(name)) {
      providers.add(name);
    } else {
      unknown.push(token.trim());
    }
  }
  // Report in the canonical order, so the UI and logs read the same every time.
  return {
    mode: "explicit",
    providers: CLOUD_EXPORT_PROVIDER_IDS.filter((id) => providers.has(id)),
    unknown,
  };
}

export function readCloudExportFlag(): CloudExportFlag {
  return parseCloudExportFlag(process.env[CLOUD_EXPORT_PROVIDERS_ENV]);
}
