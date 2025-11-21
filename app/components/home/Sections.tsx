import Image from "next/image";

import { Button } from "@/components/ui/button";
import { lifeAtPesat, programHighlights } from "@/data/home-content";
import { readCmsContent } from "@/lib/cms-store";
import { Container } from "../Container";
import { CalendarCard } from "./CalendarCard";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-[#f8f8f4]">
      <Container className="relative grid gap-12 pb-16 pt-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
        <div className="space-y-6">
          <p className="text-sm font-semibold uppercase tracking-wider text-[#d58b0c]">
            Berawal dari masjid, berakhir di masjid
          </p>
          <div className="space-y-4">
            <h1 className="text-4xl font-black leading-tight text-[#0f1b61] md:text-5xl">
              Sekolah Pesat di Bogor
              <br />
              Umum Berbasis Keagamaan
            </h1>
            <p className="max-w-2xl text-lg text-neutral-700">
              Sekolah Pesat di Bogor menghadirkan pendidikan SMP, SMA, dan SMK berbasis keagamaan
              yang berpadu dengan pengembangan talenta, teknologi, dan pembelajaran modern
              berpondasi karakter Islami yang kuat.
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            <Button asChild>
              <a href="/ppdb">Daftar Sekolah Pesat</a>
            </Button>
            <Button variant="outline" asChild>
              <a href="#news">News & Agenda</a>
            </Button>
          </div>
        </div>
        <div className="relative">
          <div className="absolute -inset-6 rounded-[40px] bg-linear-to-br from-[#f5a400]/15 via-[#4f7cff]/10 to-transparent blur-3xl" />
          <div className="relative overflow-hidden ">
            <Image
              src="/image/hero_image.png"
              alt="Kegiatan siswa Pesat"
              width={900}
              height={640}
              className="h-full w-full object-cover"
              priority
            />
            <div className="absolute bottom-4 left-4 right-4 rounded-2xl bg-black/45 px-4 py-3 text-sm shadow-lg backdrop-blur">
              <p className="text-white/70">Program unggulan</p>
              <p className="text-sm font-semibold text-white">
                Asrama modern · Talenta seni & olahraga · Vokasi IT XPro · School RESPECT
              </p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

export function ProgramsSection() {
  return (
    <section className="bg-[#f8f8f4] py-16">
      <Container className="space-y-10">
        <HeaderBlock
          eyebrow="Program & Jenjang"
          title="Karakter kuat, talenta tajam, teknologi relevan"
          description="Kurikulum nasional dipadukan Pesat Method, pembiasaan ibadah, CIS (RESPECT) dan dukungan orang tua untuk menghadirkan lulusan siap studi lanjut, industri, dan wirausaha."
        />
        <div className="grid gap-6 md:grid-cols-3">
          {programHighlights.map((program) => (
            <article
              key={program.name}
              className="flex h-full flex-col gap-4 rounded-3xl border border-[#e5e3da] bg-white p-6 shadow-[0_20px_60px_rgba(0,0,0,0.08)]"
            >
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#f5a400]">
                  {program.name}
                </p>
                <p className="text-lg font-semibold text-[#0f172a]">{program.description}</p>
              </div>
              <ul className="space-y-2 text-sm text-[#374151]">
                {program.bullets.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 rounded-full bg-[#f5a400]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function LifeSection() {
  return (
    <section className="bg-[#f1f0ea] py-16">
      <Container className="space-y-8">
        <HeaderBlock
          eyebrow="Life at Pesat"
          title="Boarding nyaman, budaya kolaboratif"
          description={null}
        />
        <div className="grid gap-4 md:grid-cols-2">
          {lifeAtPesat.map((item) => (
            <div
              key={item.title}
              className="rounded-3xl border border-[#e5e3da] bg-linear-to-br from-white via-[#f8f8f4] to-[#f1f0ea] p-5 shadow-[0_20px_60px_rgba(0,0,0,0.09)]"
            >
              <p className="text-sm font-semibold text-[#0f172a]">{item.title}</p>
              <p className="mt-2 text-sm text-[#374151]">{item.detail}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

export async function NewsSection() {
  const { news, events } = await readCmsContent();
  const today = new Date();

  return (
    <section id="news" className="bg-[#f8f8f4] pb-20 pt-6">
      <Container className="space-y-8">
        <HeaderBlock
          eyebrow="News & Agenda"
          title="Kabar terbaru, agenda, dan prestasi siswa"
          description="Update resmi Sekolah Pesat: informasi PPDB terbaru, agenda kegiatan sekolah, prestasi talenta, dan kehidupan boarding di Bogor."
        />
        <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {news.slice(0, 3).map((item) => (
              <NewsCard key={item.id} item={item} />
            ))}
          </div>
          <CalendarCard
            initialYear={today.getFullYear()}
            initialMonth={today.getMonth()}
            events={events}
          />
        </div>
      </Container>
    </section>
  );
}

function HeaderBlock({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string | null;
}) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#f5a400]">{eyebrow}</p>
      <h2 className="text-3xl font-black text-[#0f1b61] md:text-4xl">{title}</h2>
      {description ? <p className="max-w-3xl text-base text-[#374151]">{description}</p> : null}
    </div>
  );
}

function NewsCard({
  item,
  className,
}: {
  item: Awaited<ReturnType<typeof readCmsContent>>["news"][number];
  className?: string;
}) {
  const position = item.imagePosition ?? "center";
  const objectPosition =
    position === "top" ? "center top" : position === "bottom" ? "center bottom" : "center center";

  return (
    <article
      className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-[#e5e3da] bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-[0_16px_40px_rgba(0,0,0,0.08)] ${className ?? ""}`}
    >
      {item.image && (
        <div className="relative aspect-video w-full">
          <Image
            src={item.image}
            alt={item.title}
            fill
            className="object-cover"
            style={{ objectPosition }}
            sizes="(min-width: 1024px) 50vw, 100vw"
            priority={false}
          />
        </div>
      )}
      <div className="flex flex-1 flex-col justify-between p-4 text-[#0f172a]">
        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#6b7280]">
            {item.category} · {item.dateLabel}
          </p>
          <h4 className="text-lg font-bold leading-snug sm:text-xl line-clamp-2">{item.title}</h4>
          <p className="text-sm text-[#374151] line-clamp-3">{item.excerpt}</p>
        </div>
        <div className="mt-4">
          <a
            href={item.cta?.href ?? "#"}
            className="inline-flex items-center gap-2 rounded-full bg-[#f5a400] px-4 py-2 text-sm font-semibold text-white shadow transition hover:-translate-y-px"
          >
            {item.cta?.label ?? "Baca selengkapnya"}
            <span aria-hidden>→</span>
          </a>
        </div>
      </div>
    </article>
  );
}
