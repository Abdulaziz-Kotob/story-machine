import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { stories, storyIds } from "@/content/stories";
import ChapterEditor from "./chapter-editor";

export function generateStaticParams() {
  return storyIds.map((slug) => ({ slug }));
}

export default function StoryPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <div className="flex flex-1 items-start justify-center p-6 sm:p-12">
      <main className="paper w-full max-w-4xl">
        <header className="flex items-center gap-4 border-b border-line bg-[#fffdf7] px-6 py-4">
          <Link href="/" className="font-serif text-2xl font-bold no-underline">
            Story Machine
          </Link>
        </header>
        <Suspense fallback={<p className="px-6 py-10 text-ink-2">…</p>}>
          <StoryContent params={params} />
        </Suspense>
      </main>
    </div>
  );
}

async function StoryContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const story = stories[slug];
  if (!story) notFound();

  return (
    <article className="px-6 py-10 sm:px-10">
      <Link href="/" className="text-sm text-ink-2 hover:text-ink">
        ← كل القصص
      </Link>
      <h1 className="mt-4 text-3xl text-ink sm:text-4xl">{story.title}</h1>
      <p className="mt-2 text-sm text-ink-2">{story.chapters.length} فصول</p>

      <div className="mt-10 flex flex-col gap-12">
        {story.chapters.map((c, i) => (
          <ChapterEditor
            key={i}
            slug={slug}
            index={i}
            number={i + 1}
            initialTitle={c.title}
            initialText={c.text}
            image={c.image}
          />
        ))}
      </div>
    </article>
  );
}
