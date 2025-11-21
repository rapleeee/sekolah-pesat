"use client";

import Image from "next/image";
import Swal from "sweetalert2";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

type NewsItem = {
  id: string;
  title: string;
  category: string;
  dateLabel: string;
  excerpt: string;
  image?: string;
  cta?: { label: string; href: string };
  imagePosition?: ImagePosition;
};

type ImagePosition = "top" | "center" | "bottom";

const CATEGORY_OPTIONS = [
  "Spiritual · SMP/SMA/SMK",
  "Kolaborasi Orang Tua",
  "Boarding",
  "Prestasi Talenta",
  "Vokasi",
  "Info",
];

const CTA_LABEL_OPTIONS = ["Baca selengkapnya", "Lihat detail", "Daftar PPDB"];

const IMAGE_POSITION_OPTIONS: { value: ImagePosition; label: string }[] = [
  { value: "top", label: "Bagian atas" },
  { value: "center", label: "Tengah" },
  { value: "bottom", label: "Bagian bawah" },
];

async function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error ?? new Error("Gagal membaca file"));
    reader.readAsDataURL(file);
  });
}

export default function NewsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [editingNews, setEditingNews] = useState<NewsItem | null>(null);
  const [createPreviewImage, setCreatePreviewImage] = useState<string | null>(null);
  const [createPreviewPosition, setCreatePreviewPosition] = useState<ImagePosition>("center");
  const [editingPreviewPosition, setEditingPreviewPosition] = useState<ImagePosition>("center");
  const createFileInputRef = useRef<HTMLInputElement | null>(null);
  const editFileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const verify = async () => {
      const session = await fetch("/api/admin/session", { credentials: "include" });
      if (!session.ok) {
        router.push("/admin");
        return;
      }
      await loadNews();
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

  const handleAddNews = async (formData: FormData) => {
    setError(null);
    const category = formData.get("category")?.toString() ?? "";
    const imagePosition =
      (formData.get("imagePosition")?.toString() as ImagePosition | null) ?? "center";
    const ctaLabel = formData.get("ctaLabel")?.toString() || CTA_LABEL_OPTIONS[0];
    const imageMode = formData.get("imageMode")?.toString() ?? "url";

    let image: string | undefined;
    if (imageMode === "file") {
      const file = formData.get("imageFile") as File | null;
      if (file && file.size > 0) {
        try {
          image = await fileToDataUrl(file);
        } catch {
          setError("Gagal membaca file gambar.");
          return;
        }
      }
    } else {
      const imageUrl = formData.get("imageUrl")?.toString().trim();
      image = imageUrl || undefined;
    }

    const payload = {
      title: formData.get("title")?.toString() ?? "",
      category,
      dateLabel: formData.get("dateLabel")?.toString() ?? "",
      excerpt: formData.get("excerpt")?.toString() ?? "",
      image,
      imagePosition,
      cta: formData.get("ctaHref")
        ? { label: ctaLabel, href: formData.get("ctaHref")!.toString() }
        : undefined,
    };
    const res = await fetch("/api/admin/news", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const data = (await res.json()) as { error?: string };
      setError(data.error ?? "Gagal menambah news");
      return;
    }
    await loadNews();
  };

  const handleDeleteNews = async (id: string) => {
    const result = await Swal.fire({
      title: "Hapus news?",
      text: "Tindakan ini tidak bisa dibatalkan.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Ya, hapus",
      cancelButtonText: "Batal",
      confirmButtonColor: "#ef4444",
    });
    if (!result.isConfirmed) return;

    await fetch(`/api/admin/news/${id}`, { method: "DELETE", credentials: "include" });
    await loadNews();
    if (editingNews?.id === id) setEditingNews(null);
    void Swal.fire({
      title: "Terhapus",
      text: "News berhasil dihapus.",
      icon: "success",
      timer: 1500,
      showConfirmButton: false,
    });
  };

  const handleUpdateNews = async (id: string, formData: FormData) => {
    setError(null);
    const category = formData.get("category")?.toString() ?? "";
    const imagePosition =
      (formData.get("imagePosition")?.toString() as ImagePosition | null) ?? "center";
    const ctaLabel = formData.get("ctaLabel")?.toString() || CTA_LABEL_OPTIONS[0];
    const imageMode = formData.get("imageMode")?.toString() ?? "url";

    let image: string | undefined;
    if (imageMode === "file") {
      const file = formData.get("imageFile") as File | null;
      if (file && file.size > 0) {
        try {
          image = await fileToDataUrl(file);
        } catch {
          setError("Gagal membaca file gambar.");
          return;
        }
      } else {
        image = formData.get("imageUrl")?.toString().trim() || undefined;
      }
    } else {
      image = formData.get("imageUrl")?.toString().trim() || undefined;
    }

    const payload = {
      title: formData.get("title")?.toString() ?? "",
      category,
      dateLabel: formData.get("dateLabel")?.toString() ?? "",
      excerpt: formData.get("excerpt")?.toString() ?? "",
      image,
      imagePosition,
      cta: formData.get("ctaHref")
        ? { label: ctaLabel, href: formData.get("ctaHref")!.toString() }
        : undefined,
    };
    const res = await fetch(`/api/admin/news/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const data = (await res.json()) as { error?: string };
      setError(data.error ?? "Gagal mengubah news");
      return;
    }
    setEditingNews(null);
    await loadNews();
  };

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center text-sm text-[#6b7280]">
        <p>Memuat data news...</p>
      </div>
    );
  }

  return (
    <>
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#0f1b61]">News & artikel</h1>
            <p className="text-sm text-[#4b5563]">
              Kelola berita dan artikel yang tampil di landing page.
            </p>
          </div>
          <div className="rounded-full bg-[#f8f8f4] px-4 py-2 text-xs text-[#6b7280]">
            Total news aktif: <span className="font-semibold text-[#0f172a]">{news.length}</span>
          </div>
        </div>
      </section>

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <section className="rounded-2xl border border-[#e5e3da] bg-white p-6 shadow-sm">
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[#0f172a]">Tambah News</h2>
              <p className="text-xs text-[#6b7280]">
                Lengkapi judul, kategori, tanggal, ringkasan, dan gambar.
              </p>
            </div>
          </div>
          <form
            className="space-y-3"
            onSubmit={async (e) => {
              e.preventDefault();
              await handleAddNews(new FormData(e.currentTarget));
              e.currentTarget.reset();
            }}
          >
            <div className="grid gap-3 md:grid-cols-2">
              <Field label="Judul">
                <Input name="title" required />
              </Field>
              <Field label="Kategori">
                <Select name="category" defaultValue="" required>
                  <option value="" disabled>
                    Pilih kategori
                  </option>
                  {CATEGORY_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Label Tanggal">
                <Input name="dateLabel" placeholder="Sep 2024 / Live / dll" required />
              </Field>
              <Field label="Gambar">
                <div className="space-y-2 text-xs">
                  <div className="flex gap-4">
                    <label className="flex items-center gap-1.5">
                      <input
                        type="radio"
                        name="imageMode"
                        value="url"
                        defaultChecked
                        className="h-3 w-3"
                      />
                      <span>URL gambar</span>
                    </label>
                    <label className="flex items-center gap-1.5">
                      <input
                        type="radio"
                        name="imageMode"
                        value="file"
                        className="h-3 w-3"
                      />
                      <span>Upload file</span>
                    </label>
                  </div>
                  <Input
                    name="imageUrl"
                    placeholder="https://..."
                    onChange={(e) =>
                      setCreatePreviewImage(e.target.value.trim() || null)
                    }
                  />
                  <div className="flex items-center gap-3">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => createFileInputRef.current?.click()}
                    >
                      Pilih file
                    </Button>
                    <span className="text-[11px] text-[#9ca3af]">
                      {createPreviewImage ? "File dipilih / URL terisi" : "Belum ada file dipilih"}
                    </span>
                  </div>
                  <Input
                    ref={createFileInputRef}
                    name="imageFile"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        try {
                          const dataUrl = await fileToDataUrl(file);
                          setCreatePreviewImage(dataUrl);
                        } catch {
                          setError("Gagal membaca file gambar.");
                        }
                      }
                    }}
                  />
                  <p className="text-[11px] text-[#9ca3af]">
                    Jika upload file, gambar akan disimpan sebagai data base64 di CMS.
                  </p>
                </div>
              </Field>
            </div>
            <Field label="Ringkasan">
              <Textarea name="excerpt" rows={3} required />
            </Field>
            <div className="grid gap-3 md:grid-cols-3">
              <Field label="CTA Label">
                <Select name="ctaLabel" defaultValue={CTA_LABEL_OPTIONS[0]}>
                  {CTA_LABEL_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="CTA Link">
                <Input name="ctaHref" placeholder="/ppdb atau https://..." />
              </Field>
              <Field label="Posisi crop">
                <Select
                  name="imagePosition"
                  defaultValue="center"
                  onChange={(e) =>
                    setCreatePreviewPosition(e.target.value as ImagePosition)
                  }
                >
                  {IMAGE_POSITION_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>

            {createPreviewImage && (
              <div className="space-y-2 rounded-xl border border-dashed border-[#e5e3da] bg-[#f8f8f4] p-3 text-xs">
                <p className="font-semibold text-[#0f172a]">Preview landing</p>
                <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-neutral-100">
                  <Image
                    src={createPreviewImage}
                    alt="Preview gambar news"
                    fill
                    className="object-cover"
                    style={{
                      objectPosition:
                        createPreviewPosition === "top"
                          ? "center top"
                          : createPreviewPosition === "bottom"
                            ? "center bottom"
                            : "center center",
                    }}
                  />
                </div>
              </div>
            )}

            <Button type="submit">Simpan News</Button>
          </form>
        </div>
      </section>

      <section className="rounded-2xl border border-[#e5e3da] bg-white p-6 shadow-sm">
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-[#0f172a]">News terbaru</h3>
          <div className="space-y-2 text-sm">
            {news.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-2 rounded-2xl border border-[#e5e3da] bg-[#f8f8f4] px-3 py-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#6b7280]">
                      {item.category} · {item.dateLabel}
                    </p>
                    <p className="text-sm font-semibold text-[#0f172a]">{item.title}</p>
                    <p className="text-xs text-[#6b7280] line-clamp-2">{item.excerpt}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditingNews(item);
                        setEditingPreviewPosition(
                          (item.imagePosition as ImagePosition) ?? "center"
                        );
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => void handleDeleteNews(item.id)}
                    >
                      Hapus
                    </Button>
                  </div>
                </div>
                {editingNews?.id === item.id && (
                  <form
                    className="space-y-2 rounded-xl border border-dashed border-[#e5e3da] bg-white p-3 text-xs"
                    onSubmit={async (e) => {
                      e.preventDefault();
                      await handleUpdateNews(item.id, new FormData(e.currentTarget));
                    }}
                  >
                    <div className="grid gap-2 md:grid-cols-2">
                      <Field label="Judul">
                        <Input name="title" defaultValue={item.title} required />
                      </Field>
                      <Field label="Kategori">
                        <Select name="category" defaultValue={item.category} required>
                          {CATEGORY_OPTIONS.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </Select>
                      </Field>
                      <Field label="Label Tanggal">
                        <Input name="dateLabel" defaultValue={item.dateLabel} required />
                      </Field>
                      <Field label="Gambar">
                        <div className="space-y-2 text-xs">
                          <div className="flex gap-4">
                            <label className="flex items-center gap-1.5">
                              <input
                                type="radio"
                                name="imageMode"
                                value="url"
                                defaultChecked
                                className="h-3 w-3"
                              />
                              <span>URL gambar</span>
                            </label>
                            <label className="flex items-center gap-1.5">
                              <input
                                type="radio"
                                name="imageMode"
                                value="file"
                                className="h-3 w-3"
                              />
                              <span>Upload file</span>
                            </label>
                          </div>
                          <Input name="imageUrl" defaultValue={item.image} />
                          <div className="flex items-center gap-3">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => editFileInputRef.current?.click()}
                            >
                              Pilih file
                            </Button>
                            <span className="text-[11px] text-[#9ca3af]">
                              Opsional: ganti dengan file baru
                            </span>
                          </div>
                          <Input
                            ref={editFileInputRef}
                            name="imageFile"
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              try {
                                const dataUrl = await fileToDataUrl(file);
                                setCreatePreviewImage(dataUrl);
                              } catch {
                                setError("Gagal membaca file gambar.");
                              }
                            }}
                          />
                        </div>
                      </Field>
                    </div>
                    <Field label="Ringkasan">
                      <Textarea name="excerpt" rows={2} defaultValue={item.excerpt} />
                    </Field>
                    <div className="grid gap-2 md:grid-cols-3">
                      <Field label="CTA Label">
                        <Select
                          name="ctaLabel"
                          defaultValue={item.cta?.label ?? CTA_LABEL_OPTIONS[0]}
                        >
                          {CTA_LABEL_OPTIONS.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </Select>
                      </Field>
                      <Field label="CTA Link">
                        <Input name="ctaHref" defaultValue={item.cta?.href} />
                      </Field>
                      <Field label="Posisi crop">
                        <Select
                          name="imagePosition"
                          defaultValue={item.imagePosition ?? "center"}
                          onChange={(e) =>
                            setEditingPreviewPosition(e.target.value as ImagePosition)
                          }
                        >
                          {IMAGE_POSITION_OPTIONS.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </Select>
                      </Field>
                    </div>

                    {item.image && (
                      <div className="space-y-2 rounded-xl border border-dashed border-[#e5e3da] bg-[#f8f8f4] p-3">
                        <p className="font-semibold text-[#0f172a]">Preview landing</p>
                        <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-neutral-100">
                          <Image
                            src={item.image}
                            alt={item.title}
                            fill
                            className="object-cover"
                            style={{
                              objectPosition:
                                editingPreviewPosition === "top"
                                  ? "center top"
                                  : editingPreviewPosition === "bottom"
                                    ? "center bottom"
                                    : "center center",
                            }}
                          />
                        </div>
                      </div>
                    )}

                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditingNews(null)}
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
            {news.length === 0 && <p className="text-xs text-[#6b7280]">Belum ada news.</p>}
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
