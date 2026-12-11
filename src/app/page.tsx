import Link from "next/link";
import { stories, storyIds } from "@/content/stories";
import StoryBook from "./story-book";

export default function Home() {
  return (
    <div className="flex flex-1 items-start justify-center p-6 sm:p-12">
      <main className="paper w-full max-w-5xl">
        <header className="flex items-center gap-4 border-b border-line bg-[#fffdf7] px-6 py-4">
          <span className="font-serif text-2xl font-bold">Story Machine</span>
        </header>

        <section className="px-6 py-10 sm:px-10">
          <h1 className="text-3xl text-ink sm:text-4xl">Story Machine</h1>
          <p className="mt-3 max-w-xl text-lg text-ink-2">
            في بيت صغير وسط غابة الكينا، تصنع آلة كتبًا كاملة بأسلوب الأوريغامي.
          </p>

          <h2 className="mt-10 text-2xl text-ink">القصص</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {storyIds.map((id) => (
              <Link key={id} href={`/stories/${id}`} className="card no-underline">
                <h3 className="text-lg text-ink">{stories[id].title}</h3>
                <p className="text-sm text-ink-2">{stories[id].chapters.length} فصول</p>
                <span className="mt-auto pt-2 text-sm font-medium text-leaf-2">اقرأ ←</span>
              </Link>
            ))}
          </div>

          <h2 className="mt-12 text-2xl text-ink">اصنع قصة جديدة</h2>
          <div className="mt-4">
            <StoryBook />
          </div>
        </section>
      </main>
    </div>
  );
}
