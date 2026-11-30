import { NextRequest, NextResponse } from "next/server";
import { requireAuth, handleAuthError } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { canAccessCompany, getAuthorizedCompanyIds } from "@/lib/company-scope";
import { normaliseLocalExportConfig } from "@/lib/export-destinations";
import { destinationProblem } from "@/lib/cloud-exports";

export async function GET(request: NextRequest) {
  let auth;
  try {
    auth = await requireAuth(request, "Admin");
  } catch (error) {
    return handleAuthError(error);
  }

  const allowed = await getAuthorizedCompanyIds(auth.sub, auth.role);
  const exports = await prisma.scheduledExport.findMany({
    where: allowed === null ? {} : { companyId: { in: allowed } },
    orderBy: { createdAt: "desc" },
    include: { company: { select: { id: true, name: true } } },
  });

  return NextResponse.json(
    exports.map((e) => ({
      ...e,
      companyName: e.company?.name ?? null,
    }))
  );
}

export async function POST(request: NextRequest) {
  let auth;
  try {
    auth = await requireAuth(request, "Admin");
  } catch (error) {
    return handleAuthError(error);
  }

  try {
    const body = await request.json();
    const { name, companyId, reportType, format, destination, config, enabled, frequency, time, dayOfWeek, dayOfMonth } = body;

    if (!name || !reportType || !format || !destination || !frequency || !time) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    const cid = Number(companyId);
    if (!Number.isInteger(cid)) {
      return NextResponse.json({ error: "Company is required" }, { status: 400 });
    }
    if (!(await canAccessCompany(auth.sub, auth.role, cid))) {
      return NextResponse.json({ error: "You do not have access to that company" }, { status: 403 });
    }

    const destProblem = await destinationProblem(destination);
    if (destProblem) {
      return NextResponse.json({ error: destProblem }, { status: 400 });
    }

    // `config` is untyped JSON supplied by any company Admin, and for a local
    // destination it names a directory the server writes to and prunes. Confine
    // it before it is stored, and store the resolved form.
    let storedConfig: Record<string, unknown> = config ?? {};
    if (destination === "local") {
      const local = normaliseLocalExportConfig(storedConfig);
      if ("error" in local) {
        return NextResponse.json({ error: local.error }, { status: 400 });
      }
      storedConfig = { ...storedConfig, ...local };
    }

    const record = await prisma.scheduledExport.create({
      data: {
        name,
        companyId: cid,
        reportType,
        format,
        destination,
        config: storedConfig as object,
        enabled: enabled !== false,
        frequency,
        time,
        dayOfWeek: dayOfWeek !== undefined ? Number(dayOfWeek) : null,
        dayOfMonth: dayOfMonth !== undefined ? Number(dayOfMonth) : null,
      },
    });

    return NextResponse.json(record, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create schedule" }, { status: 500 });
  }
}
