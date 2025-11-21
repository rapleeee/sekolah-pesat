import { NextRequest, NextResponse } from "next/server";

import { parseSessionToken } from "@/lib/admin-auth";
import { readCmsContent, writeCmsContent, type CmsEventItem } from "@/lib/cms-store";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!isAuthorized(request)) return unauthorized();
  const { id } = await params;
  const body = (await request.json()) as Partial<CmsEventItem>;
  const content = await readCmsContent();
  const idx = content.events.findIndex((item) => item.id === id);
  if (idx === -1) return NextResponse.json({ error: "Event tidak ditemukan." }, { status: 404 });

  const updated = { ...content.events[idx], ...body, id };
  const nextEvents = [...content.events];
  nextEvents[idx] = updated;
  await writeCmsContent({ ...content, events: nextEvents });
  return NextResponse.json({ event: updated });
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!isAuthorized(request)) return unauthorized();
  const { id } = await params;
  const content = await readCmsContent();
  const nextEvents = content.events.filter((item) => item.id !== id);
  await writeCmsContent({ ...content, events: nextEvents });
  return NextResponse.json({ ok: true });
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
