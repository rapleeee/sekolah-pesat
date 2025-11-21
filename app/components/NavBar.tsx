"use client";

import { useState } from "react";
import Link from "next/link";

import { Container } from "./Container";
import { Logo } from "./Logo";

const NAV_LINKS = [
  { label: "SMP Pesat", href: "#smp" },
  { label: "SMA Pesat", href: "#sma" },
  { label: "SMK Pesat", href: "#smk" },
  { label: "Tentang Pesat", href: "#tentang" },
  { label: "PPDB", href: "/ppdb" },
];

export function NavBar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-[#f5f3ee] shadow-sm">
      <Container className="flex items-center justify-between gap-4 py-3">
        <Link href="/">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-8 text-sm font-semibold uppercase tracking-tight text-neutral-900 md:flex">
          {NAV_LINKS.map((link) => (
            <Link key={link.label} href={link.href} className="hover:text-[#ffc32b]">
              {link.label}
            </Link>
          ))}
        </nav>
        <button
          type="button"
          aria-label="Toggle navigation"
          onClick={() => setOpen((prev) => !prev)}
          className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#e5e3da] bg-white text-neutral-900 shadow-sm transition hover:border-[#d58b0c] md:hidden"
        >
          {open ? <CloseIcon /> : <MenuIcon />}
        </button>
      </Container>
      {open && (
        <div className="md:hidden">
          <div className="border-t border-[#e5e3da] bg-white/95 backdrop-blur">
            <Container className="flex flex-col gap-3 py-4 text-sm font-semibold uppercase tracking-tight text-neutral-900">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="rounded-lg px-3 py-2 hover:bg-[#f5f3ee] hover:text-[#d58b0c]"
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
            </Container>
          </div>
        </div>
      )}
    </header>
  );
}

function MenuIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M6 6l12 12M18 6l-12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
