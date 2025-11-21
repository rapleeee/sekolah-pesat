import { NextResponse } from "next/server";

import { createRegistrationDraft } from "@/lib/registration-service";
import {
  RegistrationDraftInput,
  registrationInitialState,
} from "@/lib/validations/registration";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<RegistrationDraftInput>;

    const payload: RegistrationDraftInput = {
      fullName: body.fullName ?? "",
      whatsappNumber: body.whatsappNumber ?? "",
      gender: body.gender ?? ("" as RegistrationDraftInput["gender"]),
      originSchoolId: body.originSchoolId ?? "",
      targetSchool: body.targetSchool ?? ("" as RegistrationDraftInput["targetSchool"]),
      registrationType:
        body.registrationType ?? ("" as RegistrationDraftInput["registrationType"]),
    };

    const result = await createRegistrationDraft(payload);

    if (result.status === "error") {
      return NextResponse.json(result, { status: 400 });
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Failed to create registration draft", error);
    return NextResponse.json(
      {
        ...registrationInitialState,
        status: "error",
        message: "Terjadi kesalahan pada server. Silakan coba lagi.",
      },
      { status: 500 }
    );
  }
}
