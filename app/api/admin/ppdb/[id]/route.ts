import { NextRequest, NextResponse } from "next/server";

import { parseSessionToken } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!isAuthorized(request)) return unauthorized();
  const { id } = await params;

  await prisma.parentInfo.deleteMany({ where: { registrationId: id } });
  await prisma.registrationDraft.delete({ where: { id } });

  return NextResponse.json({ ok: true });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!isAuthorized(request)) return unauthorized();
  const { id } = await params;
  const body = (await request.json()) as { status?: "DRAFT" | "SUBMITTED" };

  if (!body.status || (body.status !== "DRAFT" && body.status !== "SUBMITTED")) {
    return NextResponse.json({ error: "Status tidak valid" }, { status: 400 });
  }

  const updated = await prisma.registrationDraft.update({
    where: { id },
    data: { status: body.status },
    select: {
      id: true,
      status: true,
      registrationType: true,
      targetSchool: true,
    },
  });

  return NextResponse.json(updated);
}

function isAuthorized(request: Request) {
  const token = request.headers
    .get("cookie")
    ?.split(";")
    .find((entry) => entry.trim().startsWith("admin_session="))
    ?.split("=")?.[1];
  const session = parseSessionToken(token);
  return Boolean(session);
}

function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}
