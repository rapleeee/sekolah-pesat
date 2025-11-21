import type { Metadata } from "next";
import "./globals.css";
import { ChatWidget } from "./components/ChatWidget";

export const metadata: Metadata = {
  title: {
    default: "Sekolah Pesat",
    template: "%s | Sekolah Pesat Bogor",
  },
  description:
    "Sekolah Pesat di Bogor menyelenggarakan pendidikan SMP, SMA, dan SMK berbasis keagamaan dengan boarding modern, penguatan karakter, talenta seni & olahraga, serta vokasi teknologi.",
  keywords: [
    "Sekolah Pesat",
    "Sekolah Islam Bogor",
    "SMP Pesat",
    "SMA Pesat",
    "SMK Pesat",
    "boarding school Bogor",
    "PPDB Pesat",
    "sekolah umum berbasis keagamaan",
  ],
  openGraph: {
    title: "Sekolah Pesat Bogor – SMP, SMA, SMK Berbasis Keagamaan",
    description:
      "Sekolah Pesat di Bogor dengan jenjang SMP, SMA, dan SMK berbasis keagamaan, fasilitas boarding modern, serta program talenta dan vokasi teknologi.",
    url: "/",
    siteName: "Sekolah Pesat",
    locale: "id_ID",
    type: "website",
    images: [
      {
        url: "/image/hero_image.png",
        width: 1200,
        height: 630,
        alt: "Kegiatan siswa di Sekolah Pesat Bogor",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Sekolah Pesat Bogor – SMP, SMA, SMK Berbasis Keagamaan",
    description:
      "Profil Sekolah Pesat di Bogor dengan pendidikan karakter, boarding modern, dan program talenta.",
    images: ["/image/hero_image.png"],
  },
  icons: {
    icon: "/image/logo_pesat.png",
    shortcut: "/image/logo_pesat.png",
    apple: "/image/logo_pesat.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@200..800&display=swap"
          rel="stylesheet"
        />
        <link rel="icon" href="/image/logo_pesat.png" type="image/png" />
        <link rel="shortcut icon" href="/image/logo_pesat.png" type="image/png" />
      </head>
      <body className="antialiased">
        {children}
        <ChatWidget />
      </body>
    </html>
  );
}
