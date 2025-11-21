import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const draft = await prisma.registrationDraft.findUnique({
    where: { id },
    select: {
      id: true,
      fullName: true,
      whatsappNumber: true,
      targetSchool: true,
      registrationType: true,
      originSchoolName: true,
      status: true,
      createdAt: true,
      parentInfo: {
        select: {
          fatherName: true,
          motherName: true,
          primaryAddress: true,
          city: true,
        },
      },
    },
  });

  if (!draft) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(draft);
}
