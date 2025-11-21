"use client";

import Swal from "sweetalert2";
import * as XLSX from "xlsx";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type RegistrationDraft = {
  id: string;
  fullName: string;
  whatsappNumber: string;
  originSchoolName: string;
  targetSchool: "SMP" | "SMA" | "SMK";
  registrationType: "MUTASI" | "SISWA_BARU";
  status: "DRAFT" | "SUBMITTED";
  createdAt: string;
  parentInfo?: {
    fatherName: string | null;
    motherName: string | null;
    primaryAddress: string | null;
    city: string | null;
  } | null;
};

type PpdbResponse = {
  drafts: RegistrationDraft[];
  counts: {
    total: number;
    SMP: number;
    SMA: number;
    SMK: number;
    calonSiswa: number;
    siswaBaru: number;
  };
};

export default function PpdbPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<PpdbResponse | null>(null);
  const [targetFilter, setTargetFilter] = useState<"ALL" | "SMP" | "SMA" | "SMK">("ALL");
  const [typeFilter, setTypeFilter] = useState<"ALL" | "MUTASI" | "SISWA_BARU">("ALL");
  const [dateFrom, setDateFrom] = useState<string>("");
  const [dateTo, setDateTo] = useState<string>("");

  useEffect(() => {
    const init = async () => {
      const session = await fetch("/api/admin/session", { credentials: "include" });
      if (!session.ok) {
        router.push("/admin");
        return;
      }
      const res = await fetch("/api/admin/ppdb", { credentials: "include" });
      if (res.ok) {
        const json = (await res.json()) as PpdbResponse;
        setData(json);
      }
      setLoading(false);
    };
    void init();
  }, [router]);

  const filteredDrafts = useMemo(() => {
    if (!data) return [];
    return data.drafts.filter((item) => {
      if (targetFilter !== "ALL" && item.targetSchool !== targetFilter) {
        return false;
      }
      if (typeFilter !== "ALL" && item.registrationType !== typeFilter) {
        return false;
      }

      const created = new Date(item.createdAt);
      if (dateFrom) {
        const from = new Date(`${dateFrom}T00:00:00`);
        if (created < from) return false;
      }
      if (dateTo) {
        const to = new Date(`${dateTo}T23:59:59.999`);
        if (created > to) return false;
      }
      return true;
    });
  }, [data, targetFilter, typeFilter, dateFrom, dateTo]);

  const handleExportExcel = () => {
    if (!filteredDrafts.length) return;

    const rows = filteredDrafts.map((item) => ({
      Tanggal: new Date(item.createdAt).toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      Nama: item.fullName,
      Tujuan:
        item.targetSchool === "SMP"
          ? "SMP Pesat"
          : item.targetSchool === "SMA"
          ? "SMA Pesat"
          : "SMK Pesat",
      "Jenis Pendaftaran": item.registrationType === "MUTASI" ? "Mutasi" : "Siswa Baru",
      "Asal Sekolah": item.originSchoolName,
      Kota: item.parentInfo?.city ?? "",
      WA: item.whatsappNumber,
      Status: item.status === "DRAFT" ? "Draft" : "Terkirim",
    }));

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "PPDB");

    const filenameParts = ["ppdb"];
    if (dateFrom) filenameParts.push(`from-${dateFrom}`);
    if (dateTo) filenameParts.push(`to-${dateTo}`);
    const filename = `${filenameParts.join("_") || "ppdb"}.xlsx`;

    XLSX.writeFile(workbook, filename);
  };

  const handleDeleteDraft = async (id: string) => {
    const result = await Swal.fire({
      title: "Hapus pendaftar PPDB?",
      text: "Data calon siswa ini akan dihapus dari sistem.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Ya, hapus",
      cancelButtonText: "Batal",
      confirmButtonColor: "#ef4444",
    });
    if (!result.isConfirmed) return;

    const res = await fetch(`/api/admin/ppdb/${id}`, {
      method: "DELETE",
      credentials: "include",
    });
    if (!res.ok) {
      void Swal.fire({
        title: "Gagal menghapus",
        text: "Terjadi kesalahan saat menghapus data.",
        icon: "error",
      });
      return;
    }

    setData((prev) => {
      if (!prev) return prev;
      const drafts = prev.drafts.filter((item) => item.id !== id);
      const counts = {
        total: drafts.length,
        SMP: drafts.filter((d) => d.targetSchool === "SMP").length,
        SMA: drafts.filter((d) => d.targetSchool === "SMA").length,
        SMK: drafts.filter((d) => d.targetSchool === "SMK").length,
        calonSiswa: drafts.filter((d) => d.status === "SUBMITTED").length,
        siswaBaru: drafts.filter(
          (d) => d.status === "SUBMITTED" && d.registrationType === "SISWA_BARU"
        ).length,
      };
      return { drafts, counts };
    });

    void Swal.fire({
      title: "Terhapus",
      text: "Data pendaftar berhasil dihapus.",
      icon: "success",
      timer: 1500,
      showConfirmButton: false,
    });
  };

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center text-sm text-[#6b7280]">
        <p>Memuat data PPDB...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-lg font-semibold text-[#0f172a]">PPDB & data pendaftar</h1>
            <p className="mt-1 text-xs text-[#4b5563]">
              Pantau dan kelola calon siswa yang mendaftar melalui form PPDB online.
            </p>
          </div>
          <p className="rounded-full bg-[#f8f8f4] px-4 py-1 text-[11px] text-[#6b7280]">
            Data ini bersumber langsung dari form PPDB di halaman utama.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-5">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">PPDB total</CardTitle>
              <CardDescription>Semua calon siswa PPDB.</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-2xl font-semibold text-[#0f172a]">
                {data?.counts.total ?? 0}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">PPDB SMP</CardTitle>
              <CardDescription>Calon siswa SMP Pesat.</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-2xl font-semibold text-[#0f172a]">
                {data?.counts.SMP ?? 0}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">PPDB SMA</CardTitle>
              <CardDescription>Calon siswa SMA Pesat.</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-2xl font-semibold text-[#0f172a]">
                {data?.counts.SMA ?? 0}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">PPDB SMK</CardTitle>
              <CardDescription>Calon siswa SMK Pesat.</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-2xl font-semibold text-[#0f172a]">
                {data?.counts.SMK ?? 0}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Calon siswa</CardTitle>
              <CardDescription>Draft yang sudah dikonfirmasi.</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-2xl font-semibold text-[#0f172a]">
                {data?.counts.calonSiswa ?? 0}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Siswa baru</CardTitle>
              <CardDescription>PPDB jenis siswa baru yang sudah dikonfirmasi.</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-2xl font-semibold text-[#0f172a]">
                {data?.counts.siswaBaru ?? 0}
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="rounded-2xl border border-[#e5e3da] bg-white p-6 text-xs text-[#4b5563]">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[#0f172a]">Daftar pendaftar</h2>
            <p className="mt-1 text-[11px] text-[#6b7280]">
              Gunakan filter di bawah untuk menyaring data dan ekspor ke Excel sesuai kebutuhan.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <Button
              type="button"
              onClick={handleExportExcel}
              disabled={!filteredDrafts.length}
              className="rounded-full px-3 py-1.5 text-[11px]"
            >
              Export Excel ({filteredDrafts.length})
            </Button>
          </div>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-4">
          <div className="space-y-1">
            <p className="text-[11px] font-semibold text-[#0f172a]">Tujuan Sekolah</p>
            <select
              className="w-full rounded-xl border border-[#e5e3da] bg-white px-2 py-1.5 text-[11px]"
              value={targetFilter}
              onChange={(e) =>
                setTargetFilter(e.target.value as "ALL" | "SMP" | "SMA" | "SMK")
              }
            >
              <option value="ALL">Semua</option>
              <option value="SMP">SMP Pesat</option>
              <option value="SMA">SMA Pesat</option>
              <option value="SMK">SMK Pesat</option>
            </select>
          </div>
          <div className="space-y-1">
            <p className="text-[11px] font-semibold text-[#0f172a]">Jenis Pendaftaran</p>
            <select
              className="w-full rounded-xl border border-[#e5e3da] bg-white px-2 py-1.5 text-[11px]"
              value={typeFilter}
              onChange={(e) =>
                setTypeFilter(e.target.value as "ALL" | "MUTASI" | "SISWA_BARU")
              }
            >
              <option value="ALL">Semua</option>
              <option value="MUTASI">Mutasi</option>
              <option value="SISWA_BARU">Siswa Baru</option>
            </select>
          </div>
          <div className="space-y-1">
            <p className="text-[11px] font-semibold text-[#0f172a]">Dari tanggal</p>
            <input
              type="date"
              className="w-full rounded-xl border border-[#e5e3da] bg-white px-2 py-1.5 text-[11px]"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <p className="text-[11px] font-semibold text-[#0f172a]">Sampai tanggal</p>
            <input
              type="date"
              className="w-full rounded-xl border border-[#e5e3da] bg-white px-2 py-1.5 text-[11px]"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
            />
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#e5e3da] bg-[#fafaf6] text-[11px] uppercase tracking-wide text-[#6b7280]">
                <th className="px-3 py-2">Nama</th>
                <th className="px-3 py-2">Tujuan</th>
                <th className="px-3 py-2">Jenis</th>
                <th className="px-3 py-2">Asal sekolah</th>
                <th className="px-3 py-2">Kota</th>
                <th className="px-3 py-2">WA</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Tanggal</th>
                <th className="px-3 py-2 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredDrafts.map((item) => (
                <tr
                  key={item.id}
                  className="border-b border-[#f1f0ea] hover:bg-[#fafaf6]"
                >
                  <td className="px-3 py-2 font-semibold text-[#0f172a]">
                    {item.fullName}
                  </td>
                  <td className="px-3 py-2">
                    {item.targetSchool === "SMP"
                      ? "SMP Pesat"
                      : item.targetSchool === "SMA"
                      ? "SMA Pesat"
                      : "SMK Pesat"}
                  </td>
                  <td className="px-3 py-2">
                    {item.registrationType === "MUTASI" ? "Mutasi" : "Siswa Baru"}
                  </td>
                  <td className="px-3 py-2">{item.originSchoolName}</td>
                  <td className="px-3 py-2">
                    {item.parentInfo?.city ?? "-"}
                  </td>
                  <td className="px-3 py-2">{item.whatsappNumber}</td>
                  <td className="px-3 py-2">
                    <span className="inline-flex rounded-full bg-[#f8f8f4] px-2 py-1 text-[10px] font-semibold text-[#6b7280]">
                      {item.status === "DRAFT" ? "Draft" : "Terkirim"}
                    </span>
                  </td>
                  <td className="px-3 py-2">
                    {new Date(item.createdAt).toLocaleDateString("id-ID", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>
                  <td className="px-3 py-2 text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        asChild
                      >
                        <Link href={`/admin/dashboard/ppdb/${item.id}`}>Detail</Link>
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => void handleDeleteDraft(item.id)}
                      >
                        Hapus
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredDrafts.length === 0 && (
                <tr>
                  <td className="px-3 py-4 text-center text-[#6b7280]" colSpan={9}>
                    Belum ada pendaftar.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
