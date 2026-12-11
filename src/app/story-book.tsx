"use client";

import { useState } from "react";

type Chapter = { title: string; text: string; image: string };
type Book = { title: string; model: string; chapters: Chapter[] };

export default function StoryBook() {
  const [book, setBook] = useState<Book | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [machine, setMachine] = useState("paper");

  async function makeBook() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/story", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ machine }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
      setBook(data as Book);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center gap-3">
        <select
          className="input w-auto"
          value={machine}
          onChange={(e) => setMachine(e.target.value)}
          disabled={loading}
          aria-label="نوع الآلة"
        >
          <option value="paper">آلة من الورق</option>
          <option value="metal">آلة من المعدن والتقنية الرقمية</option>
          <option value="digital-intelligence">ذكاء رقمي</option>
        </select>
        <button type="button" className="btn btn-sun" onClick={makeBook} disabled={loading}>
          {loading ? "جارٍ صنع الكتاب…" : "اصنع كتابًا"}
        </button>
        {book && <span className="badge ok">{book.model}</span>}
      </div>

      {error && (
        <div className="state error mt-6" role="alert">
          <h3>تعذّر صنع الكتاب</h3>
          <p>{error}</p>
        </div>
      )}

      {loading && (
        <div className="loading mt-6" aria-live="polite">
          <div className="dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <p>الآلة تطوي الورق وتكتب القصة…</p>
        </div>
      )}

      {book && (
        <article className="mt-8">
          <h2 className="text-3xl text-ink">{book.title}</h2>
          <div className="mt-8 flex flex-col gap-10">
            {book.chapters.map((c, i) => (
              <section key={i} className="grid gap-6 md:grid-cols-2 md:items-start">
                <img
                  src={c.image}
                  alt={c.title}
                  className="w-full rounded-xl border border-line bg-white shadow-sm"
                />
                <div>
                  <h3 className="text-xl text-ink">
                    {i + 1}. {c.title}
                  </h3>
                  <p className="mt-3 font-serif text-lg leading-8 text-ink">{c.text}</p>
                </div>
              </section>
            ))}
          </div>
        </article>
      )}
    </div>
  );
}
