"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function SettingsPage() {
  const router = useRouter();

  useEffect(() => {
    const verify = async () => {
      const session = await fetch("/api/admin/session", { credentials: "include" });
      if (!session.ok) {
        router.push("/admin");
      }
    };
    void verify();
  }, [router]);

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h1 className="text-lg font-semibold text-[#0f172a]">Pengaturan dashboard admin</h1>
        <p className="text-xs text-[#4b5563]">
          Halaman ini merangkum cara menggunakan dashboard dan pintasan ke menu utama
          pengelolaan konten Sekolah Pesat.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Navigasi cepat</CardTitle>
            <CardDescription>Masuk ke menu pengelolaan konten.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 pt-0 text-xs text-[#4b5563]">
            <p>Pilih area yang ingin Anda kelola:</p>
            <div className="flex flex-col gap-2">
              <Button asChild size="sm" variant="outline">
                <Link href="/admin/dashboard/news">Kelola News & artikel</Link>
              </Button>
              <Button asChild size="sm" variant="outline">
                <Link href="/admin/dashboard/events">Kelola Agenda</Link>
              </Button>
              <Button asChild size="sm" variant="outline">
                <Link href="/admin/dashboard/ppdb">PPDB & data pendaftar</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Akses & keamanan</CardTitle>
            <CardDescription>Pengaturan akun admin dan sesi login.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 pt-0 text-xs text-[#4b5563]">
            <p>
              Login admin menggunakan email & password yang diatur di server (environment
              variable). Pastikan kredensial hanya diketahui oleh tim yang berwenang.
            </p>
            <ul className="list-disc space-y-1 pl-4">
              <li>Gunakan password yang kuat dan ganti secara berkala.</li>
              <li>
                Jangan membagikan file konfigurasi (.env) ke luar tim pengembang / pengelola
                sistem.
              </li>
              <li>
                Jika ada pergantian admin, perbarui kredensial dan hapus akses yang tidak
                diperlukan.
              </li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Workflow disarankan</CardTitle>
            <CardDescription>Urutan kerja harian admin konten.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 pt-0 text-xs text-[#4b5563]">
            <ol className="list-decimal space-y-1 pl-4">
              <li>Cek pendaftar baru di menu PPDB dan unduh laporan bila diperlukan.</li>
              <li>Perbarui News & Agenda untuk informasi kegiatan terbaru.</li>
              <li>
                Setelah melakukan perubahan, tinjau landing page publik untuk memastikan
                tampilan sudah sesuai.
              </li>
            </ol>
          </CardContent>
        </Card>
      </section>

      <section className="rounded-2xl border border-[#e5e3da] bg-white p-6 text-xs text-[#4b5563]">
        <h2 className="text-sm font-semibold text-[#0f172a]">Bantuan & pengembangan lanjutan</h2>
        <p className="mt-2">
          Jika Anda membutuhkan penyesuaian lebih lanjut (misalnya integrasi dengan sistem
          lain, penambahan role admin, atau otomatisasi laporan), diskusikan dengan tim
          pengembang untuk merencanakan perubahan pada aplikasi ini.
        </p>
        <ul className="mt-3 list-disc space-y-1 pl-4">
          <li>
            Dokumentasikan setiap perubahan pengaturan dan alur kerja agar mudah diikuti oleh
            admin baru.
          </li>
          <li>
            Pastikan jadwal backup basis data dan file penting sudah diatur di lingkungan
            server.
          </li>
        </ul>
      </section>
    </div>
  );
}

