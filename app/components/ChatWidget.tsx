"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  createdAt: number;
};

const STORAGE_KEY = "pesat-chat-history";

const QUICK_QUESTIONS = [
  "Apa fasilitas unggulan Pesat?",
  "Bagaimana kurikulum dan school culture Pesat?",
  "Bagaimana prosedur daftar PPDB?",
  "Apakah ada asrama atau program beasiswa?",
];

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    if (typeof window === "undefined") return [];
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved) as ChatMessage[];
    return [
      {
        role: "assistant",
        content:
          "Hai! Saya Asisten Pesat. Tanya fasilitas, kurikulum, budaya sekolah, atau info PPDB. Silakan mulai.",
        createdAt: Date.now(),
      },
    ];
  });
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const unmountedRef = useRef(false);

  useEffect(() => {
    return () => {
      unmountedRef.current = true;
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, isOpen]);

  const lastExchangeTime = useMemo(() => {
    const latest = messages[messages.length - 1];
    if (!latest) return "";
    return new Date(latest.createdAt).toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }, [messages]);

  const sendMessage = async () => {
    const trimmed = input.trim();
    if (!trimmed) return;

    const nextMessages: ChatMessage[] = [
      ...messages,
      { role: "user", content: trimmed, createdAt: Date.now() },
    ];

    setMessages(nextMessages);
    setInput("");
    setIsSending(true);

    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages }),
      });

      const data = (await response.json()) as { reply?: string; error?: string };
      const reply =
        data.reply ??
        "Maaf, saya sedang sulit dihubungi. Silakan coba lagi atau hubungi Humas Pesat di 0812-3456-5678.";

      animateAssistantMessage(reply);
    } catch (error) {
      console.error("Failed to send message", error);
      animateAssistantMessage(
        "Jaringan sedang sibuk. Coba lagi nanti atau klik tombol Humas di bawah."
      );
    } finally {
      setIsSending(false);
    }
  };

  const animateAssistantMessage = (text: string) => {
    const createdAt = Date.now();
    setMessages((prev) => [...prev, { role: "assistant", content: "", createdAt }]);

    let index = 0;
    const step = Math.max(1, Math.ceil(text.length / 80));
    const timer = setInterval(() => {
      if (unmountedRef.current) {
        clearInterval(timer);
        return;
      }
      index = Math.min(text.length, index + step);
      setMessages((prev) => {
        const next = [...prev];
        const targetIndex = next.findIndex(
          (m) => m.role === "assistant" && m.createdAt === createdAt
        );
        if (targetIndex === -1) return prev;
        next[targetIndex] = { ...next[targetIndex], content: text.slice(0, index) };
        return next;
      });
      if (index >= text.length) {
        clearInterval(timer);
      }
    }, 18);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isSending) {
      void sendMessage();
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#1f2937] text-white shadow-[0_20px_50px_rgba(0,0,0,0.25)] transition hover:scale-105 hover:bg-[#111827] focus:outline-none focus:ring-2 focus:ring-[#fbbf24] sm:bottom-8 sm:right-8"
        aria-label="Buka chat Asisten Pesat"
      >
        <PhoneIcon />
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-end bg-black/20 backdrop-blur-[2px] p-3 sm:items-end sm:justify-end sm:p-8">
          <div
            className="absolute inset-0"
            role="button"
            aria-label="Tutup chat"
            onClick={() => setIsOpen(false)}
          />
          <div className="relative z-10 flex max-h-[85vh] w-full max-w-sm flex-col overflow-hidden overflow-y-auto rounded-3xl border border-neutral-200 bg-white shadow-[0_30px_100px_rgba(15,23,42,0.25)] sm:max-w-md min-h-0">
            <header className="flex items-start justify-between gap-3 bg-linear-to-r from-[#fff2cc] via-[#fffaf0] to-white px-5 py-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#b37400]">
                  Asisten Pesat
                </p>
                <h3 className="text-lg font-bold text-neutral-900">Layanan Tanya Sekolah</h3>
                <p className="text-xs text-neutral-600">
                  Jawaban cepat seputar fasilitas, kurikulum, PPDB, & budaya sekolah.
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={() => setIsOpen(false)}>
                Tutup
              </Button>
            </header>

            <div className="flex flex-col gap-3 px-4 pt-3">
              <div className="flex flex-wrap gap-2">
                {QUICK_QUESTIONS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setInput(item)}
                    className="rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-xs font-semibold text-neutral-700 transition hover:-translate-y-px hover:border-neutral-300"
                  >
                    {item}
                  </button>
                ))}
              </div>
              <div className="text-[11px] text-neutral-500">
                Terakhir dibalas {lastExchangeTime || "baru saja"} · Riwayat disimpan di perangkatmu.
              </div>
            </div>

            <div
              ref={scrollRef}
              className="mt-3 flex-1 min-h-[200px] max-h-[55vh] overflow-y-auto px-4 pb-4"
            >
              <div className="space-y-3">
                {messages.map((message, idx) => (
                  <ChatBubble key={idx} message={message} />
                ))}
                {isSending && (
                  <div className="flex items-center gap-2 rounded-2xl bg-neutral-50 px-4 py-3 text-sm text-neutral-600">
                    <div className="flex gap-1">
                      <Dot /> <Dot delay={160} /> <Dot delay={320} />
                    </div>
                    Asisten sedang menyusun jawaban...
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2 border-t border-neutral-100 bg-white px-4 py-4">
              <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                <Textarea
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault();
                      if (!isSending) void sendMessage();
                    }
                  }}
                  placeholder="Tulis pertanyaanmu di sini... (Enter untuk kirim, Shift+Enter untuk baris baru)"
                  rows={3}
                  className="resize-none"
                  disabled={isSending}
                />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    className="text-xs"
                    asChild
                  >
                    <a href="https://wa.me/62812345678" target="_blank" rel="noreferrer">
                      Hubungi Humas Pesat
                    </a>
                  </Button>
                  <Button type="submit" disabled={isSending || !input.trim()}>
                    {isSending ? "Mengirim..." : "Kirim Pesan"}
                  </Button>
                </div>
              </form>
              <p className="text-[11px] text-neutral-500">
                Respons AI berbasis panduan sekolah Pesat. Jika jawaban kurang tepat, lanjutkan ke Humas.
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function ChatBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";
  return (
    <div className={cn("flex w-full", isUser ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[85%] rounded-2xl px-4 py-3 text-sm shadow-sm",
          isUser
            ? "bg-[#111827] text-white"
            : "bg-neutral-50 text-neutral-800 border border-neutral-100"
        )}
      >
        <p className="leading-relaxed">{message.content}</p>
      </div>
    </div>
  );
}

function PhoneIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-6 w-6"
    >
      <path d="M2 6.5A4.5 4.5 0 0 1 6.5 2h1A2.5 2.5 0 0 1 10 4.5v2A2.5 2.5 0 0 1 7.5 9H7a.5.5 0 0 0-.48.36 11.03 11.03 0 0 0 5.12 6.12.5.5 0 0 0 .52-.04l1.45-1a2.5 2.5 0 0 1 2.95.08l1.74 1.36a2.5 2.5 0 0 1 .4 3.55l-.92 1.12a2.5 2.5 0 0 1-3.17.6C8.8 18.53 2 12.38 2 6.5Z" />
    </svg>
  );
}

function Dot({ delay = 0 }: { delay?: number }) {
  return (
    <span
      className={cn("h-2 w-2 rounded-full bg-neutral-400 animate-pulse")}
      style={{ animationDelay: `${delay}ms` }}
    />
  );
}
