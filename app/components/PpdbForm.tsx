"use client";

import { FormEvent, useEffect, useMemo, useState, useTransition } from "react";
import Swal from "sweetalert2";
import { Gender, RegistrationType, TargetSchool } from "@prisma/client";

import type { SchoolOption } from "@/data/jabodetabek-schools";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  ParentInfoActionState,
  ParentInfoInput,
  parentInfoInitialState,
  RegistrationDraftActionState,
  RegistrationDraftInput,
  registrationInitialState,
} from "@/lib/validations/registration";

const STEPS = [
  { id: 1, label: "Calon Siswa" },
  { id: 2, label: "Orang Tua" },
  { id: 3, label: "Dokumen" },
  { id: 4, label: "Konfirmasi" },
];

type PpdbFormProps = {
  schools: SchoolOption[];
};

export function PpdbForm({ schools }: PpdbFormProps) {
  const [formState, setFormState] = useState<RegistrationDraftActionState>(
    registrationInitialState
  );
  const [parentState, setParentState] = useState<ParentInfoActionState>(
    parentInfoInitialState
  );
  const [currentStep, setCurrentStep] = useState(1);
  const [targetSchool, setTargetSchool] = useState<TargetSchool | "">("");
  const [schoolQuery, setSchoolQuery] = useState("");
  const [selectedSchoolId, setSelectedSchoolId] = useState("");
  const [draftId, setDraftId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [isParentPending, startParentTransition] = useTransition();

  const allowedLevels = useMemo(() => getAllowedLevels(targetSchool), [targetSchool]);

  const filteredSchools = useMemo(() => {
    return schools
      .filter((school) => allowedLevels.includes(school.level))
      .filter((school) => {
        if (!schoolQuery) return true;
        const query = schoolQuery.toLowerCase();
        return (
          school.name.toLowerCase().includes(query) ||
          school.city.toLowerCase().includes(query)
        );
      });
  }, [allowedLevels, schoolQuery, schools]);

  const selectedSchool = useMemo(() => {
    return schools.find((school) => school.id === selectedSchoolId) ?? null;
  }, [selectedSchoolId, schools]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const storedId = window.localStorage.getItem("ppdbDraftId");
    if (!storedId) return;

    const verifyDraft = async () => {
      try {
        const res = await fetch(`/api/ppdb/drafts/${encodeURIComponent(storedId)}`);
        if (res.ok) {
          setDraftId(storedId);
          setCurrentStep((prev) => (prev < 2 ? 2 : prev));
        } else if (res.status === 404) {
          window.localStorage.removeItem("ppdbDraftId");
          setDraftId(null);
          setCurrentStep(1);
        }
      } catch {
        // jika gagal cek, jangan paksa lanjut dengan ID yang mungkin tidak valid
        window.localStorage.removeItem("ppdbDraftId");
        setDraftId(null);
        setCurrentStep(1);
      }
    };

    void verifyDraft();
  }, []);

  const handleTargetChange = (value: TargetSchool | "") => {
    setTargetSchool(value);
    const allowed = getAllowedLevels(value);
    if (selectedSchoolId) {
      const selected = schools.find((school) => school.id === selectedSchoolId);
      if (selected && !allowed.includes(selected.level)) {
        setSelectedSchoolId("");
      }
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    const formData = new FormData(formElement);

    const payload: RegistrationDraftInput = {
      fullName: formData.get("fullName")?.toString().trim() ?? "",
      whatsappNumber: formData.get("whatsappNumber")?.toString().trim() ?? "",
      gender: formData.get("gender")?.toString() as RegistrationDraftInput["gender"],
      originSchoolId: formData.get("originSchoolId")?.toString() ?? "",
      targetSchool: formData.get("targetSchool")?.toString() as RegistrationDraftInput["targetSchool"],
      registrationType: formData.get("registrationType")?.toString() as RegistrationDraftInput["registrationType"],
    };

    startTransition(async () => {
      try {
        const response = await fetch("/api/registration-drafts", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });

        const result = (await response.json()) as RegistrationDraftActionState;
        setFormState(result);

        if (response.ok && result.status === "success") {
          if (typeof window !== "undefined" && result.draftId) {
            window.localStorage.setItem("ppdbDraftId", result.draftId);
          }
          formElement.reset();
          setTargetSchool("");
          setSchoolQuery("");
          setSelectedSchoolId("");
          setDraftId(result.draftId ?? null);
          setCurrentStep(2);
        }
      } catch (error) {
        console.error("Failed to submit registration draft", error);
        setFormState({
          status: "error",
          message: "Terjadi kesalahan jaringan. Coba beberapa saat lagi.",
        });
      }
    });
  };

  const handleParentSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draftId) {
      setParentState({
        status: "error",
        message: "Selesaikan tahap 1 untuk mendapatkan ID draft.",
      });
      return;
    }

    const formElement = event.currentTarget;
    const formData = new FormData(formElement);

    const payload: ParentInfoInput = {
      registrationId: draftId,
      fatherName: formData.get("fatherName")?.toString().trim() ?? "",
      fatherPhone: formData.get("fatherPhone")?.toString().trim() ?? "",
      fatherOccupation: formData.get("fatherOccupation")?.toString().trim() || undefined,
      motherName: formData.get("motherName")?.toString().trim() ?? "",
      motherPhone: formData.get("motherPhone")?.toString().trim() ?? "",
      motherOccupation: formData.get("motherOccupation")?.toString().trim() || undefined,
      guardianName: formData.get("guardianName")?.toString().trim() || undefined,
      guardianPhone: formData.get("guardianPhone")?.toString().trim() || undefined,
      primaryAddress: formData.get("primaryAddress")?.toString().trim() ?? "",
      city: formData.get("city")?.toString().trim() ?? "",
      emergencyName: formData.get("emergencyName")?.toString().trim() ?? "",
      emergencyPhone: formData.get("emergencyPhone")?.toString().trim() ?? "",
      preferredContact: formData.get("preferredContact")?.toString().trim() ?? "",
      preferredTime: formData.get("preferredTime")?.toString().trim() ?? "",
      orientationConsent: formData.get("orientationConsent") === "on",
      notes: formData.get("notes")?.toString().trim() || undefined,
    };

    startParentTransition(async () => {
      try {
        const response = await fetch("/api/parent-info", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });
        const result = (await response.json()) as ParentInfoActionState;
        setParentState(result);
        if (response.ok && result.status === "success") {
          setCurrentStep(3);
        }
      } catch (error) {
        console.error("Failed to submit parent info", error);
        setParentState({
          status: "error",
          message: "Terjadi kesalahan jaringan. Coba beberapa saat lagi.",
        });
      }
    });
  };

  return (
    <div className="space-y-8 rounded-3xl bg-white p-8 shadow-[0_40px_120px_rgba(15,23,42,0.15)]">
      <div className="rounded-[28px] bg-linear-to-r from-[#fff2cc] via-[#fff8ea] to-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.4em] text-[#c47a00]">
              Tahap {currentStep} dari 4
            </p>
            <h2 className="mt-2 text-2xl font-bold text-neutral-900">
              {currentStep === 1 ? "Data awal calon siswa" : "Lanjutkan berkas lainnya"}
            </h2>
            <p className="text-sm text-neutral-600">
              Simpan setiap langkah agar admin PPDB dapat meninjau dan menjadwalkan wawancara.
            </p>
          </div>
          <div className="rounded-2xl bg-white/80 px-4 py-3 text-center shadow-sm">
            <p className="text-xs uppercase tracking-wide text-neutral-500">ID Draft</p>
            <p className="text-lg font-semibold text-neutral-900">
              {draftId ?? "Belum tersedia"}
            </p>
          </div>
        </div>
        <div className="mt-6">
          <StepTimeline currentStep={currentStep} />
        </div>
      </div>
      {currentStep === 1 ? (
        <form onSubmit={handleSubmit} className="space-y-8">
          <FieldGroup>
            <Label htmlFor="fullName">Nama Calon Siswa</Label>
            <Input id="fullName" name="fullName" placeholder="Nama lengkap" required />
            <FieldError message={formState.errors?.fullName} />
          </FieldGroup>

          <FieldGroup>
            <Label htmlFor="whatsappNumber">Nomor WA Calon Siswa</Label>
            <Input
              id="whatsappNumber"
              name="whatsappNumber"
              placeholder="Contoh: +628123456789"
              required
            />
            <FieldError message={formState.errors?.whatsappNumber} />
          </FieldGroup>

          <div className="grid gap-6 md:grid-cols-2">
            <FieldGroup>
              <Label htmlFor="gender">Jenis Kelamin</Label>
              <Select id="gender" name="gender" defaultValue="" required>
                <option value="" disabled>
                  Pilih
                </option>
                {Object.values(Gender).map((gender) => (
                  <option key={gender} value={gender}>
                    {gender === "MALE" ? "Laki-laki" : "Perempuan"}
                  </option>
                ))}
              </Select>
              <FieldError message={formState.errors?.gender} />
            </FieldGroup>

            <FieldGroup>
              <Label htmlFor="registrationType">Jenis Pendaftaran</Label>
              <Select id="registrationType" name="registrationType" defaultValue="" required>
                <option value="" disabled>
                  Pilih
                </option>
                {Object.values(RegistrationType).map((type) => (
                  <option key={type} value={type}>
                    {type === "MUTASI" ? "Mutasi" : "Siswa Baru"}
                  </option>
                ))}
              </Select>
              <FieldError message={formState.errors?.registrationType} />
            </FieldGroup>
          </div>

          <FieldGroup>
            <Label htmlFor="targetSchool">Tujuan Sekolah Pesat</Label>
            <Select
              id="targetSchool"
              name="targetSchool"
              value={targetSchool}
              onChange={(event) => handleTargetChange(event.target.value as TargetSchool | "")}
              required
            >
              <option value="" disabled>
                Pilih jenjang
              </option>
              {Object.values(TargetSchool).map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </Select>
            <p className="text-xs text-neutral-500">
              {targetSchool
                ? `Menampilkan sekolah jenjang ${allowedLevels.join(", ")}`
                : "Pilih tujuan sekolah untuk menampilkan daftar asal sekolah yang relevan."}
            </p>
            <FieldError message={formState.errors?.targetSchool} />
          </FieldGroup>

          <div className="space-y-4 rounded-[30px] border border-neutral-100 bg-neutral-50 p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-neutral-900">Asal Sekolah</p>
                <p className="text-xs text-neutral-500">
                  Ketik nama, kota, atau pilih dari daftar rekomendasi kami (fokus Bogor &
                  Jabodetabek).
                </p>
              </div>
              <span className="text-xs font-semibold text-neutral-500">
                {filteredSchools.length} sekolah cocok
              </span>
            </div>
            <input type="hidden" name="originSchoolId" value={selectedSchoolId} />
            <SchoolSearchSelect
              options={filteredSchools}
              query={schoolQuery}
              onQueryChange={setSchoolQuery}
              selectedId={selectedSchoolId}
              onSelect={(school) => {
                setSelectedSchoolId(school.id);
                setSchoolQuery("");
              }}
            />
            {selectedSchool ? (
              <div className="rounded-2xl bg-white px-4 py-2 text-xs text-neutral-700 shadow-sm">
                <p className="font-semibold text-neutral-900">Asal sekolah terpilih</p>
                <p>
                  {selectedSchool.name}{" "}
                  <span className="text-neutral-500">· {selectedSchool.city}</span>
                </p>
              </div>
            ) : (
              <p className="text-xs text-neutral-500">Pilih salah satu sekolah di atas.</p>
            )}
            <FieldError message={formState.errors?.originSchoolId} />
          </div>

          <div className="flex flex-col gap-3">
            <Button type="submit" disabled={isPending} className="h-14 w-full text-base">
              {isPending ? "Menyimpan..." : "Lanjutkan"}
            </Button>
            {formState.message && (
              <p
                className={
                  formState.status === "success"
                    ? "text-sm font-semibold text-emerald-600"
                    : "text-sm font-semibold text-red-600"
                }
              >
                {formState.message}
              </p>
            )}
          </div>
        </form>
      ) : currentStep === 2 ? (
        <ParentInfoForm
          onSubmit={handleParentSubmit}
          state={parentState}
          isSubmitting={isParentPending}
          draftId={draftId}
        />
      ) : currentStep === 3 ? (
        <DocumentsForm
          currentStep={currentStep}
          setCurrentStep={setCurrentStep}
          draftId={draftId}
        />
      ) : (
        <FollowUpSteps currentStep={currentStep} setCurrentStep={setCurrentStep} draftId={draftId} />
      )}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[28px] border border-dashed border-neutral-200 bg-neutral-50 px-5 py-4 text-sm text-neutral-600">
        <p>
          Perlu bantuan? Hubungi <span className="font-semibold text-neutral-900">WhatsApp PPDB Pesat</span>
          {" "}
          <a href="https://wa.me/62812345678" className="text-[#c47a00]">+62 812-3456-5678</a>.
        </p>
        <Button variant="outline" className="text-xs" asChild>
          <a href="https://wa.me/62812345678">Chat Admin</a>
        </Button>
      </div>
    </div>
  );
}

