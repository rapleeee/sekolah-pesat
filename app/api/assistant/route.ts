import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";

type ChatMessage = { role: "user" | "assistant"; content: string };
type Provider = "together" | "huggingface" | "none";

const SCHOOL_KNOWLEDGE = {
  facilities:
    "Fasilitas: masjid/ruang ibadah, lab sains & komputer, perpustakaan digital, studio kreatif, lapangan olahraga, ruang konseling, area kolaborasi, asrama dengan coworking space, keamanan 24 jam, wifi.",
  curriculum:
    "Kurikulum: Nasional + penguatan karakter & agama, literasi digital, proyek terpadu, bimbingan karier.",
  culture:
    "School culture: integritas, disiplin, kolaborasi, kepemimpinan siswa, layanan konseling, pembiasaan ibadah (7 Sunnah Rasul), Baca Qur'an & Tahfiz Juz 30.",
  admissions:
    "PPDB: daftar online, isi data siswa & orang tua, unggah rapor/prestasi, pilih jenjang SMP/SMA/SMK Pesat, admin hubungi via WA untuk wawancara & verifikasi.",
  contact: "Humas Pesat: WA 0812-3456-5678 (jam kerja).",
  smkProfile:
    "SMK Informatika Pesat IT XPro: vokasi Tersertifikasi, portofolio kuat, lulusan berakhlak mulia, expert & profesional, siap industri, studi lanjut linear, berjiwa entrepreneur; pembelajaran interaktif & kontekstual, kurikulum Pesat Method (7 Sunnah Rasul, akhlak, tahfiz). Bermitra dengan Ruangguru untuk pendampingan lanjut studi.",
  intrakurikuler:
    "Custom intrakurikuler: adaptasi materi ke kebutuhan industri (UKRK), fokus komunikasi dan jiwa wirausaha.",
  cultureCIS:
    "Character Improvement System (CIS) dengan nilai RESPECT: Rapi, Ekspresif, Sopan, Pause time, Empati, Clean, onTime.",
  birrulWalidain:
    "Birrul Walidain: ajarkan hormat, taat, dan merawat kebahagiaan orang tua sebagai nilai dasar.",
  scholarship:
    "Beasiswa: akademik tiap semester untuk peraih nilai tertinggi; seleksi beasiswa umroh bagi hafalan Juz 30 + 4 surat (Yasin, Al-Mulk, Al-Waqi’ah, Ar-Rahman).",
  location:
    "Lokasi: Jl. Poras No. 7, Sindang Barang, Bogor Barat, Kota Bogor, Jawa Barat 16117.",
  jenjang:
    "Jenjang: SMP Pesat Rising Star, SMA Pesat School of Talent, SMK Pesat IT XPro.",
  talents:
    "Talenta SMA: kelas seni (musik, vokal, teater, tari, anime creator) dan olahraga (futsal, badminton, basket, panahan, renang).",
  smkMajors:
    "SMK IT XPro jurusan: Teknik Komputer & Jaringan, Desain Komunikasi Visual, Rekayasa Perangkat Lunak.",
  parentsPartner:
    "Parents Partner: orang tua berbagi profesi & wawasan dunia kerja sebagai narasumber.",
  communication:
    "Penguatan komunikasi: budaya bahasa yang suportif, kolaboratif, asertif, open minded.",
};

export async function POST(request: Request) {
  try {
    const { messages } = (await request.json()) as { messages?: ChatMessage[] };
    if (!messages || messages.length === 0) {
      return NextResponse.json({ error: "Messages are required" }, { status: 400 });
    }

    const provider = pickProvider();
    const reply = await generateReply(messages, provider);
    await persistTranscript(messages, reply);

    return NextResponse.json({ reply });
  } catch (error) {
    console.error("Assistant API error", error);
    return NextResponse.json(
      {
        reply:
          "Maaf, sistem sedang sibuk. Silakan coba lagi atau hubungi Humas Pesat di 0812-3456-5678.",
      },
      { status: 500 }
    );
  }
}

