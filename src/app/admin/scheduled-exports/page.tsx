"use client";

import { useState, useEffect, useCallback } from "react";
import PageHeader from "@/components/layout/PageHeader";
import Modal from "@/components/ui/Modal";
import CredentialHealthBanner from "@/components/admin/CredentialHealthBanner";
import CompanyPicker from "@/components/company/CompanyPicker";
import ProviderCredentialWizard, { type WizardProvider } from "@/components/admin/ProviderCredentialWizard";
import {
  Plus,
  Pencil,
  Trash2,
  Play,
  CheckCircle,
  AlertTriangle,
  AlertCircle,
  Clock,
  ChevronDown,
  ChevronUp,
  Mail,
  HardDrive,
  Cloud,
  Link2,
  RefreshCw,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface ScheduledExport {
  id: number;
  name: string;
  companyId: number;
  companyName?: string | null;
  reportType: string;
  format: string;
  destination: string;
  config: Record<string, string | number | boolean>;
  enabled: boolean;
  frequency: string;
  time: string;
  dayOfWeek: number | null;
  dayOfMonth: number | null;
  lastRunAt: string | null;
  lastStatus: string | null;
  lastError: string | null;
  createdAt: string;
}

interface CompanyOption { id: number; name: string }

interface Credential {
  provider: string;
  updatedAt: string;
  config?: Record<string, unknown>;
  hasSecrets?: string[];
}

// ─── Constants ────────────────────────────────────────────────────────────────

const REPORT_TYPES = [
  { value: "trained-not-certified", label: "Trained but Not Certified" },
  { value: "legacy-gap", label: "Legacy Replacement Gap" },
  { value: "learner-scorecard", label: "Learner Achievement Scorecard" },
  { value: "by-product", label: "By Product Type" },
  { value: "by-function", label: "By Function" },
  { value: "expiring-soon", label: "Expiring Soon" },
  { value: "currently-expired", label: "Currently Expired" },
  { value: "last-12-months", label: "Achieved in Last 12 Months" },
];

const FORMATS = [
  { value: "csv", label: "CSV" },
  { value: "excel", label: "Excel (XLSX)" },
  { value: "pdf", label: "PDF" },
];

// Cloud destinations are shown only when this server offers them — see
// `lib/cloud-export-flag.ts` (CLOUD_EXPORT_PROVIDERS). The list here is every
// destination the page knows how to configure; `GET …/destinations` decides
// which cloud ones are visible.
const ALWAYS_AVAILABLE_DESTINATIONS = new Set(["local", "email"]);

const DESTINATIONS = [
  { value: "local", label: "Local Filesystem", icon: HardDrive },
  { value: "email", label: "Email", icon: Mail },
  { value: "google-drive", label: "Google Drive", icon: Cloud },
  { value: "box", label: "Box", icon: Cloud },
  { value: "onedrive", label: "OneDrive", icon: Cloud },
];

const FREQUENCIES = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
];

const DAYS_OF_WEEK = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// ─── Timezone Helpers ────────────────────────────────────────────────────────
// Schedule times are stored as UTC in the database.
// The UI displays and accepts times in the browser's local timezone.

