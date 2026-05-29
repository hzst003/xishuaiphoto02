"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import type { CricketCategory, CricketImageItem } from "@/lib/cricket-types";

function IconChevronLeft({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden
    >
      <path
        d="M15 18l-6-6 6-6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconChevronRight({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden
    >
      <path
        d="M9 18l6-6-6-6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconClose({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden
    >
      <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" />
    </svg>
  );
}

function ProductCard({
  item,
  onOpen,
}: {
  item: CricketImageItem;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group relative block w-full overflow-hidden rounded-2xl border border-zinc-200/90 bg-white text-left shadow-sm ring-zinc-950/5 transition duration-300 hover:-translate-y-0.5 hover:border-amber-200/80 hover:shadow-lg hover:ring-1 dark:border-zinc-800 dark:bg-zinc-900/60 dark:ring-white/5 dark:hover:border-amber-500/30"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-zinc-100 dark:bg-zinc-950">
        <Image
          src={item.src}
          alt={item.title}
          width={480}
          height={360}
          className="h-full w-full object-cover transition duration-500 ease-out group-hover:scale-[1.04]"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent px-4 pb-4 pt-16">
          <p className="line-clamp-2 text-sm font-semibold leading-snug text-white">
            {item.title}
          </p>
          {item.price ? (
            <p className="mt-1 text-sm font-medium tabular-nums text-amber-300">
              {item.price}
            </p>
          ) : (
            <p className="mt-1 text-xs text-white/60">点击查看详情</p>
          )}
        </div>
        {item.subtitle ? (
          <span className="absolute left-3 top-3 max-w-[85%] truncate rounded-full border border-white/15 bg-black/35 px-2.5 py-1 text-[11px] font-medium text-white/95 backdrop-blur-md">
            {item.subtitle}
          </span>
        ) : null}
      </div>
    </button>
  );
}

