"use client";

import { useState } from "react";
import ChapterText from "./chapter-editor";
import { COVER_ART } from "./cover-art";

type Chapter = { title: string; text: string; image: string };
type Flip = { from: number; to: number; dir: "fwd" | "back" };

// The turning leaf is cut into SLICES vertical strips. Strip 0 hinges on the spine and
// each next strip hinges on the previous one, so the paper bends as it turns.
const SLICES = 8;

function curlSlice(i: number, front: React.ReactNode, back: React.ReactNode, dir: "fwd" | "bk"): React.ReactNode {
  const head = i === 0;
  const style: React.CSSProperties = head
    ? { left: `${((SLICES - 1) / SLICES) * 100}%`, width: `${100 / SLICES}%` }
    : ({ left: "-100%", width: "100%", "--b": "-5deg" } as React.CSSProperties);
  return (
    <div key={i} className={head ? `curl-slice curl-head-${dir}` : "curl-slice curl-lag"} style={style}>
      <div className="curl-clip">
        <div className="curl-copy" style={{ width: `${SLICES * 100}%`, left: `${-(SLICES - 1 - i) * 100}%` }}>
          {front}
        </div>
      </div>
      <div className="curl-clip curl-clip-back">
        <div className="curl-copy" style={{ width: `${SLICES * 100}%`, left: `${-i * 100}%` }}>
          {back}
        </div>
      </div>
      {i < SLICES - 1 && curlSlice(i + 1, front, back, dir)}
    </div>
  );
}

// English (left to right) book, as in the artifact.
// State 0 = closed: the front cover is on the left.
// State k (1..N) = spread: picture of chapter k on the left, its text on the right.
// State N+1 = closed: the back cover is on the right.
// A turning leaf is the left page it leaves (front) and the right page it lands on (back).
export default function StoryBook({ slug, title, chapters: initial }: { slug: string; title: string; chapters: Chapter[] }) {
  const [chapters, setChapters] = useState(initial);
  const n = chapters.length;
  const [t, setT] = useState(0);
  const [flip, setFlip] = useState<Flip | null>(null);

  function go(to: number) {
    if (flip || to < 0 || to > n + 1 || to === t) return;
    setFlip({ from: t, to, dir: to > t ? "fwd" : "back" });
  }

  function finish() {
    if (!flip) return;
    setT(flip.to);
    setFlip(null);
  }

  function saveChapter(i: number, c: { title: string; text: string }) {
    setChapters((prev) => prev.map((x, j) => (j === i ? { ...x, title: c.title, text: c.text } : x)));
  }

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
    <div className="book-pic">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={chapters[i].image} alt={chapters[i].title} />
    </div>
  );

  const coverPage = (
    <div className="book-cover">
      <div className="book-cover-art" dangerouslySetInnerHTML={{ __html: COVER_ART }} />
      <div className="book-frame">
        <div className="book-title">{title}</div>
      </div>
    </div>
  );

  const backCover = (
    <div className="book-bcover">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/kutub-wa-lah-logo.png" alt="كتب وله" />
    </div>
  );

  // The face of page j: j = 0 is the front cover, j = n the back cover.
  const front = (j: number) => (j === 0 ? coverPage : picPage(j - 1));
  const back = (j: number) => (j === n ? backCover : textPage(j));
  const empty = <div className="book-empty" />;
  const leftOf = (k: number) => (k <= n ? front(k) : empty);
  const rightOf = (k: number) => (k >= 1 ? back(k - 1) : empty);

  let left: React.ReactNode;
  let right: React.ReactNode;
  let leaf: React.ReactNode = null;
  if (!flip) {
    left = leftOf(t);
    right = rightOf(t);
  } else if (flip.dir === "fwd") {
    left = leftOf(flip.to);
    right = rightOf(flip.from);
    leaf = curlSlice(0, front(flip.from), back(flip.from), "fwd");
  } else {
    left = leftOf(flip.from);
    right = rightOf(flip.to);
    leaf = curlSlice(0, front(flip.to), back(flip.to), "bk");
  }

  const position =
    t === 0 ? "الغلاف الأمامي" : t === n + 1 ? "الغلاف الخلفي" : `الفصل ${t} من ${n}`;

  return (
    <div className="-mx-6 py-8 sm:-mx-10">
      <div
        className="book relative mx-auto aspect-square w-[min(600px,80vw,70vh)] rounded-xl shadow-[0_30px_50px_-22px_rgba(20,45,40,0.55)] outline-none"
        tabIndex={0}
        role="region"
        aria-label="كتاب القصة"
        onClick={() => {
          if (t === 0) go(1);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(t + 1);
          if (e.key === "ArrowLeft") go(t - 1);
        }}
      >
        <div className="book-half book-half-l">{left}</div>
        <div className="book-half book-half-r">{right}</div>

        {/* The turning leaf: it bends as it folds over the spine. */}
        {flip && (
          <div
            key={`${flip.from}-${flip.to}`}
            className="book-leaf"
            onAnimationEnd={(e) => {
              if (e.animationName.startsWith("curl-head")) finish();
            }}
          >
            {leaf}
          </div>
        )}
      </div>

      <div className="mt-6 flex items-center justify-between gap-3 px-6 sm:px-10">
        <button type="button" className="btn btn-ghost" onClick={() => go(t - 1)} disabled={!!flip || t === 0}>
          الصفحة السابقة
        </button>
        <p className="text-sm text-ink-2">{position}</p>
        <button type="button" className="btn btn-ghost" onClick={() => go(t + 1)} disabled={!!flip || t === n + 1}>
          الصفحة التالية
        </button>
      </div>
    </div>
  );
}