function utcToLocal(utcTime: string): string {
  const [h, m] = utcTime.split(":").map(Number);
  const d = new Date();
  d.setUTCHours(h, m, 0, 0);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function localToUtc(localTime: string): string {
  const [h, m] = localTime.split(":").map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`;
}

function browserTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    return "local time";
  }
}

const DAYS_OF_MONTH = Array.from({ length: 31 }, (_, i) => i + 1);

interface CredentialField {
  key: string;
  label: string;
  type: "text" | "number" | "password" | "checkbox";
  placeholder?: string;
  /** Text beside a checkbox. Defaults to "Enabled". */
  checkboxLabel?: string;
  /** Optional explanatory line under the control. */
  help?: string;
}

const CREDENTIAL_PROVIDERS: { provider: string; label: string; fields: CredentialField[] }[] = [
  {
    provider: "email",
    label: "Email (SMTP)",
    fields: [
      { key: "host", label: "SMTP Host", type: "text", placeholder: "smtp.example.com" },
      { key: "port", label: "Port", type: "number", placeholder: "587" },
      { key: "secure", label: "Implicit SSL/TLS (port 465)", type: "checkbox" },
      { key: "user", label: "Username", type: "text", placeholder: "user@example.com" },
      { key: "password", label: "Password", type: "password", placeholder: "" },
      { key: "from", label: "From Address", type: "text", placeholder: "reports@example.com" },
      {
        key: "allowInsecureTls",
        label: "Certificate checking",
        type: "checkbox",
        checkboxLabel: "Allow self-signed certificate (less secure)",
        help: "Leave this off. Ticking it accepts any certificate the mail server offers, so the connection can no longer be told apart from one intercepted on the way. Only use it for a mail server on your own network whose certificate you cannot replace.",
      },
    ],
  },
];

// Cloud providers handled by the OAuth wizard (no inline form).
const CLOUD_PROVIDERS: { provider: WizardProvider; label: string; description: string }[] = [
  {
    provider: "google-drive",
    label: "Google Drive",
    description: "Upload reports to a Google Drive folder via OAuth.",
  },
  {
    provider: "box",
    label: "Box",
    description: "Upload reports to a Box folder via OAuth.",
  },
  {
    provider: "onedrive",
    label: "OneDrive",
    description: "Upload reports to your OneDrive via Microsoft delegated OAuth.",
  },
];

interface HealthEntry {
  provider: string;
  label: string;
  configured: boolean;
  status: "ok" | "expiring" | "expired" | "failed" | "unknown";
  daysIdle: number | null;
  daysUntilExpiry: number | null;
  message: string;
  lastCheckedAt: string | null;
  lastSuccessAt: string | null;
  lastCheckError: string | null;
}

// ─── Destination config fields ────────────────────────────────────────────────

function DestinationConfigFields({
  destination,
  config,
  onChange,
}: {
  destination: string;
  config: Record<string, string | number | boolean>;
  onChange: (key: string, value: string | number | boolean) => void;
}) {
  switch (destination) {
    case "local":
      return (
        <div className="space-y-3">
          <div>
            <label className="block text-sm text-gray-600 mb-1">Output Path</label>
            <input
              type="text"
              value={String(config.path ?? "")}
              onChange={(e) => onChange("path", e.target.value)}
              className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm font-mono"
              placeholder="Leave blank for the default exports folder"
            />
            <p className="text-xs text-gray-400 mt-1">
              Must be inside the server&rsquo;s exports folder. Enter a name such as{" "}
              <code>monthly</code> for a sub-folder, or leave blank to use the folder itself.
            </p>
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Keep last (0 = unlimited)</label>
            <input
              type="number"
              min="0"
              value={Number(config.retentionCount ?? 0)}
              onChange={(e) => onChange("retentionCount", Number(e.target.value))}
              className="w-24 px-3 py-1.5 border border-gray-300 rounded-lg text-sm"
            />
          </div>
        </div>
      );
    case "email":
      return (
        <div>
          <label className="block text-sm text-gray-600 mb-1">Recipient Email</label>
          <input
            type="email"
            value={String(config.to ?? "")}
            onChange={(e) => onChange("to", e.target.value)}
            className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm"
            placeholder="recipient@example.com"
          />
          <p className="text-xs text-gray-400 mt-1">SMTP credentials are configured in the Provider Credentials section below.</p>
        </div>
      );
    case "google-drive":
      return (
        <div>
          <label className="block text-sm text-gray-600 mb-1">Folder ID (overrides default)</label>
          <input
            type="text"
            value={String(config.folderId ?? "")}
            onChange={(e) => onChange("folderId", e.target.value)}
            className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm font-mono"
            placeholder="Leave blank to use default from credentials"
          />
          <p className="text-xs text-gray-400 mt-1">OAuth credentials are configured in the Provider Credentials section below.</p>
        </div>
      );
    case "box":
      return (
        <div>
          <label className="block text-sm text-gray-600 mb-1">Folder ID (overrides default)</label>
          <input
            type="text"
            value={String(config.folderId ?? "")}
            onChange={(e) => onChange("folderId", e.target.value)}
            className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm font-mono"
            placeholder="0 (root)"
          />
          <p className="text-xs text-gray-400 mt-1">App credentials are configured in the Provider Credentials section below.</p>
        </div>
      );
    case "onedrive":
      return (
        <div>
          <label className="block text-sm text-gray-600 mb-1">Folder Path (optional)</label>
          <input
            type="text"
            value={String(config.folderPath ?? "")}
            onChange={(e) => onChange("folderPath", e.target.value)}
            className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm font-mono"
            placeholder="Reports/Scheduled"
          />
          <p className="text-xs text-gray-400 mt-1">Azure app credentials are configured in the Provider Credentials section below.</p>
        </div>
      );
    default:
      return null;
  }
}

// ─── Schedule form state ──────────────────────────────────────────────────────

const EMPTY_FORM = {
  name: "",
  companyId: "" as number | "",
  reportType: "trained-not-certified",
  format: "csv",
  destination: "local",
  config: {} as Record<string, string | number | boolean>,
  enabled: true,
  frequency: "daily",
  time: "07:00",
  dayOfWeek: 1,
  dayOfMonth: 1,
};

// ─── Main page ────────────────────────────────────────────────────────────────

export default function ScheduledExportsPage() {
  const [schedules, setSchedules] = useState<ScheduledExport[]>([]);
  const [companies, setCompanies] = useState<CompanyOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [credsOpen, setCredsOpen] = useState(false);

  // Schedule modal
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  // Delete modal
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Run-now state per row
  const [runningId, setRunningId] = useState<number | null>(null);
  const [runResult, setRunResult] = useState<{ id: number; status: string; error?: string } | null>(null);

  // Credential forms
  const [credForms, setCredForms] = useState<Record<string, Record<string, string | boolean>>>({});
  const [savingCred, setSavingCred] = useState<string | null>(null);
  const [testingCred, setTestingCred] = useState<string | null>(null);
  const [credResult, setCredResult] = useState<{ provider: string; type: "success" | "error"; message: string } | null>(null);
  const [healthByProvider, setHealthByProvider] = useState<Record<string, HealthEntry>>({});
  const [wizardProvider, setWizardProvider] = useState<WizardProvider | null>(null);
  // Cloud providers this server offers. Starts empty and stays empty if the
  // request fails, so a cloud option is never shown on a guess.
  const [cloudEnabled, setCloudEnabled] = useState<string[]>([]);
  const [cloudSource, setCloudSource] = useState<"env" | "inUse">("env");

  // The fetch half, written as a promise chain rather than async/await: an async
  // function called from an effect is treated as writing state synchronously,
  // whereas a chain provably defers every write to a later microtask. It still
  // returns a promise, so the mutation handlers can await it.
  const refreshData = useCallback(
    () =>
      Promise.all([
        fetch("/api/admin/scheduled-exports"),
        fetch("/api/admin/scheduled-exports/credentials"),
        fetch("/api/admin/scheduled-exports/credentials/health"),
        fetch("/api/companies"),
        fetch("/api/admin/scheduled-exports/destinations"),
      ])
        .then(([schedsRes, credsRes, healthRes, compsRes, destRes]) =>
          Promise.all([
            schedsRes.json(),
            credsRes.json() as Promise<Credential[]>,
            healthRes.ok ? (healthRes.json() as Promise<HealthEntry[]>) : null,
            compsRes.ok ? (compsRes.json() as Promise<{ companies: CompanyOption[] }>) : null,
            destRes.ok ? (destRes.json() as Promise<{ cloud: string[]; source: "env" | "inUse" }>) : null,
          ])
        )
        .then(([scheds, credsData, healthData, compsData, destData]) => {
          setSchedules(scheds);
          setCloudEnabled(destData?.cloud ?? []);
          setCloudSource(destData?.source ?? "env");
          if (compsData) setCompanies(compsData.companies);
          setCredentials(credsData);
          // Repopulate form fields with saved non-sensitive values
          setCredForms((prev) => {
            const updated = { ...prev };
            for (const cred of credsData) {
              if (cred.config) {
                updated[cred.provider] = { ...(prev[cred.provider] ?? {}), ...cred.config } as Record<string, string | boolean>;
              }
            }
            return updated;
          });
          if (healthData) {
            setHealthByProvider(Object.fromEntries(healthData.map((h) => [h.provider, h])));
          }
        })
        .catch(() => {
          // ignore
        })
        .finally(() => setLoading(false)),
    []
  );

  // What the mutation handlers call: re-enter the loading state, then refresh.
  // `loading` already starts true, so the mount effect below needs only the
  // fetch half.
  const loadData = useCallback(() => {
    setLoading(true);
    return refreshData();
  }, [refreshData]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const isDestinationEnabled = (value: string) =>
    ALWAYS_AVAILABLE_DESTINATIONS.has(value) || cloudEnabled.includes(value);

  // The destination menu. A schedule being edited whose cloud destination has
  // since been disabled keeps that option, marked, so the select still has an
  // option for its value; choosing another destination drops it.
  const destinationOptions = DESTINATIONS.filter(
    (d) => isDestinationEnabled(d.value) || (editingId !== null && d.value === form.destination),
  ).map((d) => (isDestinationEnabled(d.value) ? d : { ...d, label: `${d.label} (not enabled)` }));

  const visibleCloudProviders = CLOUD_PROVIDERS.filter((cp) => cloudEnabled.includes(cp.provider));

  // ─── Schedule CRUD ──────────────────────────────────────────────────────────

  function openAdd() {
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
    setFormError("");
    setShowModal(true);
  }

  function openEdit(s: ScheduledExport) {
    setEditingId(s.id);
    setForm({
      name: s.name,
      companyId: s.companyId,
      reportType: s.reportType,
      format: s.format,
      destination: s.destination,
      config: { ...s.config },
      enabled: s.enabled,
      frequency: s.frequency,
      time: utcToLocal(s.time),
      dayOfWeek: s.dayOfWeek ?? 1,
      dayOfMonth: s.dayOfMonth ?? 1,
    });
    setFormError("");
    setShowModal(true);
  }

  async function handleSave() {
    if (!form.name.trim()) { setFormError("Name is required."); return; }
    if (!form.companyId) { setFormError("Please pick a company."); return; }
    setSaving(true);
    setFormError("");
    try {
      const payload = {
        ...form,
        time: localToUtc(form.time),
        dayOfWeek: form.frequency === "weekly" ? form.dayOfWeek : null,
        dayOfMonth: form.frequency === "monthly" ? form.dayOfMonth : null,
      };
      const res = editingId
        ? await fetch(`/api/admin/scheduled-exports/${editingId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          })
        : await fetch("/api/admin/scheduled-exports", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
      if (!res.ok) {
        const d = await res.json();
        setFormError(d.error ?? "Failed to save.");
        return;
      }
      setShowModal(false);
      await loadData();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (deleteId === null) return;
    setDeleting(true);
    try {
      await fetch(`/api/admin/scheduled-exports/${deleteId}`, { method: "DELETE" });
      setDeleteId(null);
      await loadData();
    } finally {
      setDeleting(false);
    }
  }

  async function handleRunNow(id: number) {
    setRunningId(id);
    setRunResult(null);
    try {
      const res = await fetch(`/api/admin/scheduled-exports/${id}/run`, { method: "POST" });
      const data = await res.json();
      setRunResult({ id, ...data });
    } catch {
      setRunResult({ id, status: "error", error: "Request failed" });
    } finally {
      setRunningId(null);
      await loadData();
    }
  }

  async function handleToggleEnabled(s: ScheduledExport) {
    await fetch(`/api/admin/scheduled-exports/${s.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enabled: !s.enabled }),
    });
    await loadData();
  }

  // ─── Credentials ────────────────────────────────────────────────────────────

  async function handleSaveCred(provider: string) {
    setSavingCred(provider);
    setCredResult(null);
    try {
      const res = await fetch("/api/admin/scheduled-exports/credentials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider, config: credForms[provider] ?? {} }),
      });
      if (res.ok) {
        setCredResult({ provider, type: "success", message: "Credentials saved." });
        await loadData();
      } else {
        // The save route validates each field and names the one at fault; show
        // that rather than a blanket failure, or a rejected value looks like an
        // outage. These strings are ours, not a transport error.
        const data = await res.json().catch(() => null);
        const message =
          data && typeof data.error === "string" ? data.error : "Failed to save credentials.";
        setCredResult({ provider, type: "error", message });
      }
    } catch {
      setCredResult({ provider, type: "error", message: "Failed to save credentials." });
    } finally {
      setSavingCred(null);
    }
  }

  async function handleDeleteCred(provider: string) {
    await fetch(`/api/admin/scheduled-exports/credentials?provider=${provider}`, { method: "DELETE" });
    setCredResult(null);
    await loadData();
  }

  async function handleTestCred(provider: string) {
    setTestingCred(provider);
    setCredResult(null);
    try {
      const res = await fetch("/api/admin/scheduled-exports/credentials/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider }),
      });
      const data = await res.json();
      if (data.success) {
        const who = data.info?.email || data.info?.user;
        setCredResult({
          provider,
          type: "success",
          message: who ? `Connected as ${who}.` : "Connection successful!",
        });
      } else {
        setCredResult({ provider, type: "error", message: data.error || "Connection failed." });
      }
      // The test endpoint also updates the health columns — refresh them.
      await loadData();
    } catch {
      setCredResult({ provider, type: "error", message: "Connection test failed." });
    } finally {
      setTestingCred(null);
    }
  }

  // ─── Helpers ────────────────────────────────────────────────────────────────

  function labelFor(arr: { value: string; label: string }[], val: string) {
    return arr.find((x) => x.value === val)?.label ?? val;
  }

  function frequencyLabel(s: ScheduledExport) {
    const localTime = utcToLocal(s.time);
    if (s.frequency === "weekly" && s.dayOfWeek !== null)
      return `Weekly (${DAYS_OF_WEEK[s.dayOfWeek]}) at ${localTime}`;
    if (s.frequency === "monthly" && s.dayOfMonth !== null)
      return `Monthly (day ${s.dayOfMonth}) at ${localTime}`;
    return `Daily at ${localTime}`;
  }

  function isCredConfigured(provider: string) {
    return credentials.some((c) => c.provider === provider);
  }

  // ─── Render ──────────────────────────────────────────────────────────────────

  return (
    <div>
      <PageHeader title="Scheduled Report Exports" showBack helpSlug="scheduled-exports" />

      <CredentialHealthBanner />

      {/* Run result banner */}
      {runResult && (
        <div
          className={`mb-4 flex items-center gap-2 p-3 rounded-lg border text-sm ${
            runResult.status === "success"
              ? "bg-green-50 border-green-200 text-green-800"
              : "bg-red-50 border-red-200 text-red-800"
          }`}
        >
          {runResult.status === "success" ? <CheckCircle size={16} /> : <AlertTriangle size={16} />}
          {runResult.status === "success"
            ? "Export ran successfully."
            : `Export failed: ${runResult.error}`}
          <button className="ml-auto text-xs underline" onClick={() => setRunResult(null)}>Dismiss</button>
        </div>
      )}

      {/* Schedules table */}
      <section className="bg-white rounded-lg border border-gray-200 mb-6">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Export Schedules</h2>
          <button
            onClick={openAdd}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <Plus size={15} />
            Add Schedule
          </button>
        </div>

        {loading ? (
          <p className="px-6 py-8 text-sm text-gray-400">Loading...</p>
        ) : schedules.length === 0 ? (
          <p className="px-6 py-8 text-sm text-gray-400">
            No scheduled exports yet. Click <strong>Add Schedule</strong> to get started.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-left bg-gray-50">
                  <th className="px-4 py-3 font-medium text-gray-600">Name</th>
                  <th className="px-4 py-3 font-medium text-gray-600">Company</th>
                  <th className="px-4 py-3 font-medium text-gray-600">Report</th>
                  <th className="px-4 py-3 font-medium text-gray-600">Format</th>
                  <th className="px-4 py-3 font-medium text-gray-600">Destination</th>
                  <th className="px-4 py-3 font-medium text-gray-600">Schedule</th>
                  <th className="px-4 py-3 font-medium text-gray-600">Last Run</th>
                  <th className="px-4 py-3 font-medium text-gray-600">Status</th>
                  <th className="px-4 py-3 font-medium text-gray-600 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {schedules.map((s) => (
                  <tr key={s.id} className={`border-b border-gray-50 hover:bg-gray-50 ${!s.enabled ? "opacity-50" : ""}`}>
                    <td className="px-4 py-3 font-medium">{s.name}</td>
                    <td className="px-4 py-3 text-gray-600">{s.companyName ?? `#${s.companyId}`}</td>
                    <td className="px-4 py-3 text-gray-600">{labelFor(REPORT_TYPES, s.reportType)}</td>
                    <td className="px-4 py-3 uppercase text-xs font-mono text-gray-500">{s.format}</td>
                    <td className="px-4 py-3 text-gray-600">
                      {labelFor(DESTINATIONS, s.destination)}
                      {!isDestinationEnabled(s.destination) && (
                        <span className="block text-xs text-amber-700">Not enabled on this server</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{frequencyLabel(s)}</td>
                    <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
                      {s.lastRunAt
                        ? new Date(s.lastRunAt).toLocaleDateString("en-GB", {
                            day: "numeric", month: "short", year: "numeric",
                            hour: "2-digit", minute: "2-digit",
                          })
                        : "—"}
                    </td>
                    <td className="px-4 py-3">
                      {s.lastStatus === "success" && (
                        <span className="flex items-center gap-1 text-green-600 text-xs">
                          <CheckCircle size={12} /> OK
                        </span>
                      )}
                      {s.lastStatus === "error" && (
                        <span className="flex items-center gap-1 text-red-600 text-xs" title={s.lastError ?? ""}>
                          <AlertTriangle size={12} /> Error
                        </span>
                      )}
                      {!s.lastStatus && <span className="text-gray-400 text-xs">—</span>}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleRunNow(s.id)}
                          disabled={runningId === s.id}
                          title="Run now"
                          className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded disabled:opacity-40"
                        >
                          <Play size={14} />
                        </button>
                        <button
                          onClick={() => handleToggleEnabled(s)}
                          title={s.enabled ? "Disable" : "Enable"}
                          className="p-1.5 text-gray-500 hover:text-amber-600 hover:bg-amber-50 rounded"
                        >
                          <Clock size={14} />
                        </button>
                        <button
                          onClick={() => openEdit(s)}
                          title="Edit"
                          className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          onClick={() => setDeleteId(s.id)}
                          title="Delete"
                          className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Provider Credentials */}
      <section className="bg-white rounded-lg border border-gray-200">
        <button
          onClick={() => setCredsOpen((v) => !v)}
          className="flex items-center justify-between w-full px-6 py-4 text-left"
        >
          <h2 className="font-semibold text-gray-900">Provider Credentials</h2>
          {credsOpen ? <ChevronUp size={18} className="text-gray-400" /> : <ChevronDown size={18} className="text-gray-400" />}
        </button>

        {credsOpen && (
          <div className="border-t border-gray-100 px-6 py-4 space-y-6">
            <p className="text-sm text-gray-500">
              Configure credentials for each delivery provider. Credentials are stored in the database and shared across all schedules using that provider.
              {visibleCloudProviders.length > 0 && " Cloud providers use guided OAuth — Training Tracker never sees your password."}
            </p>
            {visibleCloudProviders.length > 0 && (
              <p className="text-sm font-bold text-red-600">
                Cloud providers require a business account and will not work with consumer accounts. You will also be required to expose the instance to the internet so that the OAuth process can complete.
              </p>
            )}
            {visibleCloudProviders.length > 0 && cloudSource === "inUse" && (
              <p className="text-sm text-gray-600 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
                {visibleCloudProviders
                  .map((cp) => cp.label)
                  .join(", ")
                  .replace(/, ([^,]*)$/, " and $1")}{" "}
                {visibleCloudProviders.length === 1 ? "is" : "are"} shown because{" "}
                {visibleCloudProviders.length === 1 ? "it was" : "they were"} already set up on this server. Other cloud
                providers are switched off. A server administrator can choose explicitly with the{" "}
                <code>CLOUD_EXPORT_PROVIDERS</code> setting.
              </p>
            )}

            {/* Cloud providers: OAuth wizard */}
            {visibleCloudProviders.map((cp) => {
              const health = healthByProvider[cp.provider];
              const configured = !!health?.configured;
              const result = credResult?.provider === cp.provider ? credResult : null;
              const status = health?.status ?? "unknown";
              const badgeColour =
                status === "ok"
                  ? "bg-green-50 text-green-700 border-green-200"
                  : status === "expiring"
                  ? "bg-amber-50 text-amber-800 border-amber-200"
                  : status === "expired" || status === "failed"
                  ? "bg-red-50 text-red-800 border-red-200"
                  : "bg-gray-100 text-gray-600 border-gray-200";
              const badgeLabel =
                !configured
                  ? "Not configured"
                  : status === "ok"
                  ? "Healthy"
                  : status === "expiring"
                  ? `Expires in ${health?.daysUntilExpiry ?? 0}d`
                  : status === "expired"
                  ? "Expired"
                  : status === "failed"
                  ? "Auth failed"
                  : "Not yet checked";

              return (
                <div
                  key={cp.provider}
                  id={`credentials-${cp.provider}`}
                  className="border border-gray-200 rounded-lg p-4"
                >
                  <div className="flex items-start justify-between mb-2 gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium text-gray-800">{cp.label}</h3>
                        <span className={`text-xs px-2 py-0.5 rounded-full border ${badgeColour}`}>{badgeLabel}</span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">{cp.description}</p>
                      {configured && health?.lastSuccessAt && (
                        <p className="text-xs text-gray-400 mt-1">
                          Last successful authentication: {new Date(health.lastSuccessAt).toLocaleString()}
                        </p>
                      )}
                      {(status === "expired" || status === "failed") && health?.message && (
                        <p className="text-xs text-red-700 mt-1 flex items-start gap-1">
                          <AlertCircle size={12} className="mt-0.5 shrink-0" />
                          <span>{health.message}</span>
                        </p>
                      )}
                    </div>
                    {configured && (
                      <button
                        onClick={() => handleDeleteCred(cp.provider)}
                        className="text-xs text-red-500 hover:text-red-700"
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 mt-3">
                    <button
                      onClick={() => setWizardProvider(cp.provider)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                      <Link2 size={14} />
                      {configured ? "Reconnect" : `Connect with ${cp.label}`}
                    </button>
                    {configured && (
                      <button
                        onClick={() => handleTestCred(cp.provider)}
                        disabled={testingCred === cp.provider}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 disabled:opacity-50 border border-gray-300"
                      >
                        <RefreshCw size={14} />
                        {testingCred === cp.provider ? "Testing…" : "Test Connection"}
                      </button>
                    )}
                    {result && (
                      <span className={`flex items-center gap-1 text-xs ${result.type === "success" ? "text-green-600" : "text-red-600"}`}>
                        {result.type === "success" ? <CheckCircle size={12} /> : <AlertTriangle size={12} />}
                        {result.message}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}

            {CREDENTIAL_PROVIDERS.map((provDef) => {
              const configured = isCredConfigured(provDef.provider);
              const credEntry = credentials.find((c) => c.provider === provDef.provider);
              const form = credForms[provDef.provider] ?? {};
              const result = credResult?.provider === provDef.provider ? credResult : null;

              return (
                <div key={provDef.provider} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium text-gray-800">{provDef.label}</h3>
                      {configured ? (
                        <span className="flex items-center gap-1 text-xs text-green-600">
                          <CheckCircle size={12} /> Configured
                        </span>
                      ) : (
                        <span className="text-xs text-gray-400">Not configured</span>
                      )}
                    </div>
                    {configured && (
                      <button
                        onClick={() => handleDeleteCred(provDef.provider)}
                        className="text-xs text-red-500 hover:text-red-700"
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {provDef.fields.map((field) => (
                      <div key={field.key}>
                        <label className="block text-xs text-gray-500 mb-1">{field.label}</label>
                        {field.type === "checkbox" ? (
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(form[field.key] ?? false)}
                              onChange={(e) =>
                                setCredForms((prev) => ({
                                  ...prev,
                                  [provDef.provider]: { ...prev[provDef.provider], [field.key]: e.target.checked },
                                }))
                              }
                              className="w-4 h-4"
                            />
                            <span className="text-sm text-gray-600">
                              {field.checkboxLabel ?? "Enabled"}
                            </span>
                          </label>
                        ) : (
                          <input
                            type={field.type}
                            value={String(form[field.key] ?? "")}
                            onChange={(e) =>
                              setCredForms((prev) => ({
                                ...prev,
                                [provDef.provider]: { ...prev[provDef.provider], [field.key]: e.target.value },
                              }))
                            }
                            placeholder={
                              field.type === "password" && credEntry?.hasSecrets?.includes(field.key)
                                ? "(already configured — leave blank to keep)"
                                : field.placeholder
                            }
                            className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded-lg"
                          />
                        )}
                        {field.help && (
                          <p className="mt-1 text-xs text-gray-500">{field.help}</p>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center gap-3 mt-3">
                    <button
                      onClick={() => handleSaveCred(provDef.provider)}
                      disabled={savingCred === provDef.provider}
                      className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                    >
                      {savingCred === provDef.provider ? "Saving..." : "Save Credentials"}
                    </button>
                    {provDef.provider === "email" && configured && (
                      <button
                        onClick={() => handleTestCred(provDef.provider)}
                        disabled={testingCred === provDef.provider}
                        className="px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 disabled:opacity-50 border border-gray-300"
                      >
                        {testingCred === provDef.provider ? "Testing..." : "Test Connection"}
                      </button>
                    )}
                    {result && (
                      <span className={`flex items-center gap-1 text-xs ${result.type === "success" ? "text-green-600" : "text-red-600"}`}>
                        {result.type === "success" ? <CheckCircle size={12} /> : <AlertTriangle size={12} />}
                        {result.message}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Add / Edit modal */}
      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title={editingId ? "Edit Schedule" : "Add Export Schedule"}
        size="lg"
        actions={
          <>
            <button
              onClick={() => setShowModal(false)}
              className="px-4 py-2 text-sm bg-gray-200 rounded-lg hover:bg-gray-300"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? "Saving..." : editingId ? "Save Changes" : "Create Schedule"}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          {formError && (
            <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              <AlertTriangle size={14} />
              {formError}
            </div>
          )}

          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Schedule Name</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              placeholder="e.g. Weekly Certification Report"
            />
          </div>

          {/* Company */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Company</label>
            <CompanyPicker
              options={companies}
              value={form.companyId === "" ? null : form.companyId}
              onChange={(next) =>
                setForm((f) => ({ ...f, companyId: typeof next === "number" ? next : "" }))
              }
              clearable
              placeholder="-- Select a company --"
              aria-label="Company"
            />
            <p className="text-xs text-gray-400 mt-1">
              The export will only include data for the selected company.
            </p>
          </div>

          {/* Report type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Report</label>
            <select
              value={form.reportType}
              onChange={(e) => setForm((f) => ({ ...f, reportType: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            >
              {REPORT_TYPES.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </div>

          {/* Format */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Format</label>
            <div className="flex gap-2">
              {FORMATS.map((f) => (
                <button
                  key={f.value}
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, format: f.value }))}
                  className={`flex-1 py-2 text-sm rounded-lg border transition-colors ${
                    form.format === f.value
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-white text-gray-700 border-gray-300 hover:border-blue-300"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Destination */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Destination</label>
            <select
              value={form.destination}
              onChange={(e) => setForm((f) => ({ ...f, destination: e.target.value, config: {} }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            >
              {destinationOptions.map((d) => (
                <option key={d.value} value={d.value}>{d.label}</option>
              ))}
            </select>
          </div>

          {/* Destination-specific config */}
          <div className="pl-1">
            <DestinationConfigFields
              destination={form.destination}
              config={form.config}
              onChange={(key, val) => setForm((f) => ({ ...f, config: { ...f.config, [key]: val } }))}
            />
          </div>

          {/* Schedule */}
          <div className="border-t border-gray-100 pt-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Schedule</label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Frequency</label>
                <select
                  value={form.frequency}
                  onChange={(e) => setForm((f) => ({ ...f, frequency: e.target.value }))}
                  className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm"
                >
                  {FREQUENCIES.map((fr) => (
                    <option key={fr.value} value={fr.value}>{fr.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  Time <span className="text-gray-400">({browserTimezone()})</span>
                </label>
                <input
                  type="time"
                  value={form.time}
                  onChange={(e) => setForm((f) => ({ ...f, time: e.target.value }))}
                  className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm"
                />
              </div>
              {form.frequency === "weekly" && (
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Day of Week</label>
                  <select
                    value={form.dayOfWeek}
                    onChange={(e) => setForm((f) => ({ ...f, dayOfWeek: Number(e.target.value) }))}
                    className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm"
                  >
                    {DAYS_OF_WEEK.map((d, i) => (
                      <option key={d} value={i}>{d}</option>
                    ))}
                  </select>
                </div>
              )}
              {form.frequency === "monthly" && (
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Day of Month</label>
                  <select
                    value={form.dayOfMonth}
                    onChange={(e) => setForm((f) => ({ ...f, dayOfMonth: Number(e.target.value) }))}
                    className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm"
                  >
                    {DAYS_OF_MONTH.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>

          {/* Enabled */}
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.enabled}
              onChange={(e) => setForm((f) => ({ ...f, enabled: e.target.checked }))}
              className="w-4 h-4 text-blue-600 rounded border-gray-300"
            />
            <span className="text-sm text-gray-700">Enabled</span>
          </label>
        </div>
      </Modal>

      {/* Delete confirmation modal */}
      <Modal
        open={deleteId !== null}
        onClose={() => setDeleteId(null)}
        title="Delete Schedule"
        actions={
          <>
            <button
              onClick={() => setDeleteId(null)}
              className="px-4 py-2 text-sm bg-gray-200 rounded-lg hover:bg-gray-300"
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
            >
              {deleting ? "Deleting..." : "Delete"}
            </button>
          </>
        }
      >
        <p className="text-gray-600 text-sm">
          Are you sure you want to delete this export schedule? This action cannot be undone.
        </p>
      </Modal>

      {wizardProvider && (
        <ProviderCredentialWizard
          open={wizardProvider !== null}
          provider={wizardProvider}
          onClose={() => setWizardProvider(null)}
          onSuccess={() => loadData()}
        />
      )}
    </div>
  );
}