export function CricketGallery({ data }: { data: CricketCategory[] }) {
  const flatItems = data.flatMap((c) => c.images);
  const [index, setIndex] = useState<number | null>(null);

  const goPrev = useCallback(() => {
    setIndex((i) => {
      if (i === null || flatItems.length === 0) return i;
      return (i - 1 + flatItems.length) % flatItems.length;
    });
  }, [flatItems.length]);

  const goNext = useCallback(() => {
    setIndex((i) => {
      if (i === null || flatItems.length === 0) return i;
      return (i + 1) % flatItems.length;
    });
  }, [flatItems.length]);

  useEffect(() => {
    if (index === null || flatItems.length === 0) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        setIndex(null);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [index, flatItems.length, goPrev, goNext]);

  useEffect(() => {
    if (index === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [index]);

  let globalIndex = 0;

  if (data.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-zinc-300 bg-white/60 px-5 py-8 text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900/40 dark:text-zinc-400">
        暂无图片。请将图片放在{" "}
        <code className="text-zinc-700 dark:text-zinc-300">public/cricket/</code>{" "}
        或其子文件夹；商品信息可编辑{" "}
        <code className="text-zinc-700 dark:text-zinc-300">
          public/cricket/metadata.json
        </code>
        。
      </p>
    );
  }

  const active: CricketImageItem | null =
    index !== null ? (flatItems[index] ?? null) : null;

  return (
    <>
      {data.map((cat, i) => (
        <section
          key={`${i}-${cat.category}`}
          className="mb-14 last:mb-0"
        >
          <div className="mb-5 flex flex-wrap items-end gap-3">
            <h2 className="text-lg font-semibold tracking-tight sm:text-xl">
              {cat.category}
            </h2>
            <span className="rounded-full bg-zinc-200/80 px-2.5 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
              {cat.images.length} 件
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {cat.images.map((item) => {
              const currentIndex = globalIndex++;
              return (
                <ProductCard
                  key={item.src}
                  item={item}
                  onOpen={() => setIndex(currentIndex)}
                />
              );
            })}
          </div>
        </section>
      ))}

      {active && index !== null ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/80 p-3 backdrop-blur-md sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-title"
        >
          <button
            type="button"
            className="absolute inset-0 cursor-default"
            aria-label="关闭"
            onClick={() => setIndex(null)}
          />

          <div className="relative z-10 flex max-h-[min(90dvh,920px)] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-zinc-700/80 bg-zinc-900 shadow-2xl ring-1 ring-white/10 md:flex-row">
            <button
              type="button"
              onClick={() => setIndex(null)}
              className="absolute right-3 top-3 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur transition hover:bg-black/70"
              aria-label="关闭"
            >
              <IconClose className="h-5 w-5" />
            </button>

            <div className="relative flex min-h-[38dvh] flex-1 items-center justify-center bg-black md:min-h-0 md:basis-[58%]">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goPrev();
                }}
                className="absolute left-2 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-white/20"
                aria-label="上一张"
              >
                <IconChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goNext();
                }}
                className="absolute right-2 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-white/20"
                aria-label="下一张"
              >
                <IconChevronRight className="h-6 w-6" />
              </button>

              <div className="relative h-full w-full p-4 sm:p-6">
                <Image
                  src={active.src}
                  alt={active.title}
                  width={1200}
                  height={900}
                  className="mx-auto max-h-[min(52dvh,560px)] w-auto max-w-full object-contain md:max-h-[min(78dvh,720px)]"
                  priority
                  onClick={(e) => e.stopPropagation()}
                />
              </div>
            </div>

            <aside className="flex max-h-[42dvh] flex-col gap-4 overflow-y-auto border-t border-zinc-800 p-5 md:max-h-none md:basis-[42%] md:border-l md:border-t-0 md:p-6">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wider text-amber-500/90">
                  商品信息
                </p>
                <h3
                  id="lightbox-title"
                  className="mt-1 text-xl font-semibold leading-snug text-white"
                >
                  {active.title}
                </h3>
                {active.subtitle ? (
                  <p className="mt-2 text-sm text-zinc-400">{active.subtitle}</p>
                ) : null}
                {active.price ? (
                  <p className="mt-4 inline-flex items-center rounded-lg bg-amber-500/15 px-3 py-1.5 text-lg font-semibold tabular-nums text-amber-300 ring-1 ring-amber-400/25">
                    {active.price}
                  </p>
                ) : null}
              </div>

              {active.highlights && active.highlights.length > 0 ? (
                <div>
                  <p className="mb-2 text-xs font-medium uppercase tracking-wide text-zinc-500">
                    亮点
                  </p>
                  <ul className="flex flex-wrap gap-2">
                    {active.highlights.map((h) => (
                      <li
                        key={h}
                        className="rounded-full border border-zinc-700 bg-zinc-800/80 px-2.5 py-1 text-xs text-zinc-200"
                      >
                        {h}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {active.description ? (
                <div>
                  <p className="mb-2 text-xs font-medium uppercase tracking-wide text-zinc-500">
                    介绍
                  </p>
                  <p className="text-sm leading-relaxed text-zinc-300">
                    {active.description}
                  </p>
                </div>
              ) : null}

              {active.specs && Object.keys(active.specs).length > 0 ? (
                <div>
                  <p className="mb-2 text-xs font-medium uppercase tracking-wide text-zinc-500">
                    规格
                  </p>
                  <dl className="divide-y divide-zinc-800 rounded-xl border border-zinc-800 bg-zinc-950/50">
                    {Object.entries(active.specs).map(([k, v]) => (
                      <div
                        key={k}
                        className="flex gap-3 px-3 py-2.5 text-sm"
                      >
                        <dt className="w-24 shrink-0 text-zinc-500">{k}</dt>
                        <dd className="text-zinc-200">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ) : null}

              <p className="mt-auto pt-2 text-[11px] text-zinc-600">
                左右键或两侧箭头切换 · Esc 关闭
              </p>
            </aside>
          </div>
        </div>
      ) : null}
    </>
  );
}
