import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "PPDB Sekolah Pesat Bogor 2026/2027 – Pendaftaran Online SMP, SMA, SMK",
  description:
    "Formulir PPDB online Sekolah Pesat Bogor tahun ajaran 2026/2027 untuk jenjang SMP, SMA, dan SMK berbasis keagamaan dengan boarding modern.",
};

export default function PpdbLayout({ children }: { children: React.ReactNode }) {
  return children;
}

