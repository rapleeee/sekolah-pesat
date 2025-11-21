"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type PpdbDraftDetails = {
  id: string;
  fullName: string;
  whatsappNumber: string;
  targetSchool: "SMP" | "SMA" | "SMK";
  registrationType: "MUTASI" | "SISWA_BARU";
  originSchoolName: string;
  status: "DRAFT" | "SUBMITTED";
  createdAt: string;
  parentInfo?: {
    fatherName: string | null;
    motherName: string | null;
    primaryAddress: string | null;
    city: string | null;
  } | null;
};

export default function PpdbDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [details, setDetails] = useState<PpdbDraftDetails | null>(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    const init = async () => {
      const session = await fetch("/api/admin/session", { credentials: "include" });
      if (!session.ok) {
        router.push("/admin");
        return;
      }

      const res = await fetch(`/api/ppdb/drafts/${encodeURIComponent(params.id)}`, {
        credentials: "include",
      });
      if (res.ok) {
        const data = (await res.json()) as PpdbDraftDetails;
        setDetails(data);
      }
      setLoading(false);
    };
    void init();
  }, [params.id, router]);

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center text-sm text-[#6b7280]">
        <p>Memuat detail pendaftar...</p>
      </div>
    );
  }

  if (!details) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-[#b91c1c]">
          Data pendaftar tidak ditemukan atau sudah dihapus.
        </p>
        <Button asChild size="sm" variant="outline">
          <Link href="/admin/dashboard/ppdb">Kembali ke daftar PPDB</Link>
        </Button>
      </div>
    );
  }

  const jenjang =
    details.targetSchool === "SMP"
      ? "SMP Pesat"
      : details.targetSchool === "SMA"
      ? "SMA Pesat"
      : "SMK Pesat";
  const jenis = details.registrationType === "MUTASI" ? "Mutasi" : "Siswa Baru";
  const tanggal = new Date(details.createdAt).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
  const isSiswaBaruType = details.registrationType === "SISWA_BARU";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-[#0f172a]">Detail pendaftar PPDB</h1>
          <p className="text-xs text-[#4b5563]">
            Ringkasan lengkap data calon siswa dan orang tua/wali.
          </p>
        </div>
        <Button asChild size="sm" variant="outline">
          <Link href="/admin/dashboard/ppdb">Kembali ke daftar</Link>
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Data siswa</CardTitle>
          <CardDescription>Identitas dasar calon siswa.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 text-xs text-[#4b5563] md:grid-cols-2">
          <p>
            <span className="font-semibold text-[#0f172a]">NIS PPDB:</span>{" "}
            <span className="font-mono">{details.id}</span>
          </p>
          <p>
            <span className="font-semibold text-[#0f172a]">Nama siswa:</span>{" "}
            {details.fullName}
          </p>
          <p>
            <span className="font-semibold text-[#0f172a]">Tujuan sekolah:</span> {jenjang}
          </p>
          <p>
            <span className="font-semibold text-[#0f172a]">Jenis pendaftaran:</span> {jenis}
          </p>
          <p>
            <span className="font-semibold text-[#0f172a]">Asal sekolah:</span>{" "}
            {details.originSchoolName}
          </p>
          <p>
            <span className="font-semibold text-[#0f172a]">Nomor WA siswa:</span>{" "}
            {details.whatsappNumber}
          </p>
          <p>
            <span className="font-semibold text-[#0f172a]">Status:</span>{" "}
            {details.status === "DRAFT"
              ? "Draft"
              : details.registrationType === "SISWA_BARU"
              ? "Siswa baru"
              : "Calon siswa"}
          </p>
          <p>
            <span className="font-semibold text-[#0f172a]">Tanggal dibuat:</span> {tanggal}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Pengelolaan status</CardTitle>
          <CardDescription>
            Atur apakah pendaftar ini masih draft, atau sudah dikonfirmasi sebagai calon
            siswa / siswa baru.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#4b5563]">
          <div>
            <p className="font-semibold text-[#0f172a]">Status saat ini</p>
            <p>
              {details.status === "DRAFT"
                ? "Draft – data belum dikonfirmasi."
                : details.registrationType === "SISWA_BARU"
                ? "Siswa baru – pendaftar siswa baru yang sudah dikonfirmasi."
                : "Calon siswa – pendaftar jalur mutasi yang sudah dikonfirmasi."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              disabled={updating || details.status === "SUBMITTED"}
              onClick={async () => {
                setUpdating(true);
                try {
                  await fetch(`/api/admin/ppdb/${encodeURIComponent(details.id)}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    credentials: "include",
                    body: JSON.stringify({ status: "SUBMITTED" }),
                  });
                  setDetails((prev) =>
                    prev ? { ...prev, status: "SUBMITTED" } : prev
                  );
                } finally {
                  setUpdating(false);
                }
              }}
            >
              {isSiswaBaruType ? "Tandai sebagai siswa baru" : "Tandai sebagai calon siswa"}
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={updating || details.status === "DRAFT"}
              onClick={async () => {
                setUpdating(true);
                try {
                  await fetch(`/api/admin/ppdb/${encodeURIComponent(details.id)}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    credentials: "include",
                    body: JSON.stringify({ status: "DRAFT" }),
                  });
                  setDetails((prev) =>
                    prev ? { ...prev, status: "DRAFT" } : prev
                  );
                } finally {
                  setUpdating(false);
                }
              }}
            >
              Kembalikan ke draft
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Data orang tua & domisili</CardTitle>
          <CardDescription>
            Informasi kontak orang tua/wali dan alamat domisili.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-xs text-[#4b5563]">
          {details.parentInfo ? (
            <>
              <p>
                <span className="font-semibold text-[#0f172a]">Nama Ayah:</span>{" "}
                {details.parentInfo.fatherName ?? "-"}
              </p>
              <p>
                <span className="font-semibold text-[#0f172a]">Nama Ibu:</span>{" "}
                {details.parentInfo.motherName ?? "-"}
              </p>
              <p>
                <span className="font-semibold text-[#0f172a]">Kota domisili:</span>{" "}
                {details.parentInfo.city ?? "-"}
              </p>
              <p>
                <span className="font-semibold text-[#0f172a]">Alamat domisili:</span>{" "}
                {details.parentInfo.primaryAddress ?? "-"}
              </p>
            </>
          ) : (
            <p className="text-[11px] text-[#b91c1c]">
              Data orang tua/wali belum dilengkapi oleh calon siswa.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
