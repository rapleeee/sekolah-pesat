import { NextResponse } from "next/server";

import { saveParentInfo } from "@/lib/registration-service";
import { parentInfoInitialState, type ParentInfoInput } from "@/lib/validations/registration";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<ParentInfoInput>;
    const result = await saveParentInfo(body as ParentInfoInput);

    if (result.status === "error") {
      return NextResponse.json(result, { status: 400 });
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Failed to save parent info", error);
    return NextResponse.json(
      { ...parentInfoInitialState, status: "error", message: "Terjadi kesalahan server." },
      { status: 500 }
    );
  }
}
