import { NextRequest, NextResponse } from "next/server";
import { requireAuth, handleAuthError } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { canAccessCompany } from "@/lib/company-scope";
import { normaliseLocalExportConfig } from "@/lib/export-destinations";
import { destinationProblem } from "@/lib/cloud-exports";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  let auth;
  try {
    auth = await requireAuth(request, "Admin");
  } catch (error) {
    return handleAuthError(error);
  }

  const { id } = await params;
  const numId = Number(id);
  if (isNaN(numId)) return NextResponse.json({ error: "Invalid ID" }, { status: 400 });

  const existing = await prisma.scheduledExport.findUnique({ where: { id: numId } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!(await canAccessCompany(auth.sub, auth.role, existing.companyId))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const { name, companyId, reportType, format, destination, config, enabled, frequency, time, dayOfWeek, dayOfMonth } = body;

    let nextCompanyId: number | undefined;
    if (companyId !== undefined && companyId !== null && Number(companyId) !== existing.companyId) {
      const cid = Number(companyId);
      if (!Number.isInteger(cid)) return NextResponse.json({ error: "Invalid companyId" }, { status: 400 });
      if (!(await canAccessCompany(auth.sub, auth.role, cid))) {
        return NextResponse.json({ error: "You do not have access to that company" }, { status: 403 });
      }
      nextCompanyId = cid;
    }

    // Only a destination being set or changed is checked, so a schedule on a
    // cloud provider that has since been disabled can still be edited, paused
    // or moved to another destination. It will not run until then (run-export).
    if (destination !== undefined && destination !== existing.destination) {
      const destProblem = await destinationProblem(destination);
      if (destProblem) {
        return NextResponse.json({ error: destProblem }, { status: 400 });
      }
    }

    // Validate against the destination this row will *end up* with: a PUT that
    // only changes `config` still has to be checked against the stored one.
    const effectiveDestination = destination ?? existing.destination;
    let storedConfig: Record<string, unknown> | undefined =
      config !== undefined ? (config ?? {}) : undefined;
    if (effectiveDestination === "local" && storedConfig !== undefined) {
      const local = normaliseLocalExportConfig(storedConfig);
      if ("error" in local) {
        return NextResponse.json({ error: local.error }, { status: 400 });
      }
      storedConfig = { ...storedConfig, ...local };
    }

    const record = await prisma.scheduledExport.update({
      where: { id: numId },
      data: {
        ...(name !== undefined && { name }),
        ...(nextCompanyId !== undefined && { companyId: nextCompanyId }),
        ...(reportType !== undefined && { reportType }),
        ...(format !== undefined && { format }),
        ...(destination !== undefined && { destination }),
        ...(storedConfig !== undefined && { config: storedConfig as object }),
        ...(enabled !== undefined && { enabled }),
        ...(frequency !== undefined && { frequency }),
        ...(time !== undefined && { time }),
        ...(dayOfWeek !== undefined && { dayOfWeek: dayOfWeek === null ? null : Number(dayOfWeek) }),
        ...(dayOfMonth !== undefined && { dayOfMonth: dayOfMonth === null ? null : Number(dayOfMonth) }),
      },
    });

    return NextResponse.json(record);
  } catch {
    return NextResponse.json({ error: "Failed to update schedule" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  let auth;
  try {
    auth = await requireAuth(request, "Admin");
  } catch (error) {
    return handleAuthError(error);
  }

  const { id } = await params;
  const numId = Number(id);
  if (isNaN(numId)) return NextResponse.json({ error: "Invalid ID" }, { status: 400 });

  const existing = await prisma.scheduledExport.findUnique({ where: { id: numId } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!(await canAccessCompany(auth.sub, auth.role, existing.companyId))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    await prisma.scheduledExport.delete({ where: { id: numId } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete schedule" }, { status: 500 });
  }
}
