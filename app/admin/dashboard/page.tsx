"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

type NewsItem = {
  id: string;
  title: string;
  category: string;
  dateLabel: string;
  excerpt: string;
  image?: string;
  cta?: { label: string; href: string };
};

type EventItem = { id: string; date: string; title: string; location: string };
type PpdbCounts = {
  total: number;
  SMP: number;
  SMA: number;
  SMK: number;
  calonSiswa: number;
  siswaBaru: number;
};
type PpdbDraftForTrend = {
  createdAt: string;
  targetSchool: "SMP" | "SMA" | "SMK";
};
type PpdbTrendPoint = { dateLabel: string; SMP: number; SMA: number; SMK: number };

export default function AdminDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [ppdbCounts, setPpdbCounts] = useState<PpdbCounts | null>(null);
  const [ppdbDrafts, setPpdbDrafts] = useState<PpdbDraftForTrend[]>([]);

  useEffect(() => {
    const verify = async () => {
      const session = await fetch("/api/admin/session", { credentials: "include" });
      if (!session.ok) {
        router.push("/admin");
        return;
      }
      await Promise.all([loadNews(), loadEvents(), loadPpdbCounts()]);
      setLoading(false);
    };
    void verify();
  }, [router]);

  const loadNews = async () => {
    const res = await fetch("/api/admin/news", { credentials: "include" });
    if (res.ok) {
      const data = (await res.json()) as { news: NewsItem[] };
      setNews(data.news);
    }
  };

  const loadEvents = async () => {
    const res = await fetch("/api/admin/events", { credentials: "include" });
    if (res.ok) {
      const data = (await res.json()) as { events: EventItem[] };
      setEvents(data.events);
    }
  };

  const loadPpdbCounts = async () => {
    const res = await fetch("/api/admin/ppdb", { credentials: "include" });
    if (res.ok) {
      const data = (await res.json()) as {
        counts: PpdbCounts;
        drafts: PpdbDraftForTrend[];
      };
      setPpdbCounts(data.counts);
      setPpdbDrafts(
        data.drafts.map((d) => ({
          createdAt: d.createdAt,
          targetSchool: d.targetSchool,
        }))
      );
    }
  };

  const ppdbTrend: PpdbTrendPoint[] = useMemo(() => {
    if (!ppdbDrafts.length) return [];
    const perDay = new Map<string, { SMP: number; SMA: number; SMK: number }>();

    for (const draft of ppdbDrafts) {
      const date = new Date(draft.createdAt);
      const key = date.toISOString().slice(0, 10); // YYYY-MM-DD
      const entry = perDay.get(key) ?? { SMP: 0, SMA: 0, SMK: 0 };
      if (draft.targetSchool === "SMP") entry.SMP += 1;
      if (draft.targetSchool === "SMA") entry.SMA += 1;
      if (draft.targetSchool === "SMK") entry.SMK += 1;
      perDay.set(key, entry);
    }

    const sortedKeys = Array.from(perDay.keys()).sort();
    const lastKeys = sortedKeys.slice(-6); // hingga 6 titik data terakhir

    return lastKeys.map((key) => {
      const [year, month, day] = key.split("-");
      const label = new Date(
        Number(year),
        Number(month) - 1,
        Number(day)
      ).toLocaleDateString("id-ID", {
        month: "short",
        day: "2-digit",
      });
      const entry = perDay.get(key)!;
      return { dateLabel: label, SMP: entry.SMP, SMA: entry.SMA, SMK: entry.SMK };
    });
  }, [ppdbDrafts]);

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center text-sm text-[#6b7280]">
        <p className="text-sm text-[#6b7280]">Memuat dashboard...</p>
      </div>
    );
  }

  return (
    <>
      <section id="overview" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#0f1b61]">Ringkasan konten</h1>
            <p className="text-sm text-[#4b5563]">
              Kelola berita, agenda, dan informasi PPDB yang tampil di landing page.
            </p>
          </div>
          
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">News aktif</CardTitle>
              <CardDescription>Jumlah berita di halaman utama.</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-3xl font-semibold text-[#0f172a]">{news.length}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Agenda terjadwal</CardTitle>
              <CardDescription>Event yang tampil di landing.</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-3xl font-semibold text-[#0f172a]">{events.length}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">PPDB total</CardTitle>
              <CardDescription>Semua pendaftar PPDB tahun ini.</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-3xl font-semibold text-[#0f172a]">
                {ppdbCounts?.total ?? 0}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Calon siswa</CardTitle>
              <CardDescription>Semua pendaftar yang sudah dikonfirmasi.</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-3xl font-semibold text-[#0f172a]">
                {ppdbCounts?.calonSiswa ?? 0}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Siswa baru</CardTitle>
              <CardDescription>PPDB jalur siswa baru yang sudah dikonfirmasi.</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-3xl font-semibold text-[#0f172a]">
                {ppdbCounts?.siswaBaru ?? 0}
              </p>
            </CardContent>
          </Card>
        </div>

        {ppdbTrend.length > 0 && (
          <div className="mt-2">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Tren PPDB per jenjang</CardTitle>
                <CardDescription>
                  Jumlah pendaftaran PPDB berdasarkan jenjang sekolah dalam beberapa
                  hari terakhir.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-2">
                <PpdbTrendChart data={ppdbTrend} />
              </CardContent>
            </Card>
          </div>
        )}
      </section>
    </>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm text-[#0f172a]">{label}</Label>
      {children}
    </div>
  );
}

function PpdbTrendChart({ data }: { data: PpdbTrendPoint[] }) {
  const width = 260;
  const height = 140;
  const paddingX = 24;
  const paddingTop = 16;
  const paddingBottom = 26;

  if (!data.length) return null;

  const maxValue = Math.max(
    ...data.map((d) => Math.max(d.SMP, d.SMA, d.SMK)),
    1
  );
  const innerWidth = width - paddingX * 2;
  const innerHeight = height - paddingTop - paddingBottom;
  const stepX = data.length > 1 ? innerWidth / (data.length - 1) : 0;

  const buildSeries = (key: "SMP" | "SMA" | "SMK") =>
    data.map((d, idx) => {
      const value = d[key];
      const x = paddingX + stepX * idx;
      const y =
        paddingTop + innerHeight - (value / maxValue) * innerHeight;
      return { x, y };
    });

  const seriesSMP = buildSeries("SMP");
  const seriesSMA = buildSeries("SMA");
  const seriesSMK = buildSeries("SMK");

  const points = (series: { x: number; y: number }[]) =>
    series.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <div className="space-y-2">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-32 w-full"
        aria-hidden="true"
      >
        {/* Axis lines */}
        <line
          x1={paddingX}
          y1={height - paddingBottom}
          x2={width - paddingX}
          y2={height - paddingBottom}
          stroke="#e5e7eb"
          strokeWidth={1}
        />

        {/* SMA - oranye */}
        <polyline
          points={points(seriesSMA)}
          fill="none"
          stroke="#f97316"
          strokeWidth={2}
        />
        {seriesSMA.map((p, idx) => (
          <circle key={`sma-${idx}`} cx={p.x} cy={p.y} r={3} fill="#f97316" />
        ))}

        {/* SMK - biru donker */}
        <polyline
          points={points(seriesSMK)}
          fill="none"
          stroke="#0f1b61"
          strokeWidth={2}
        />
        {seriesSMK.map((p, idx) => (
          <circle key={`smk-${idx}`} cx={p.x} cy={p.y} r={3} fill="#0f1b61" />
        ))}

        {/* SMP - kuning */}
        <polyline
          points={points(seriesSMP)}
          fill="none"
          stroke="#facc15"
          strokeWidth={2}
        />
        {seriesSMP.map((p, idx) => (
          <circle key={`smp-${idx}`} cx={p.x} cy={p.y} r={3} fill="#facc15" />
        ))}
      </svg>

      <div className="flex items-center justify-between text-[10px] text-[#6b7280]">
        <div className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-[#f97316]" />
          <span>SMA</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-[#0f1b61]" />
          <span>SMK</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-[#facc15]" />
          <span>SMP</span>
        </div>
        <div className="flex gap-2">
          {data.map((d) => (
            <span key={d.dateLabel}>{d.dateLabel}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
