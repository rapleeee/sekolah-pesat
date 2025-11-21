import { RegistrationType, TargetSchool, Gender } from "@prisma/client";
import { z } from "zod";

export const registrationDraftSchema = z.object({
  fullName: z.string().min(3, "Nama minimal 3 karakter"),
  whatsappNumber: z
    .string()
    .regex(/^\+?\d{9,15}$/g, "Nomor WA harus 9-15 digit"),
  gender: z.nativeEnum(Gender, {
    error: () => ({ message: "Pilih jenis kelamin" }),
  }),
  originSchoolId: z.string().min(1, "Pilih asal sekolah"),
  targetSchool: z.nativeEnum(TargetSchool, {
    error: () => ({ message: "Pilih jenjang tujuan" }),
  }),
  registrationType: z.nativeEnum(RegistrationType, {
    error: () => ({ message: "Pilih jenis pendaftaran" }),
  }),
});

export type RegistrationDraftInput = z.infer<typeof registrationDraftSchema>;

export type RegistrationDraftActionState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: Partial<Record<keyof RegistrationDraftInput, string>>;
  draftId?: string;
};

export const registrationInitialState: RegistrationDraftActionState = {
  status: "idle",
};

export const parentInfoSchema = z.object({
  registrationId: z.string().min(1, "ID draft diperlukan"),
  fatherName: z.string().min(3, "Nama ayah minimal 3 karakter"),
  fatherPhone: z
    .string()
    .regex(/^\+?\d{9,15}$/g, "Nomor WA ayah harus 9-15 digit"),
  fatherOccupation: z.string().min(2).nullable().optional(),
  motherName: z.string().min(3, "Nama ibu minimal 3 karakter"),
  motherPhone: z
    .string()
    .regex(/^\+?\d{9,15}$/g, "Nomor WA ibu harus 9-15 digit"),
  motherOccupation: z.string().min(2).nullable().optional(),
  guardianName: z.string().nullable().optional(),
  guardianPhone: z
    .string()
    .optional()
    .refine((value) => !value || /^\+?\d{9,15}$/g.test(value), {
      message: "Nomor WA wali tidak valid",
    }),
  primaryAddress: z.string().min(5, "Alamat wajib diisi"),
  city: z.string().min(3, "Kota wajib diisi"),
  emergencyName: z.string().min(3, "Kontak darurat wajib diisi"),
  emergencyPhone: z
    .string()
    .regex(/^\+?\d{9,15}$/g, "Nomor darurat tidak valid"),
  preferredContact: z.string().min(2),
  preferredTime: z.string().min(2),
  orientationConsent: z.boolean().optional(),
  notes: z.string().max(500).optional().nullable(),
});

export type ParentInfoInput = z.infer<typeof parentInfoSchema>;

export type ParentInfoActionState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: Partial<Record<keyof ParentInfoInput, string>>;
};

export const parentInfoInitialState: ParentInfoActionState = {
  status: "idle",
};
