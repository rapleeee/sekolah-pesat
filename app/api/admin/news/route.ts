import { randomUUID } from "crypto";
import { NextResponse } from "next/server";

import { parseSessionToken } from "@/lib/admin-auth";
import { readCmsContent, writeCmsContent, type CmsNewsItem } from "@/lib/cms-store";

export async function GET(request: Request) {
  if (!isAuthorized(request)) return unauthorized();
  const content = await readCmsContent();
  return NextResponse.json({ news: content.news });
}

export async function POST(request: Request) {
  if (!isAuthorized(request)) return unauthorized();
  const body = (await request.json()) as Partial<CmsNewsItem>;
  if (!body.title || !body.category || !body.dateLabel || !body.excerpt) {
    return NextResponse.json({ error: "Data news tidak lengkap." }, { status: 400 });
  }

  const content = await readCmsContent();
  const newItem: CmsNewsItem = {
    id: randomUUID(),
    title: body.title,
    category: body.category,
    dateLabel: body.dateLabel,
    excerpt: body.excerpt,
    image: body.image,
    cta: body.cta,
  };
  const next = { ...content, news: [newItem, ...content.news] };
  await writeCmsContent(next);
  return NextResponse.json({ news: next.news }, { status: 201 });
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
