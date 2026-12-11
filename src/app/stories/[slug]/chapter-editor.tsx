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

// The text side of a chapter (the right-hand page of a spread).
export default function ChapterText({
  slug,
  index,
  number,
  title,
  text,
  onSaved,
}: {
  slug: string;
  index: number;
  number: number;
  title: string;
  text: string;
  onSaved: (chapter: { title: string; text: string }) => void;
}) {
  const [draftText, setDraftText] = useState(text);
  const [editing, setEditing] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  async function save() {
    setStatus("جارٍ الحفظ…");
    const res = await fetch("/api/story-edit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, chapter: index, title, text: draftText }),
    });
    if (res.ok) {
      onSaved({ title, text: draftText });
      setStatus("تم الحفظ");
      setEditing(false);
    } else {
      const data = await res.json().catch(() => ({}));
      setStatus(data.error ?? "تعذّر الحفظ");
    }
  }

  function cancel() {
    setDraftText(text);
    setStatus(null);
    setEditing(false);
  }

  return (
    <div className="flex h-full flex-col bg-paper p-6">
      <div className="flex justify-start">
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

      <div className="mt-3 min-h-0 flex-1 overflow-y-auto">
        {editing ? (
          <textarea
            className="input h-full min-h-48 font-serif text-lg leading-8"
            value={draftText}
            onChange={(e) => setDraftText(e.target.value)}
          />
        ) : (
          <p className="font-serif text-lg leading-8 text-ink">{text}</p>
        )}
      </div>

      {editing && (
        <div className="mt-3 flex gap-2">
          <button type="button" className="btn btn-sun" onClick={save}>
            حفظ
          </button>
          <button type="button" className="btn btn-ghost" onClick={cancel}>
            إلغاء
          </button>
        </div>
      )}
      {status && <p className="mt-2 text-sm text-ink-2">{status}</p>}
    </div>
  );
}
