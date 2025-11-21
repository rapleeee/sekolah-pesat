import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";

import { events as defaultEvents, newsItems as defaultNews } from "@/data/home-content";

const CMS_PATH = path.join(process.cwd(), "data", "cms-content.json");

export type CmsNewsItem = {
  id: string;
  title: string;
  category: string;
  dateLabel: string;
  excerpt: string;
  image?: string;
  cta?: { label: string; href: string };
   imagePosition?: "top" | "center" | "bottom";
};

export type CmsEventItem = {
  id: string;
  date: string;
  title: string;
  location: string;
};

type CmsContent = { news: CmsNewsItem[]; events: CmsEventItem[] };

export async function readCmsContent(): Promise<CmsContent> {
  try {
    const raw = await readFile(CMS_PATH, "utf8");
    const parsed = JSON.parse(raw) as CmsContent;
    return {
      news: parsed.news ?? [],
      events: parsed.events ?? [],
    };
  } catch {
    return {
      news: defaultNews.map((item, idx) => ({
        id: `n-${idx + 1}`,
        title: item.title,
        category: item.category,
        dateLabel: item.dateLabel,
        excerpt: item.excerpt,
        image: item.image,
        cta: item.cta,
        imagePosition: "center",
      })),
      events: defaultEvents.map((item, idx) => ({
        id: `e-${idx + 1}`,
        date: item.date,
        title: item.title,
        location: item.location,
      })),
    };
  }
}

export async function writeCmsContent(content: CmsContent) {
  const dir = path.dirname(CMS_PATH);
  await mkdir(dir, { recursive: true });
  await writeFile(CMS_PATH, JSON.stringify(content, null, 2), "utf8");
}
