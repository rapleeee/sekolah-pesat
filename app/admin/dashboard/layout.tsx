"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import Link from "next/link";

import { Button } from "@/components/ui/button";

const adminNavItems = [
  { label: "Ringkasan", href: "/admin/dashboard" },
  { label: "News", href: "/admin/dashboard/news" },
  { label: "Agenda", href: "/admin/dashboard/events" },
  { label: "PPDB", href: "/admin/dashboard/ppdb" },
  { label: "Pengaturan", href: "/admin/dashboard/settings" },
];

export default function AdminDashboardLayout({ children }: { children: ReactNode }) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-[#f8f8f4] text-[#0f172a]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-[#e5e3da] bg-white/90 px-4 py-6 md:flex md:flex-col">
        <Link href="/admin/dashboard" className="flex items-center gap-3 px-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0f1b61] text-sm font-bold text-white">
            SP
          </div>
          <div>
            <p className="text-sm font-semibold text-[#0f1b61]">Sekolah Pesat</p>
            <p className="text-xs text-[#6b7280]">Admin Dashboard</p>
          </div>
        </Link>

        <nav className="mt-8 space-y-1 text-sm">
          {adminNavItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="block rounded-xl px-3 py-2 text-[#4b5563] hover:bg-[#f8f8f4] hover:text-[#0f172a]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="mt-auto space-y-3 px-2 text-xs text-[#4b5563]">
          <div className="rounded-xl bg-[#f8f8f4] p-3">
            <p className="font-semibold text-[#0f172a]">Akses admin</p>
            <p>Gunakan akun admin yang sudah Anda atur.</p>
          </div>
          <form action="/api/admin/logout" method="POST" className="w-full">
            <Button
              type="submit"
              variant="outline"
              size="sm"
              className="w-full justify-center"
            >
              Keluar
            </Button>
          </form>
        </div>
      </aside>

      <div className="flex min-h-screen flex-1 flex-col md:pl-64">
        <header className="fixed inset-x-0 top-0 z-20 border-b border-[#e5e3da] bg-white/80 px-4 py-3 backdrop-blur md:left-64">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="md:hidden"
                onClick={() => setMobileNavOpen(true)}
                aria-label="Buka menu admin"
              >
                <span className="flex h-3 w-4 flex-col justify-between">
                  <span className="h-0.5 w-full rounded-full bg-[#0f172a]" />
                  <span className="h-0.5 w-full rounded-full bg-[#0f172a]" />
                  <span className="h-0.5 w-full rounded-full bg-[#0f172a]" />
                </span>
              </Button>
              <div className="space-y-0.5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#d58b0c]">
                  Admin CMS
                </p>
                <p className="text-sm font-semibold text-[#0f172a]">Dashboard Sekolah Pesat</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <nav className="hidden items-center gap-2 text-xs text-[#4b5563] md:flex">
                {adminNavItems.slice(0, 3).map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="rounded-full px-3 py-1 hover:bg-[#f8f8f4]"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
              <Button variant="outline" size="sm" asChild>
                <Link href="/">Lihat landing</Link>
              </Button>
            </div>
          </div>
        </header>

        {/* Mobile sidebar / drawer */}
        <div
          className={`fixed inset-0 z-40 bg-black/40 transition-opacity md:hidden ${
            mobileNavOpen ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
          onClick={() => setMobileNavOpen(false)}
        >
          <div
            className={`absolute inset-y-0 left-0 w-64 transform border-r border-[#e5e3da] bg-white/95 px-4 py-6 shadow-xl transition-transform ${
              mobileNavOpen ? "translate-x-0" : "-translate-x-full"
            }`}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 px-1">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0f1b61] text-sm font-bold text-white">
                  SP
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#0f1b61]">Sekolah Pesat</p>
                  <p className="text-xs text-[#6b7280]">Admin Dashboard</p>
                </div>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Tutup menu admin"
              >
                <span className="flex h-3 w-3 items-center justify-center">
                  <span className="absolute h-0.5 w-3 rotate-45 rounded-full bg-[#0f172a]" />
                  <span className="absolute h-0.5 w-3 -rotate-45 rounded-full bg-[#0f172a]" />
                </span>
              </Button>
            </div>

            <nav className="mt-6 space-y-1 text-sm">
              {adminNavItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="block rounded-xl px-3 py-2 text-[#4b5563] hover:bg-[#f8f8f4] hover:text-[#0f172a]"
                  onClick={() => setMobileNavOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="mt-auto space-y-3 px-1 pt-6 text-xs text-[#4b5563]">
              <div className="rounded-xl bg-[#f8f8f4] p-3">
                <p className="font-semibold text-[#0f172a]">Akses admin</p>
                <p>Gunakan akun admin yang sudah Anda atur.</p>
              </div>
              <form action="/api/admin/logout" method="POST" className="w-full">
                <Button
                  type="submit"
                  variant="outline"
                  size="sm"
                  className="w-full justify-center"
                >
                  Keluar
                </Button>
              </form>
            </div>
          </div>
        </div>

        <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col space-y-8 px-4 pb-10 pt-24">
          {children}
        </main>
      </div>
    </div>
  );
}
