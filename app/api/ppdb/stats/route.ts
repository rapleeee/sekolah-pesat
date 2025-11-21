import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

export async function GET() {
  const total = await prisma.registrationDraft.count();
  const SMP = await prisma.registrationDraft.count({ where: { targetSchool: "SMP" } });
  const SMA = await prisma.registrationDraft.count({ where: { targetSchool: "SMA" } });
  const SMK = await prisma.registrationDraft.count({ where: { targetSchool: "SMK" } });

  return NextResponse.json({ total, SMP, SMA, SMK });
}

