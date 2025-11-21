"use client";

import Swal from "sweetalert2";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type EventItem = { id: string; date: string; title: string; location: string };

export default function EventsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);

  useEffect(() => {
    const verify = async () => {
      const session = await fetch("/api/admin/session", { credentials: "include" });
      if (!session.ok) {
        router.push("/admin");
        return;
      }
      await loadEvents();
      setLoading(false);
    };
    void verify();
  }, [router]);

  const loadEvents = async () => {
    const res = await fetch("/api/admin/events", { credentials: "include" });
    if (res.ok) {
      const data = (await res.json()) as { events: EventItem[] };
      setEvents(data.events);
    }
  };

  const handleAddEvent = async (formData: FormData) => {
    setError(null);
    const payload = {
      title: formData.get("eventTitle")?.toString() ?? "",
      date: formData.get("eventDate")?.toString() ?? "",
      location: formData.get("eventLocation")?.toString() ?? "",
    };
    const res = await fetch("/api/admin/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const data = (await res.json()) as { error?: string };
      setError(data.error ?? "Gagal menambah agenda");
      return;
    }
    await loadEvents();
  };

  const handleDeleteEvent = async (id: string) => {
    const result = await Swal.fire({
      title: "Hapus agenda?",
      text: "Tindakan ini tidak bisa dibatalkan.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Ya, hapus",
      cancelButtonText: "Batal",
      confirmButtonColor: "#ef4444",
    });
    if (!result.isConfirmed) return;

    await fetch(`/api/admin/events/${id}`, { method: "DELETE", credentials: "include" });
    await loadEvents();
    if (editingEvent?.id === id) setEditingEvent(null);
    void Swal.fire({
      title: "Terhapus",
      text: "Agenda berhasil dihapus.",
      icon: "success",
      timer: 1500,
      showConfirmButton: false,
    });
  };

  const handleUpdateEvent = async (id: string, formData: FormData) => {
    setError(null);
    const payload = {
      title: formData.get("eventTitle")?.toString() ?? "",
      date: formData.get("eventDate")?.toString() ?? "",
      location: formData.get("eventLocation")?.toString() ?? "",
    };
    const res = await fetch(`/api/admin/events/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const data = (await res.json()) as { error?: string };
      setError(data.error ?? "Gagal mengubah agenda");
      return;
    }
    setEditingEvent(null);
    await loadEvents();
  };

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center text-sm text-[#6b7280]">
        <p>Memuat agenda...</p>
      </div>
    );
  }

  return (
    <>
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#0f1b61]">Agenda & kegiatan</h1>
            <p className="text-sm text-[#4b5563]">
              Kelola jadwal kegiatan seperti penerimaan siswa baru, seminar, dan lainnya.
            </p>
          </div>
          <div className="rounded-full bg-[#f8f8f4] px-4 py-2 text-xs text-[#6b7280]">
            Total agenda: <span className="font-semibold text-[#0f172a]">{events.length}</span>
          </div>
        </div>
      </section>

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      {/* Card form tambah agenda - selaras dengan News form card */}
      <section className="rounded-2xl border border-[#e5e3da] bg-white p-6 shadow-sm">
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[#0f172a]">Tambah Agenda</h2>
              <p className="text-xs text-[#6b7280]">
                Lengkapi judul, tanggal, dan lokasi kegiatan.
              </p>
            </div>
          </div>

          <form
            className="space-y-3"
            onSubmit={async (e) => {
              e.preventDefault();
              await handleAddEvent(new FormData(e.currentTarget));
              e.currentTarget.reset();
            }}
          >
            <Field label="Judul Agenda">
              <Input name="eventTitle" required />
            </Field>
            <Field label="Tanggal">
              <Input name="eventDate" type="date" required />
            </Field>
            <Field label="Lokasi">
              <Input name="eventLocation" required />
            </Field>
            <Button type="submit">Simpan Agenda</Button>
          </form>
        </div>
      </section>

      {/* Card list agenda - selaras dengan News list card */}
      <section className="rounded-2xl border border-[#e5e3da] bg-white p-6 shadow-sm">
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-[#0f172a]">Agenda terbaru</h3>
          <div className="space-y-2 text-sm">
            {events.map((event) => (
              <div
                key={event.id}
                className="flex flex-col gap-2 rounded-2xl border border-[#e5e3da] bg-[#f8f8f4] px-3 py-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[#0f172a]">{event.title}</p>
                    <p className="text-xs text-[#6b7280]">
                      {event.date} · {event.location}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setEditingEvent(event)}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => void handleDeleteEvent(event.id)}
                    >
                      Hapus
                    </Button>
                  </div>
                </div>
                {editingEvent?.id === event.id && (
                  <form
                    className="space-y-2 rounded-xl border border-dashed border-[#e5e3da] bg-white p-3 text-xs"
                    onSubmit={async (e) => {
                      e.preventDefault();
                      await handleUpdateEvent(event.id, new FormData(e.currentTarget));
                    }}
                  >
                    <Field label="Judul Agenda">
                      <Input name="eventTitle" defaultValue={event.title} required />
                    </Field>
                    <Field label="Tanggal">
                      <Input
                        name="eventDate"
                        type="date"
                        defaultValue={event.date}
                        required
                      />
                    </Field>
                    <Field label="Lokasi">
                      <Input
                        name="eventLocation"
                        defaultValue={event.location}
                        required
                      />
                    </Field>
                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditingEvent(null)}
                      >
                        Batal
                      </Button>
                      <Button type="submit" size="sm">
                        Simpan perubahan
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            ))}
            {events.length === 0 && <p className="text-xs text-[#6b7280]">Belum ada agenda.</p>}
          </div>
        </div>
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
