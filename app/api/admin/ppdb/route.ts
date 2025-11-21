import { NextResponse } from "next/server";

import { parseSessionToken } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  if (!isAuthorized(request)) return unauthorized();

  const drafts = await prisma.registrationDraft.findMany({
    include: {
      parentInfo: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const counts = {
    total: drafts.length,
    SMP: drafts.filter((d) => d.targetSchool === "SMP").length,
    SMA: drafts.filter((d) => d.targetSchool === "SMA").length,
    SMK: drafts.filter((d) => d.targetSchool === "SMK").length,
    calonSiswa: drafts.filter((d) => d.status === "SUBMITTED").length,
    siswaBaru: drafts.filter(
      (d) => d.status === "SUBMITTED" && d.registrationType === "SISWA_BARU"
    ).length,
  };

  return NextResponse.json({ drafts, counts });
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
