"use client";

import { useState } from "react";
import ChapterText from "./chapter-editor";

type Chapter = { title: string; text: string; image: string };
type Flip = { from: number; to: number; dir: "fwd" | "back" };

// The book opens as spreads: the picture of a chapter on the left page and its
// text on the right page. Pages turn from left to right, like an English book.
//
// The leaf for chapter k has its picture on the front (left, at rest) and the
// text of chapter k+1 on the back (right, after it turns), so each spread shows
// a picture on the left and text on the right.
export default function StoryBook({ slug, chapters: initial }: { slug: string; chapters: Chapter[] }) {
  const [chapters, setChapters] = useState(initial);
  const total = chapters.length;
  const [cur, setCur] = useState(0);
  const [flip, setFlip] = useState<Flip | null>(null);

  function go(to: number) {
    if (flip || to < 0 || to >= total || to === cur) return;
    setFlip({ from: cur, to, dir: to > cur ? "fwd" : "back" });
  }

  function finish() {
    if (!flip) return;
    setCur(flip.to);
    setFlip(null);
  }

  function saveChapter(i: number, c: { title: string; text: string }) {
    setChapters((prev) => prev.map((x, j) => (j === i ? { ...x, title: c.title, text: c.text } : x)));
  }

  // While a leaf turns, it covers the left page; the pages under it are:
  const leafIndex = flip ? Math.min(flip.from, flip.to) : -1;
  const leftBase = flip && flip.dir === "fwd" ? flip.to : cur;
  const rightBase = flip && flip.dir === "back" ? flip.to : cur;

  const textPage = (i: number) => (
    <ChapterText
      slug={slug}
      index={i}
      number={i + 1}
      title={chapters[i].title}
      text={chapters[i].text}
      onSaved={(c) => saveChapter(i, c)}
    />
  );

  const picPage = (i: number) => (
    <div className="flex h-full items-center justify-center bg-white p-6">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={chapters[i].image} alt={chapters[i].title} className="max-h-full max-w-full object-contain" />
    </div>
  );

  return (
    <div className="-mx-6 py-8 sm:-mx-10">
      <div
        className="book relative h-[min(640px,75vh)] w-full outline-none"
        tabIndex={0}
        role="region"
        aria-label="كتاب القصة"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(cur + 1);
          if (e.key === "ArrowLeft") go(cur - 1);
        }}
      >
        {/* Left page: picture. */}
        <div className="absolute left-0 top-0 h-full w-1/2 overflow-hidden border-r border-line bg-white">{picPage(leftBase)}</div>

        {/* Right page: text. */}
        <div className="absolute right-0 top-0 h-full w-1/2 overflow-hidden">{textPage(rightBase)}</div>

        {/* Spine shadow. */}
        <div className="pointer-events-none absolute inset-y-0 left-1/2 z-20 w-10 -translate-x-1/2 bg-gradient-to-r from-transparent via-black/10 to-transparent" />

        {/* The turning leaf. */}
        {flip && (
          <div
            key={`${flip.from}-${flip.to}`}
            className={`book-leaf ${flip.dir === "fwd" ? "book-flip-fwd" : "book-flip-back"}`}
            onAnimationEnd={(e) => {
              if (e.target === e.currentTarget) finish();
            }}
          >
            <div className="book-front">{picPage(leafIndex)}</div>
            <div className="book-back">{textPage(leafIndex + 1)}</div>
          </div>
        )}
      </div>

      <div className="mt-6 flex items-center justify-between gap-3 px-6 sm:px-10">
        <button type="button" className="btn btn-ghost" onClick={() => go(cur - 1)} disabled={!!flip || cur === 0}>
          الصفحة السابقة
        </button>
        <p className="text-sm text-ink-2">
          الفصل {cur + 1} من {total}
        </p>
        <button type="button" className="btn btn-ghost" onClick={() => go(cur + 1)} disabled={!!flip || cur >= total - 1}>
          الصفحة التالية
        </button>
      </div>
    </div>
  );
}