function FieldGroup({ children }: { children: React.ReactNode }) {
  return <div className="space-y-2">{children}</div>;
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-xs font-medium text-red-500">{message}</p>;
}

function StepTimeline({ currentStep }: { currentStep: number }) {
  return (
    <ol className="flex flex-wrap items-center gap-4">
      {STEPS.map((step, idx) => {
        const isActive = currentStep === step.id;
        const isCompleted = currentStep > step.id;
        return (
          <li key={step.id} className="flex items-center gap-3">
            <span
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold",
                isCompleted && "bg-emerald-500 text-white",
                isActive && !isCompleted && "bg-neutral-900 text-white",
                !isActive && !isCompleted && "bg-neutral-200 text-neutral-600"
              )}
            >
              {step.id}
            </span>
            <span className="text-sm font-semibold text-neutral-700">{step.label}</span>
            {idx < STEPS.length - 1 && <span className="hidden h-px w-12 bg-neutral-200 md:block" />}
          </li>
        );
      })}
    </ol>
  );
}

type ParentInfoFormProps = {
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  state: ParentInfoActionState;
  isSubmitting: boolean;
  draftId: string | null;
};

function ParentInfoForm({ onSubmit, state, isSubmitting, draftId }: ParentInfoFormProps) {
  if (!draftId) {
    return (
      <div className="rounded-[28px] bg-neutral-50 p-6 text-sm text-neutral-600">
        Lengkapi Tahap 1 terlebih dahulu untuk mendapatkan ID draft dan membuka formulir orang tua.
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-8">
      <div className="grid gap-6 md:grid-cols-2">
        <FieldGroup>
          <Label htmlFor="fatherName">Nama Ayah/Wali</Label>
          <Input id="fatherName" name="fatherName" placeholder="Nama lengkap ayah" required />
          <FieldError message={state.errors?.fatherName} />
        </FieldGroup>
        <FieldGroup>
          <Label htmlFor="fatherPhone">Nomor WA Ayah</Label>
          <Input id="fatherPhone" name="fatherPhone" placeholder="Contoh: +62812..." required />
          <FieldError message={state.errors?.fatherPhone} />
        </FieldGroup>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <FieldGroup>
          <Label htmlFor="fatherOccupation">Pekerjaan Ayah (opsional)</Label>
          <Input id="fatherOccupation" name="fatherOccupation" placeholder="PNS, Wiraswasta, dll." />
        </FieldGroup>
        <FieldGroup>
          <Label htmlFor="motherOccupation">Pekerjaan Ibu (opsional)</Label>
          <Input id="motherOccupation" name="motherOccupation" placeholder="Guru, Ibu Rumah Tangga, dll." />
        </FieldGroup>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <FieldGroup>
          <Label htmlFor="motherName">Nama Ibu/Wali</Label>
          <Input id="motherName" name="motherName" placeholder="Nama lengkap ibu" required />
          <FieldError message={state.errors?.motherName} />
        </FieldGroup>
        <FieldGroup>
          <Label htmlFor="motherPhone">Nomor WA Ibu</Label>
          <Input id="motherPhone" name="motherPhone" placeholder="Contoh: +62813..." required />
          <FieldError message={state.errors?.motherPhone} />
        </FieldGroup>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <FieldGroup>
          <Label htmlFor="guardianName">Nama Wali (jika berbeda)</Label>
          <Input id="guardianName" name="guardianName" placeholder="Opsional" />
        </FieldGroup>
        <FieldGroup>
          <Label htmlFor="guardianPhone">Nomor WA Wali (opsional)</Label>
          <Input id="guardianPhone" name="guardianPhone" placeholder="Opsional" />
          <FieldError message={state.errors?.guardianPhone} />
        </FieldGroup>
      </div>
      <div className="grid gap-6 md:grid-cols-[2fr_1fr]">
        <FieldGroup>
          <Label htmlFor="primaryAddress">Alamat Domisili</Label>
          <Textarea id="primaryAddress" name="primaryAddress" placeholder="Alamat lengkap sesuai KK" required />
          <FieldError message={state.errors?.primaryAddress} />
        </FieldGroup>
        <FieldGroup>
          <Label htmlFor="city">Kota/Kabupaten</Label>
          <Input id="city" name="city" placeholder="Contoh: Depok" required />
          <FieldError message={state.errors?.city} />
        </FieldGroup>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <FieldGroup>
          <Label htmlFor="emergencyName">Kontak Darurat</Label>
          <Input id="emergencyName" name="emergencyName" placeholder="Nama kerabat" required />
          <FieldError message={state.errors?.emergencyName} />
        </FieldGroup>
        <FieldGroup>
          <Label htmlFor="emergencyPhone">No. WA Kontak Darurat</Label>
          <Input id="emergencyPhone" name="emergencyPhone" placeholder="Contoh: +62857..." required />
          <FieldError message={state.errors?.emergencyPhone} />
        </FieldGroup>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <FieldGroup>
          <Label htmlFor="preferredContact">Preferensi Komunikasi</Label>
          <Select id="preferredContact" name="preferredContact" defaultValue="WhatsApp" required>
            <option value="WhatsApp">WhatsApp</option>
            <option value="Telepon">Telepon</option>
            <option value="Email">Email</option>
          </Select>
          <FieldError message={state.errors?.preferredContact} />
        </FieldGroup>
        <FieldGroup>
          <Label htmlFor="preferredTime">Waktu Terbaik Dihubungi</Label>
          <Select id="preferredTime" name="preferredTime" defaultValue="Pagi" required>
            <option value="Pagi">Pagi (08.00-12.00)</option>
            <option value="Siang">Siang (12.00-15.00)</option>
            <option value="Sore">Sore (15.00-18.00)</option>
          </Select>
          <FieldError message={state.errors?.preferredTime} />
        </FieldGroup>
      </div>
      <FieldGroup>
        <Label htmlFor="notes">Catatan Tambahan (opsional)</Label>
        <Textarea id="notes" name="notes" placeholder="Tulis kondisi khusus atau kebutuhan lain." />
        <FieldError message={state.errors?.notes} />
      </FieldGroup>
      <div className="rounded-2xl bg-neutral-50 px-4 py-3">
        <label className="flex items-start gap-3 text-sm text-neutral-700">
          <input type="checkbox" name="orientationConsent" className="mt-1 h-4 w-4" />
          Saya bersedia mengikuti pertemuan orientasi orang tua setelah calon siswa diterima.
        </label>
      </div>
      <div className="flex flex-col gap-3">
        <Button type="submit" disabled={isSubmitting} className="h-14 w-full text-base">
          {isSubmitting ? "Menyimpan..." : "Simpan Data Orang Tua"}
        </Button>
        {state.message && (
          <p
            className={
              state.status === "success"
                ? "text-sm font-semibold text-emerald-600"
                : "text-sm font-semibold text-red-600"
            }
          >
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}

type FollowUpStepsProps = {
  currentStep: number;
  setCurrentStep: (step: number) => void;
  draftId: string | null;
};

type PpdbDraftDetails = {
  id: string;
  fullName: string;
  whatsappNumber: string;
  targetSchool: "SMP" | "SMA" | "SMK";
  registrationType: string;
  originSchoolName: string;
  createdAt: string;
  parentInfo?: {
    fatherName: string | null;
    motherName: string | null;
    primaryAddress: string | null;
    city: string | null;
  } | null;
};

function FollowUpSteps({ currentStep, setCurrentStep, draftId }: FollowUpStepsProps) {
  const [details, setDetails] = useState<PpdbDraftDetails | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [agreed, setAgreed] = useState(false);

  useEffect(() => {
    if (currentStep !== 4 || !draftId) return;
    const load = async () => {
      try {
        setLoadingDetails(true);
        const res = await fetch(`/api/ppdb/drafts/${encodeURIComponent(draftId)}`);
        if (res.ok) {
          const data = (await res.json()) as PpdbDraftDetails;
          setDetails(data);
        }
      } finally {
        setLoadingDetails(false);
      }
    };
    void load();
  }, [currentStep, draftId]);

  const handleDownloadPdf = async () => {
    if (!details) return;
    const { default: jsPDF } = await import("jspdf");
    const doc = new jsPDF();

    doc.setFontSize(14);
    doc.text("Surat Konfirmasi PPDB", 105, 18, { align: "center" });
    doc.setFontSize(11);
    doc.text("Sekolah Pesat", 105, 25, { align: "center" });

    let y = 38;
    doc.setFontSize(10);
    doc.text(`NIS PPDB : ${details.id}`, 20, y);
    y += 6;
    doc.text(`Nama Siswa : ${details.fullName}`, 20, y);
    y += 6;
    const jenjang =
      details.targetSchool === "SMP"
        ? "SMP Pesat"
        : details.targetSchool === "SMA"
        ? "SMA Pesat"
        : "SMK Pesat";
    doc.text(`Tujuan Sekolah : ${jenjang}`, 20, y);
    y += 6;
    doc.text(`Asal Sekolah : ${details.originSchoolName}`, 20, y);
    y += 6;
    doc.text(`Nomor WA : ${details.whatsappNumber}`, 20, y);
    y += 6;
    if (details.parentInfo?.city) {
      doc.text(`Kota Domisili : ${details.parentInfo.city}`, 20, y);
      y += 6;
    }

    y += 4;
    doc.text("Pernyataan:", 20, y);
    y += 6;
    const statement =
      "Dengan ini kami menyatakan bahwa data yang diisi pada formulir PPDB Sekolah Pesat adalah benar dan " +
      "kami bersedia mengikuti seluruh rangkaian proses seleksi, termasuk hadir ke sekolah sesuai jadwal " +
      "yang akan diinformasikan oleh panitia PPDB.";
    const wrapped = doc.splitTextToSize(statement, 170);
    doc.text(wrapped, 20, y);

    y += wrapped.length * 5 + 8;
    const today = new Date().toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
    doc.text(`Bogor, ${today}`, 150, y, { align: "right" });
    y += 20;
    doc.text("(_________________________)", 150, y, { align: "center" });
    y += 5;
    doc.text("Orang Tua / Wali Calon Siswa", 150, y, { align: "center" });

    doc.save(`Surat-Konfirmasi-PPDB-${details.id}.pdf`);

    if (typeof window !== "undefined") {
      window.localStorage.removeItem("ppdbDraftId");
    }

    await Swal.fire({
      title: "Pendaftaran tersimpan",
      text: "Data PPDB Anda telah tersimpan. Silakan datang ke sekolah sesuai jadwal yang akan diinformasikan panitia.",
      icon: "success",
      confirmButtonText: "Mengerti",
    });

    setCurrentStep(1);
    setAgreed(false);
  };

  const descriptions: Record<number, { title: string; body: string }> = {
    2: {
      title: "Tahap 2 · Data Orang Tua",
      body:
        "Masukkan identitas orang tua/wali, kontak darurat, serta preferensi komunikasi untuk melengkapi draft siswa.",
    },
    3: {
      title: "Tahap 3 · Dokumen Pendukung",
      body:
        "Unggah berkas rapor, surat rekomendasi, serta bukti prestasi. Kami siapkan template unggahan di tahap ini.",
    },
    4: {
      title: "Tahap 4 · Konfirmasi Final",
      body:
        "Tinjau ulang data dan pastikan Anda siap mengikuti tahap berikutnya di sekolah. Setelah konfirmasi, unduh surat pernyataan sebagai bukti kesiapan.",
    },
  };

  const copy = descriptions[currentStep];

  return (
    <div className="space-y-6">
      <div className="rounded-[28px] border border-neutral-100 bg-neutral-50 p-6">
        <h3 className="text-2xl font-bold text-neutral-900">{copy?.title}</h3>
        <p className="mt-3 text-base text-neutral-600">{copy?.body}</p>
        {!draftId && currentStep > 1 && (
          <p className="mt-3 text-sm font-semibold text-amber-600">
            Dapatkan ID draft dengan menyelesaikan Tahap 1 terlebih dahulu.
          </p>
        )}
        {currentStep === 4 && draftId && (
          <div className="mt-4 space-y-2 text-sm text-neutral-700">
            {loadingDetails && <p>Mengambil data siswa...</p>}
            {details && (
              <>
                <p className="font-semibold text-neutral-900">
                  NIS PPDB: <span className="font-mono">{details.id}</span>
                </p>
                <p>
                  Atas nama <span className="font-semibold">{details.fullName}</span> dari{" "}
                  <span className="font-semibold">{details.originSchoolName}</span>.
                </p>
                <label className="mt-2 flex items-start gap-2 text-sm text-neutral-800">
                  <input
                    type="checkbox"
                    className="mt-1 h-4 w-4"
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                  />
                  <span>
                    Saya dan orang tua/wali bersedia mengikuti tahap lanjutan PPDB di Sekolah
                    Pesat (wawancara, tes, dan kunjungan ke sekolah).
                  </span>
                </label>
              </>
            )}
          </div>
        )}
      </div>
      <div className="flex flex-wrap gap-3">
        {currentStep > 1 && (
          <Button
            type="button"
            variant="outline"
            onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
          >
            Kembali
          </Button>
        )}
        {currentStep < 4 ? (
          <Button type="button" onClick={() => setCurrentStep(currentStep + 1)}>
            Lanjutkan
          </Button>
        ) : (
          <Button
            type="button"
            onClick={handleDownloadPdf}
            disabled={!details || !agreed}
          >
            Unduh Surat Konfirmasi (PDF)
          </Button>
        )}
      </div>
    </div>
  );
}

type DocumentsFormProps = {
  currentStep: number;
  setCurrentStep: (step: number) => void;
  draftId: string | null;
};

function DocumentsForm({ currentStep, setCurrentStep, draftId }: DocumentsFormProps) {
  if (!draftId) {
    return (
      <div className="space-y-4 rounded-[28px] bg-neutral-50 p-6 text-sm text-neutral-600">
        <p className="font-semibold text-neutral-900">
          Lengkapi Tahap 1 dan 2 terlebih dahulu.
        </p>
        <p>
          Dokumen pendukung hanya dapat diisi jika ID draft sudah dibuat dan data orang
          tua/wali telah tersimpan.
        </p>
        <Button
          type="button"
          variant="outline"
          className="mt-2"
          onClick={() => setCurrentStep(1)}
        >
          Kembali ke Tahap 1
        </Button>
      </div>
    );
  }

  return (
    <form
      className="space-y-8"
      onSubmit={(event) => {
        event.preventDefault();
        setCurrentStep(4);
      }}
    >
      <div className="rounded-[28px] border border-neutral-100 bg-neutral-50 p-6">
        <h3 className="text-2xl font-bold text-neutral-900">Tahap 3 · Dokumen Pendukung</h3>
        <p className="mt-3 text-sm text-neutral-600">
          Unggah atau siapkan salinan dokumen berikut. Jika belum siap, Anda tetap dapat
          melanjutkan dan melengkapi dokumen saat sesi verifikasi.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <FieldGroup>
          <Label htmlFor="studentPhoto">Pas Foto Calon Siswa (3x4 berwarna)</Label>
          <Input
            id="studentPhoto"
            name="studentPhoto"
            type="file"
            accept="image/*"
          />
          <p className="text-xs text-neutral-500">
            Format JPG/PNG, latar bebas rapi. Dapat diganti saat verifikasi offline.
          </p>
        </FieldGroup>
        <FieldGroup>
          <Label htmlFor="reportCard">Rapor Semester Terakhir</Label>
          <Input
            id="reportCard"
            name="reportCard"
            type="file"
            accept=".pdf,image/*"
          />
          <p className="text-xs text-neutral-500">
            Lampirkan rapor semester terakhir dalam bentuk PDF atau foto yang jelas.
          </p>
        </FieldGroup>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <FieldGroup>
          <Label htmlFor="birthCertificate">Akta Kelahiran</Label>
          <Input
            id="birthCertificate"
            name="birthCertificate"
            type="file"
            accept=".pdf,image/*"
          />
          <p className="text-xs text-neutral-500">
            Scan atau foto akta kelahiran yang terbaca dengan jelas.
          </p>
        </FieldGroup>
        <FieldGroup>
          <Label htmlFor="familyCard">Kartu Keluarga (KK)</Label>
          <Input id="familyCard" name="familyCard" type="file" accept=".pdf,image/*" />
          <p className="text-xs text-neutral-500">
            Halaman KK yang menampilkan nama calon siswa dan orang tua.
          </p>
        </FieldGroup>
      </div>

      <FieldGroup>
        <Label htmlFor="achievementCertificate">
          Sertifikat Prestasi (opsional)
        </Label>
        <Input
          id="achievementCertificate"
          name="achievementCertificate"
          type="file"
          multiple
          accept=".pdf,image/*"
        />
        <p className="text-xs text-neutral-500">
          Sertifikat lomba akademik/non-akademik, piagam kejuaraan, atau bukti prestasi lain
          yang relevan.
        </p>
      </FieldGroup>

      <FieldGroup>
        <Label htmlFor="documentNotes">Catatan terkait dokumen (opsional)</Label>
        <Textarea
          id="documentNotes"
          name="documentNotes"
          placeholder="Contoh: Rapor semester 1 menyusul, prestasi terbaru belum sempat discan, dll."
        />
      </FieldGroup>

      <div className="flex flex-wrap gap-3">
        {currentStep > 1 && (
          <Button
            type="button"
            variant="outline"
            onClick={() => setCurrentStep(2)}
          >
            Kembali ke Data Orang Tua
          </Button>
        )}
        <Button type="submit" className="h-12 px-6">
          Lanjut ke Konfirmasi
        </Button>
      </div>
    </form>
  );
}

type SchoolSearchSelectProps = {
  options: SchoolOption[];
  query: string;
  onQueryChange: (value: string) => void;
  selectedId: string;
  onSelect: (school: SchoolOption) => void;
};

function SchoolSearchSelect({
  options,
  query,
  onQueryChange,
  selectedId,
  onSelect,
}: SchoolSearchSelectProps) {
  return (
    <div className="space-y-3">
      <Input
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && options[0]) {
            event.preventDefault();
            onSelect(options[0]);
          }
        }}
        placeholder="Ketik nama atau kota sekolah"
      />
      <div className="max-h-48 overflow-y-auto rounded-2xl border border-neutral-200 bg-white">
        {options.length === 0 ? (
          <p className="px-4 py-3 text-sm text-neutral-500">
            Sekolah tidak ditemukan. Coba kata kunci lain.
          </p>
        ) : (
          options.map((school) => (
            <button
              type="button"
              key={school.id}
              className={cn(
                "flex w-full flex-col px-4 py-3 text-left text-sm transition hover:bg-neutral-100",
                selectedId === school.id && "bg-neutral-900/5 font-semibold"
              )}
              onClick={() => onSelect(school)}
            >
              <span>{school.name}</span>
              <span className="text-xs text-neutral-500">
                {school.city} · {school.level}
              </span>
            </button>
          ))
        )}
      </div>
    </div>
  );
}

function getAllowedLevels(target: TargetSchool | ""): SchoolOption["level"][] {
  if (target === "SMP") return ["SD", "SMP"];
  if (target === "SMA") return ["SMP", "SMA"];
  if (target === "SMK") return ["SMP", "SMK"];
  return ["SD", "SMP", "SMA", "SMK"];
}
