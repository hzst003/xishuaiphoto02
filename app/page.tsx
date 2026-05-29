// 单页：分类 + 图片 + metadata.json 商品信息

import fs from "node:fs";
import path from "node:path";
import { CricketGallery } from "@/components/cricket-gallery";
import type { CricketCategory, ProductMeta } from "@/lib/cricket-types";

export const revalidate = 60;

const BASE_DIR = path.join(process.cwd(), "public", "cricket");

function humanTitleFromFilename(name: string) {
  const base = name.replace(/\.[^.]+$/i, "");
  return base.replace(/[-_]+/g, " ").trim() || name;
}

function loadMetadataMap(): Record<string, ProductMeta> {
  const p = path.join(BASE_DIR, "metadata.json");
  if (!fs.existsSync(p)) return {};
  try {
    const raw = fs.readFileSync(p, "utf8");
    const j = JSON.parse(raw) as unknown;
    if (!j || typeof j !== "object" || Array.isArray(j)) return {};
    return j as Record<string, ProductMeta>;
  } catch {
    return {};
  }
}

function normalizePrice(v: unknown): string {
  if (v === null || v === undefined) return "0";
  if (typeof v === "number" && Number.isFinite(v)) return String(v);
  const s = String(v).trim();
  return s === "" ? "0" : s;
}

function mergeImage(
  item: { src: string; name: string },
  metaBySrc: Record<string, ProductMeta>,
) {
  const m = metaBySrc[item.src] ?? metaBySrc[item.name] ?? {};
  const highlights = m.highlights?.filter(
    (h): h is string => typeof h === "string" && h.trim().length > 0,
  );
  const specs =
    m.specs && typeof m.specs === "object" && !Array.isArray(m.specs)
      ? m.specs
      : undefined;

  return {
    src: item.src,
    name: item.name,
    title: (m.title?.trim() || humanTitleFromFilename(item.name)) as string,
    subtitle: m.subtitle?.trim() || undefined,
    price: normalizePrice(m.price),
    description: m.description?.trim() || undefined,
    highlights: highlights?.length ? highlights : undefined,
    specs,
  };
}

function listImages(
  dir: string,
  urlPrefix: string,
): { src: string; name: string; time: number }[] {
  return fs
    .readdirSync(dir)
    .filter((f) => /\.(jpg|jpeg|png|webp)$/i.test(f))
    .map((file) => {
      const full = path.join(dir, file);
      const stat = fs.statSync(full);
      return {
        src: `${urlPrefix}/${file}`,
        name: file,
        time: stat.mtimeMs,
      };
    })
    .sort((a, b) => b.time - a.time);
}

function getAllData(): CricketCategory[] {
  if (!fs.existsSync(BASE_DIR)) return [];

  const metaBySrc = loadMetadataMap();
  const out: CricketCategory[] = [];

  const rootImages = listImages(BASE_DIR, "/cricket");
  if (rootImages.length > 0) {
    out.push({
      category: "未分类",
      images: rootImages.map(({ src, name }) =>
        mergeImage({ src, name }, metaBySrc),
      ),
    });
  }

  const subdirs = fs
    .readdirSync(BASE_DIR)
    .filter((name) => fs.statSync(path.join(BASE_DIR, name)).isDirectory())
    .sort();

  for (const category of subdirs) {
    const dir = path.join(BASE_DIR, category);
    const images = listImages(dir, `/cricket/${category}`);
    if (images.length === 0) continue;
    out.push({
      category,
      images: images.map(({ src, name }) => mergeImage({ src, name }, metaBySrc)),
    });
  }

  return out;
}

export default function Page() {
  const data = getAllData();

  return (
    <main className="min-h-dvh bg-gradient-to-br from-zinc-100 via-white to-amber-50/40 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950 text-zinc-900 dark:text-zinc-100">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <header className="mb-10 border-b border-zinc-200/80 pb-8 dark:border-zinc-800/80">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-amber-700/90 dark:text-amber-400/90">
            精品蟋蟀 · 实拍甄选
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            赵万升精品蟋蟀
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            分类来自文件夹；商品标题、
            <code className="rounded bg-zinc-200/80 px-1.5 py-0.5 text-xs dark:bg-zinc-800">
              
            </code>{" "}
            
          </p>
        </header>

        <CricketGallery data={data} />
      </div>
    </main>
  );
}
