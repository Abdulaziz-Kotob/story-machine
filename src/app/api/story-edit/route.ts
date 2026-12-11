import { NextResponse } from "next/server";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

// Editing writes to the story files, so it only works while developing locally.
const STORY_IDS = ["story-1", "story-2", "story-3"];

export async function POST(request: Request) {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json({ error: "Editing is only available in development." }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const slug = body?.slug;
  const index = body?.chapter;
  const title = body?.title;
  const text = body?.text;

  if (!STORY_IDS.includes(slug) || !Number.isInteger(index) || typeof title !== "string" || typeof text !== "string") {
    return NextResponse.json({ error: "Invalid edit." }, { status: 400 });
  }

  const file = path.join(process.cwd(), "src", "content", "stories", `${slug}.json`);
  const story = JSON.parse(await readFile(file, "utf8"));
  if (!story.chapters[index]) {
    return NextResponse.json({ error: "No such chapter." }, { status: 400 });
  }

  story.chapters[index].title = title;
  story.chapters[index].text = text;
  await writeFile(file, JSON.stringify(story, null, 2) + "\n", "utf8");

  return NextResponse.json({ ok: true });
}