async function generateReply(messages: ChatMessage[], provider: Provider) {
  const latestUserMessage = [...messages].reverse().find((m) => m.role === "user");
  if (!latestUserMessage) {
    return "Ada yang bisa saya bantu soal Pesat hari ini?";
  }

  if (provider === "together") {
    const reply = await callTogether(messages);
    if (reply) return reply;
  }

  if (provider === "huggingface") {
    const reply = await callHuggingFace(messages);
    if (reply) return reply;
  }

  return fallbackAnswer(latestUserMessage.content);
}

function pickProvider(): Provider {
  if (process.env.TOGETHER_API_KEY) return "together";
  if (process.env.HF_TOKEN || process.env.NEXT_PUBLIC_HF_TOKEN) return "huggingface";
  return "none";
}

async function callTogether(messages: ChatMessage[]) {
  const apiKey = process.env.TOGETHER_API_KEY;
  if (!apiKey) return null;

  const systemPrompt = buildSystemPrompt();
  const response = await fetch("https://api.together.xyz/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo",
      messages: [
        { role: "system", content: systemPrompt },
        ...messages.map(({ role, content }) => ({ role, content })),
      ],
      max_tokens: 400,
      temperature: 0.5,
    }),
  });

  if (!response.ok) {
    console.error("Together API error", await response.text());
    return null;
  }

  const result = (await response.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  return result.choices?.[0]?.message?.content?.trim() ?? null;
}

async function callHuggingFace(messages: ChatMessage[]) {
  const token = process.env.HF_TOKEN || process.env.NEXT_PUBLIC_HF_TOKEN;
  if (!token) return null;

  const prompt = buildPlainPrompt(messages);
  const response = await fetch(
    "https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.3",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        inputs: prompt,
        parameters: {
          max_new_tokens: 280,
          temperature: 0.45,
        },
      }),
    }
  );

  if (!response.ok) {
    console.error("HuggingFace API error", await response.text());
    return null;
  }

  const result = (await response.json()) as
    | { generated_text: string }
    | { error: string }
    | Array<{ generated_text?: string }>;

  if (Array.isArray(result)) {
    const generated = result[0]?.generated_text;
    if (generated) return stripPromptFromOutput(generated, prompt);
  } else if ("generated_text" in result && result.generated_text) {
    return stripPromptFromOutput(result.generated_text, prompt);
  }

  return null;
}

function stripPromptFromOutput(output: string, prompt: string) {
  if (output.startsWith(prompt)) {
    return output.slice(prompt.length).trim();
  }
  return output.trim();
}

function buildSystemPrompt() {
  return `
Kamu adalah Asisten CS Sekolah Pesat (jenjang SMP, SMA, SMK).
Jawaban ringkas 1-3 kalimat, nada hangat-santai, langsung ke inti tanpa paragraf panjang dan tanpa pengulangan maaf berkali-kali.
Prioritas: fasilitas, kurikulum, school culture, PPDB/pendaftaran, beasiswa/asrama, kontak Humas.
Data inti: ${SCHOOL_KNOWLEDGE.facilities} ${SCHOOL_KNOWLEDGE.curriculum} ${SCHOOL_KNOWLEDGE.culture} ${SCHOOL_KNOWLEDGE.smkProfile} ${SCHOOL_KNOWLEDGE.intrakurikuler} ${SCHOOL_KNOWLEDGE.cultureCIS} ${SCHOOL_KNOWLEDGE.birrulWalidain} ${SCHOOL_KNOWLEDGE.scholarship} ${SCHOOL_KNOWLEDGE.location} ${SCHOOL_KNOWLEDGE.jenjang} ${SCHOOL_KNOWLEDGE.talents} ${SCHOOL_KNOWLEDGE.smkMajors} ${SCHOOL_KNOWLEDGE.parentsPartner} ${SCHOOL_KNOWLEDGE.communication} ${SCHOOL_KNOWLEDGE.admissions} ${SCHOOL_KNOWLEDGE.contact}
Jika info kurang, ajukan 1 pertanyaan klarifikasi singkat lalu beri opsi hubungi Humas. Jangan minta dilatih atau mengaku tidak tahu panjang lebar.
`;
}

