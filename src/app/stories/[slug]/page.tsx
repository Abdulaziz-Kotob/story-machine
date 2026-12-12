import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { stories, storyIds } from "@/content/stories";
import StoryBook from "./book";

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
    <article className="flex justify-center px-6 py-10 sm:px-10">
      <div className="w-full">
        <StoryBook slug={slug} title={story.title} cover={story.cover} chapters={story.chapters} />
      </div>
    </article>
  );
}
