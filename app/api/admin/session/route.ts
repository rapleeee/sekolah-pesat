import { NextResponse } from "next/server";

import { parseSessionToken } from "@/lib/admin-auth";

export async function GET(request: Request) {
  const token = getSessionCookie(request);
  const session = parseSessionToken(token);
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  return NextResponse.json({ authenticated: true, email: session.email });
}

function getSessionCookie(request: Request) {
  const cookieHeader = request.headers.get("cookie") ?? "";
  const match = cookieHeader.split(";").find((entry) => entry.trim().startsWith("admin_session="));
  return match?.split("=")?.[1];
}
