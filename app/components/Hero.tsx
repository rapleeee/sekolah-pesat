import { Button } from "@/components/ui/button";

import { Container } from "./Container";
import { HeroGallery } from "./HeroGallery";

export function Hero() {
  return (
    <section className="pb-20 pt-10">
      <Container className="grid gap-12 md:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] md:items-center">
        <div className="space-y-8">
          <div className="space-y-4">
            <p className="text-sm font-semibold uppercase tracking-wider text-[#d58b0c]">
              Berawal dari masjid, berakhir di masjid
            </p>
            <h1 className="text-4xl font-black leading-tight text-neutral-900 md:text-5xl">
              Sekolah Umum
              <br />
              Berbasis Keagamaan
            </h1>
            <p className="text-base text-neutral-600 md:text-lg">
              Sekolah Pesat menghadirkan pendidikan umum yang berpadu dengan
              pengembangan talenta, teknologi, dan pembelajaran modern dengan
              pondasi nilai keagamaan yang kuat.
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            <Button asChild>
              <a href="/ppdb">Daftar Sekarang</a>
            </Button>
            <Button variant="outline" asChild>
              <a href="/ppdb#informasi">Informasi PPDB</a>
            </Button>
          </div>
        </div>
        <HeroGallery />
      </Container>
    </section>
  );
}
