import { randomUUID } from "crypto";
import { NextResponse } from "next/server";

import { parseSessionToken } from "@/lib/admin-auth";
import { readCmsContent, writeCmsContent, type CmsEventItem } from "@/lib/cms-store";

export async function GET(request: Request) {
  if (!isAuthorized(request)) return unauthorized();
  const content = await readCmsContent();
  return NextResponse.json({ events: content.events });
}

export async function POST(request: Request) {
  if (!isAuthorized(request)) return unauthorized();
  const body = (await request.json()) as Partial<CmsEventItem>;
  if (!body.title || !body.date || !body.location) {
    return NextResponse.json({ error: "Data event tidak lengkap." }, { status: 400 });
  }

  const content = await readCmsContent();
  const newItem: CmsEventItem = {
    id: randomUUID(),
    title: body.title,
    date: body.date,
    location: body.location,
  };
  const next = { ...content, events: [newItem, ...content.events] };
  await writeCmsContent(next);
  return NextResponse.json({ events: next.events }, { status: 201 });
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
