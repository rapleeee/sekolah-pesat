import { Button } from "@/components/ui/button";
import { Container } from "./Container";

export function Footer() {
  return (
    <footer className="border-t border-[#e5e3da] bg-[#f1f0ea]">
      <Container className="grid gap-10 py-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#d58b0c]">
            Sekolah Pesat · Bogor
          </p>
          <h3 className="text-xl font-bold text-[#0f172a]">Sekolah Umum Berbasis Keagamaan</h3>
          <p className="text-sm text-[#374151]">
            Program SMP Rising Star · SMA School of Talent · SMK IT XPro dengan boarding nyaman,
            talenta kuat, dan karakter Pesat Method.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <a href="/ppdb">Daftar PPDB</a>
            </Button>
            <Button variant="outline" asChild>
              <a href="#news">Lihat News</a>
            </Button>
          </div>
        </div>

        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-[#0f172a]">Kontak</h4>
          <ul className="space-y-2 text-sm text-[#374151]">
            <li>Jl. Poras No. 7, Sindang Barang, Bogor Barat</li>
            <li>WA Humas: 0812-3456-5678</li>
            <li>Email: info@sekolahpesat.sch.id</li>
          </ul>
        </div>

        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-[#0f172a]">Tautan</h4>
          <ul className="space-y-2 text-sm text-[#374151]">
            <li>
              <a className="hover:text-[#d58b0c]" href="/ppdb">
                Informasi PPDB
              </a>
            </li>
            <li>
              <a className="hover:text-[#d58b0c]" href="#hero">
                Profil Sekolah
              </a>
            </li>
            <li>
              <a className="hover:text-[#d58b0c]" href="#news">
                News & Agenda
              </a>
            </li>
          </ul>
        </div>
      </Container>
      <div className="border-t border-[#e5e3da] bg-[#f8f8f4] py-4">
        <Container className="flex flex-col gap-2 text-xs text-[#6b7280] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Sekolah Pesat. All rights reserved.</p>
          <p>Berawal dari masjid, berakhir di masjid.</p>
        </Container>
      </div>
    </footer>
  );
}