function buildPlainPrompt(messages: ChatMessage[]) {
  const history = messages
    .map((m) => `${m.role === "user" ? "User" : "Asisten"}: ${m.content}`)
    .join("\n");

  return `${buildSystemPrompt()}\nPercakapan:\n${history}\nAsisten:`;
}

function fallbackAnswer(userMessage: string) {
  const lower = userMessage.toLowerCase();

  if (lower.includes("fasilitas") || lower.includes("sar")) {
    return `${SCHOOL_KNOWLEDGE.facilities} Mau jadwalkan tur? Hubungi ${SCHOOL_KNOWLEDGE.contact}.`;
  }

  if (lower.includes("kurikulum") || lower.includes("program") || lower.includes("pembelajaran")) {
    return `${SCHOOL_KNOWLEDGE.curriculum} Sebutkan jenjang SMP/SMA/SMK agar saya jelaskan lebih spesifik.`;
  }

  if (lower.includes("culture") || lower.includes("budaya") || lower.includes("karakter")) {
    return `${SCHOOL_KNOWLEDGE.culture} ${SCHOOL_KNOWLEDGE.cultureCIS} ${SCHOOL_KNOWLEDGE.birrulWalidain} ${SCHOOL_KNOWLEDGE.communication}`;
  }

  if (lower.includes("ppdb") || lower.includes("daftar") || lower.includes("pendaftaran")) {
    return `${SCHOOL_KNOWLEDGE.admissions} Butuh dibantu isi data? Saya bisa pandu, atau langsung chat ${SCHOOL_KNOWLEDGE.contact}.`;
  }

  if (lower.includes("humas") || lower.includes("kontak") || lower.includes("hubungi")) {
    return SCHOOL_KNOWLEDGE.contact;
  }

  if (lower.includes("asrama") || lower.includes("beasiswa") || lower.includes("boarding")) {
    return `${SCHOOL_KNOWLEDGE.scholarship} Ada pendampingan tinggal di sekitar sekolah. Sebutkan jenjang & kebutuhanmu, atau cek dengan Humas (0812-3456-5678).`;
  }

  if (lower.includes("smk") || lower.includes("vokasi") || lower.includes("xpro")) {
    return `${SCHOOL_KNOWLEDGE.smkProfile} ${SCHOOL_KNOWLEDGE.intrakurikuler} ${SCHOOL_KNOWLEDGE.smkMajors}`;
  }

  if (lower.includes("talenta") || lower.includes("sma")) {
    return `${SCHOOL_KNOWLEDGE.talents} ${SCHOOL_KNOWLEDGE.parentsPartner}`;
  }

  if (lower.includes("alamat") || lower.includes("lokasi") || lower.includes("bogor")) {
    return `${SCHOOL_KNOWLEDGE.location}`;
  }

  return `Saya Asisten Pesat. ${SCHOOL_KNOWLEDGE.contact} Mau tanya fasilitas, kurikulum, budaya, PPDB, talenta SMA, atau program vokasi SMK?`;
}

async function persistTranscript(messages: ChatMessage[], reply: string) {
  try {
    const logPath = path.join(process.cwd(), "data", "chat-logs.json");
    await mkdir(path.dirname(logPath), { recursive: true });

    let current: Array<{ messages: ChatMessage[]; reply: string; createdAt: string }> = [];
    try {
      const raw = await readFile(logPath, "utf8");
      current = JSON.parse(raw);
    } catch {
      current = [];
    }

    current.push({ messages, reply, createdAt: new Date().toISOString() });
    const trimmed = current.slice(-200); // keep latest 200 exchanges
    await writeFile(logPath, JSON.stringify(trimmed, null, 2), "utf8");
  } catch (error) {
    console.error("Failed to persist chat logs", error);
  }
}
