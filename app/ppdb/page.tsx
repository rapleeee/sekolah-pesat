"use client";

import { useEffect, useState } from "react";

import { jabodetabekSchools } from "@/data/jabodetabek-schools";

import { Badge } from "@/components/ui/badge";

import { Container } from "../components/Container";
import { NavBar } from "../components/NavBar";
import { PpdbForm } from "../components/PpdbForm";

type PpdbStats = { total: number; SMP: number; SMA: number; SMK: number };

export default function PpdbPage() {
  const [stats, setStats] = useState<PpdbStats | null>(null);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const res = await fetch("/api/ppdb/stats");
        if (!res.ok) return;
        const json = (await res.json()) as PpdbStats;
        setStats(json);
      } catch {
        // abaikan error untuk tampilan publik
      }
    };
    void loadStats();
  }, []);

  const highlights = [
    {
      title: "Kuota Terbatas",
      description: "Gelombang 1 membuka 320 bangku untuk SMP, SMA, dan SMK Pesat.",
      metric: "320",
      suffix: "kursi",
    },
    {
      title: "Pendaftar Aktif",
      description: "Jumlah calon siswa yang sudah menyimpan draft formulir PPDB tahun ini.",
      metric: stats ? stats.total.toString() : "–",
      suffix: "pendaftar",
    },
    {
      title: "Wilayah Terlayani",
      description:
        "Sekolah mitra di Bogor dan Jabodetabek sebagai rujukan awal calon siswa.",
      metric: "70+",
      suffix: "sekolah",
    },
  ];

  return (
    <div className="min-h-screen bg-[#f5f3ee] text-neutral-900">
      <NavBar />
      <main className="pb-32 pt-24" id="informasi">
        <Container className="space-y-16">
          <section className="pt-16">
            <div className="space-y-2">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#b37400]">
                PPDB Sekolah Pesat Bogor · Tahun Ajaran 2026/2027
              </p>
              <h1 className="text-4xl font-black leading-tight text-neutral-900">
                Formulir PPDB Online Calon Siswa Baru
              </h1>
              <p className="text-base text-neutral-600 md:text-lg">
                Lengkapi formulir berikut untuk memulai proses PPDB Sekolah Pesat Bogor tahun
                ajaran 2026/2027. Pendaftaran dibuka untuk jenjang SMP, SMA, dan SMK Pesat berbasis
                keagamaan dengan sistem boarding modern. Isikan data siswa dan orang tua/wali
                dengan benar, unggah berkas pendukung, lalu simpan draft jika ingin melanjutkan
                pengisian di lain waktu.
              </p>
              <div className="grid gap-4 sm:grid-cols-3 mb-12 mt-8">
                {highlights.map((item) => (
                  <article
                    key={item.title}
                    className="rounded-3xl border border-neutral-100 bg-[#fdfaf3] p-4 shadow-[0_25px_70px_rgba(15,23,42,0.07)]"
                  >
                    <p className="text-xs font-semibold text-neutral-500">{item.title}</p>
                    <p className="mt-2 text-3xl font-black text-neutral-900">
                      {item.metric}
                      <span className="ml-1 text-sm font-semibold text-neutral-500">
                        {item.suffix}
                      </span>
                    </p>
                    <p className="mt-2 text-sm text-neutral-600">{item.description}</p>
                  </article>
                ))}
              </div>
              
            </div>
            <PpdbForm schools={jabodetabekSchools} />
          </section>

          <section className="grid gap-6 rounded-[36px] border border-neutral-100 bg-white p-8 shadow-[0_40px_120px_rgba(15,23,42,0.12)] lg:grid-cols-3">
            <StepCard
              title="Tahap 1 · Draft Calon Siswa"
              description="Isi data dasar calon siswa, tujuan sekolah, dan asal sekolah rujukan."
              items={["Nama lengkap & kontak", "Tujuan SMP/SMA/SMK Pesat", "Riwayat sekolah formal"]}
            />
            <StepCard
              title="Tahap 2-3 · Orang Tua & Dokumen"
              description="Unggah berkas rapor, rekomendasi, serta data wali. Admin akan memvalidasi otomatis."
              items={["Data orang tua/wali", "Berkas rapor & prestasi", "Form komitmen belajar"]}
            />
            <StepCard
              title="Tahap 4 · Konfirmasi"
              description="Kunci data, pilih jadwal wawancara, dan lunasi biaya daftar ulang bila diterima."
              items={["Review resume siswa", "Pilih jadwal tatap muka", "Konfirmasi pembayaran"]}
            />
          </section>
        </Container>
      </main>
    </div>
  );
}

type StepCardProps = {
  title: string;
  description: string;
  items: string[];
};

function StepCard({ title, description, items }: StepCardProps) {
  return (
    <div className="rounded-[28px] border border-neutral-100 bg-[#f8f7f2] p-6">
      <h3 className="text-lg font-semibold text-neutral-900">{title}</h3>
      <p className="mt-3 text-sm text-neutral-600">{description}</p>
      <ul className="mt-4 space-y-2 text-sm text-neutral-700">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-2">
            <span className="mt-1 h-1.5 w-1.5 rounded-full bg-neutral-900" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
