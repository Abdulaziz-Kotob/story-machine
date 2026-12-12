import Link from "next/link";
import { stories, storyIds } from "@/content/stories";
import StoryBook from "./story-book";
import { COVER_ART } from "./stories/[slug]/cover-art";

// The front page: the title, then one card for each book with its cover.
export default function Home() {
  return (
    <div className="flex flex-1 items-start justify-center p-6 sm:p-12">
      <main className="paper w-full max-w-5xl">
        <header className="flex items-center gap-4 border-b border-line bg-[#fffdf7] px-6 py-4">
          <span className="font-serif text-2xl font-bold">Story Machine</span>
        </header>

        <section className="flex flex-col items-center px-6 py-16 sm:px-10">
          <h1 className="font-serif text-5xl font-bold text-ink sm:text-7xl">آلة القصص</h1>

          <div className="mt-12 flex flex-wrap justify-center gap-6">
            {storyIds.map((id) => {
              const story = stories[id];
              return (
                <Link
                  key={id}
                  href={`/stories/${id}`}
                  className="w-52 rounded-2xl border border-line bg-[#fffdf7] p-4 text-center no-underline transition hover:bg-paper-2"
                >
                  <div className="relative mb-3 h-72 overflow-hidden rounded-lg bg-[#cfe9f5] [&_svg]:absolute [&_svg]:inset-0 [&_svg]:h-full [&_svg]:w-full">
                    {story.cover ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={story.cover} alt="" className="absolute inset-0 h-full w-full object-cover" />
                    ) : (
                      <div dangerouslySetInnerHTML={{ __html: COVER_ART }} />
                    )}
                  </div>
                  <h2 className="font-serif text-xl font-bold text-ink">{story.title}</h2>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="border-t border-line px-6 py-10 sm:px-10">
          <h2 className="text-2xl text-ink">اصنع قصة جديدة</h2>
          <div className="mt-4">
            <StoryBook />
          </div>
        </section>
      </main>
    </div>
  );
}
