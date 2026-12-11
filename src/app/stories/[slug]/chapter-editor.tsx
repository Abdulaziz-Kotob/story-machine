"use client";

import { useState } from "react";

// A small speech-bubble icon: click it to edit the chapter.
function CommentIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.6A8 8 0 1 1 21 12z" strokeLinejoin="round" />
    </svg>
  );
}

export default function ChapterEditor({
  slug,
  index,
  initialTitle,
  initialText,
  image,
  number,
}: {
  slug: string;
  index: number;
  initialTitle: string;
  initialText: string;
  image: string;
  number: number;
}) {
  const [title, setTitle] = useState(initialTitle);
  const [text, setText] = useState(initialText);
  const [saved, setSaved] = useState({ title: initialTitle, text: initialText });
  const [editing, setEditing] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  async function save() {
    setStatus("جارٍ الحفظ…");
    const res = await fetch("/api/story-edit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, chapter: index, title, text }),
    });
    if (res.ok) {
      setSaved({ title, text });
      setStatus("تم الحفظ");
      setEditing(false);
    } else {
      const data = await res.json().catch(() => ({}));
      setStatus(data.error ?? "تعذّر الحفظ");
    }
  }

  function cancel() {
    setTitle(saved.title);
    setText(saved.text);
    setStatus(null);
    setEditing(false);
  }

  return (
    <section className="grid gap-6 md:grid-cols-2 md:items-start">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image} alt={saved.title} className="w-full rounded-xl border border-line bg-white shadow-sm" />
      <div>
        <div className="flex items-start justify-between gap-3">
          {editing ? (
            <input className="input text-lg font-bold" value={title} onChange={(e) => setTitle(e.target.value)} />
          ) : (
            <h2 className="text-xl text-ink">
              {number}. {saved.title}
            </h2>
          )}
          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            className="btn btn-ghost shrink-0 px-2 py-1"
            aria-label="تعديل الفصل"
            title="تعديل الفصل"
          >
            <CommentIcon />
          </button>
        </div>

        {editing ? (
          <>
            <textarea className="input mt-3 font-serif text-lg leading-8" rows={8} value={text} onChange={(e) => setText(e.target.value)} />
            <div className="mt-3 flex gap-2">
              <button type="button" className="btn btn-sun" onClick={save}>
                حفظ
              </button>
              <button type="button" className="btn btn-ghost" onClick={cancel}>
                إلغاء
              </button>
            </div>
          </>
        ) : (
          <p className="mt-3 font-serif text-lg leading-8 text-ink">{saved.text}</p>
        )}

        {status && <p className="mt-2 text-sm text-ink-2">{status}</p>}
      </div>
    </section>
  );
}
