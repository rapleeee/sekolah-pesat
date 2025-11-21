"use client";

import { useMemo, useState } from "react";

import type { CmsEventItem } from "@/lib/cms-store";
import { Button } from "@/components/ui/button";

type CalendarData = {
  month: number;
  year: number;
  days: Array<number | null>;
  label: string;
};

type CalendarCardProps = {
  initialYear: number;
  initialMonth: number;
  events: CmsEventItem[];
};

export function CalendarCard({ initialYear, initialMonth, events }: CalendarCardProps) {
  const [referenceDate, setReferenceDate] = useState(
    () => new Date(initialYear, initialMonth, 1)
  );

  const { calendar, eventsForMonth, eventDays } = useMemo(() => {
    const calendar = buildCalendar(referenceDate);
    const eventsForMonth = events.filter((event) =>
      isSameMonth(event.date, calendar.year, calendar.month)
    );
    const eventDays = new Set(
      eventsForMonth.map((event) => new Date(event.date).getDate())
    );
    return { calendar, eventsForMonth, eventDays };
  }, [referenceDate, events]);

  const changeMonth = (delta: number) => {
    setReferenceDate((prev) => {
      const year = prev.getFullYear();
      const month = prev.getMonth();
      return new Date(year, month + delta, 1);
    });
  };

  return (
    <div className="flex h-full flex-col gap-4 rounded-3xl border border-[#e5e3da] bg-white p-6 shadow-[0_20px_70px_rgba(0,0,0,0.1)]">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6b7280]">
            Calendar
          </p>
          <p className="text-xl font-bold text-[#0f172a]">{calendar.label}</p>
          <p className="text-sm text-[#4b5563]">
            Lihat agenda Pesat per bulan.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Bulan sebelumnya"
            onClick={() => changeMonth(-1)}
          >
            ‹
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Bulan berikutnya"
            onClick={() => changeMonth(1)}
          >
            ›
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-3 text-center text-xs font-semibold text-[#4b5563]">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, idx) => (
          <span key={`${d}-${idx}`} className="py-1 text-[#9ca3af]">
            {d}
          </span>
        ))}
        {calendar.days.map((day, idx) => {
          if (!day) return <span key={idx} />;
          const hasEvent = eventDays.has(day);
          return (
            <span
              key={idx}
              className={`flex h-10 w-10 items-center justify-center rounded-xl text-sm font-semibold ${
                hasEvent
                  ? "bg-[#f5a400] text-white shadow-[0_10px_30px_rgba(245,164,0,0.35)]"
                  : "bg-[#f8f8f4] text-[#0f172a] border border-[#e5e3da]"
              }`}
            >
              {day}
            </span>
          );
        })}
      </div>
      <div className="space-y-2">
        {eventsForMonth.slice(0, 3).map((event) => (
          <div
            key={event.id}
            className="rounded-2xl border border-[#e5e3da] bg-[#f8f8f4] px-3 py-2 text-sm"
          >
            <p className="text-[#0f172a]">{event.title}</p>
            <p className="text-[11px] text-[#6b7280]">
              {formatDateLabel(event.date)} · {event.location}
            </p>
          </div>
        ))}
        {eventsForMonth.length === 0 && (
          <p className="text-xs text-[#6b7280]">
            Belum ada agenda di bulan ini.
          </p>
        )}
      </div>
      <a
        href="/ppdb#informasi"
        className="mt-auto inline-flex items-center justify-center rounded-full bg-[#f5a400] px-4 py-2 text-sm font-semibold text-white shadow-[0_15px_40px_rgba(245,164,0,0.35)] transition hover:-translate-y-px"
      >
        Lihat Agenda Lengkap
      </a>
    </div>
  );
}

function buildCalendar(reference: Date): CalendarData {
  const month = reference.getMonth();
  const year = reference.getFullYear();
  const firstDay = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();

  const days: Array<number | null> = [];
  for (let i = 0; i < firstDay; i++) days.push(null);
  for (let d = 1; d <= totalDays; d++) days.push(d);

  const label = reference.toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });
  return { month, year, days, label };
}

function isSameMonth(date: string, year: number, month: number) {
  const dt = new Date(date);
  return dt.getFullYear() === year && dt.getMonth() === month;
}

function formatDateLabel(date: string) {
  return new Date(date).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
  });
}

