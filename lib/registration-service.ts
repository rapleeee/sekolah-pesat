import { jabodetabekSchools } from "@/data/jabodetabek-schools";
import { prisma } from "@/lib/prisma";
import {
  ParentInfoActionState,
  ParentInfoInput,
  RegistrationDraftActionState,
  RegistrationDraftInput,
  parentInfoSchema,
  registrationDraftSchema,
} from "@/lib/validations/registration";

export async function createRegistrationDraft(
  payload: RegistrationDraftInput
): Promise<RegistrationDraftActionState> {
  const parsed = registrationDraftSchema.safeParse(payload);

  if (!parsed.success) {
    const errors = parsed.error.flatten().fieldErrors;
    return {
      status: "error",
      message: "Periksa kembali data yang diisi.",
      errors: {
        fullName: errors.fullName?.[0],
        whatsappNumber: errors.whatsappNumber?.[0],
        gender: errors.gender?.[0],
        originSchoolId: errors.originSchoolId?.[0],
        targetSchool: errors.targetSchool?.[0],
        registrationType: errors.registrationType?.[0],
      },
    };
  }

  const matchedSchool = jabodetabekSchools.find(
    (school) => school.id === parsed.data.originSchoolId
  );

  if (!matchedSchool) {
    return {
      status: "error",
      message: "Asal sekolah tidak ditemukan di basis data lokal.",
      errors: { originSchoolId: "Sekolah tidak valid" },
    };
  }

  const academicYearCode = process.env.PPDB_YEAR_CODE ?? "026";
  const levelCode = parsed.data.targetSchool;

  const existingCount = await prisma.registrationDraft.count({
    where: {
      targetSchool: parsed.data.targetSchool,
      id: {
        startsWith: `${levelCode}-${academicYearCode}-`,
      },
    },
  });

  const sequence = String(existingCount + 1).padStart(3, "0");
  const customId = `${levelCode}-${academicYearCode}-${sequence}`;

  const draft = await prisma.registrationDraft.create({
    data: {
      id: customId,
      ...parsed.data,
      originSchoolName: matchedSchool.name,
    },
    select: {
      id: true,
    },
  });

  return {
    status: "success",
    message: "Data awal berhasil disimpan. Silakan lanjutkan ke langkah berikutnya.",
    draftId: draft.id,
  };
}

export async function saveParentInfo(
  payload: ParentInfoInput
): Promise<ParentInfoActionState> {
  const parsed = parentInfoSchema.safeParse(payload);

  if (!parsed.success) {
    const errors = parsed.error.flatten().fieldErrors;
    return {
      status: "error",
      message: "Periksa kembali data orang tua/wali",
      errors: errors as ParentInfoActionState["errors"],
    };
  }

  await prisma.parentInfo.upsert({
    where: { registrationId: parsed.data.registrationId },
    update: parsed.data,
    create: parsed.data,
  });

  return {
    status: "success",
    message: "Data orang tua/wali tersimpan. Silakan lanjut ke dokumen.",
  };
}
