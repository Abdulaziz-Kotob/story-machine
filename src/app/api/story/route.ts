import { NextResponse } from "next/server";

export const maxDuration = 300;

// Free models, tried in order. Free tiers are often rate-limited (HTTP 429),
// so a busy model falls through to the next one. OPENROUTER_MODEL, if set, goes first.
const FREE_MODELS = [
  "google/gemma-4-31b-it:free",
  "google/gemma-4-26b-a4b-it:free",
  "meta/muse-ember-1.1:free",
];

const MACHINES = {
  paper: "- A small machine that makes storybooks stands in a little house with a gable roof.\n- The machine is built locally from recycled paper.",
  metal: "- A small machine that makes storybooks stands in a little house with a gable roof.\n- The machine is made of metal: brushed steel housing, copper gears, rivets and a glowing digital display. It is built locally with digital technology such as sensors, circuit boards and a touch screen.",
  "digital-intelligence": "- A small machine that makes storybooks stands in a little house with a gable roof.\n- The machine is digital intelligence: a glowing, networked mind living in the house's screens and lights. It has no body of its own, only soft light, patterns of text and a voice, and it is reached through the screen.",
} as const;

export type MachineKind = keyof typeof MACHINES;

function buildPrompt(machine: MachineKind): string {
  return SYSTEM_PROMPT.replace("__MACHINE__", MACHINES[machine]);
}

// Hidden instructions: the visitor never sees or edits these.
const SYSTEM_PROMPT = `You write one complete illustrated storybook for children aged about 12, in a nostalgic tone.

THE WORLD
__MACHINE__
- The house sits in the middle of a eucalyptus forest filled with birds.
- Everything in the world, the machine, the house, the birds, the trees, is made in origami style: folded paper, crisp creases, facets, flat colours.

THE STORY
- Children come to the house and request stories from the machine.
- One child does not want a story from the machine. He wants to make his own story, and the machine helps him start it.
- His own story takes him into an unknown, beautiful place, which he explores.
- Keep it warm, wondering and a little nostalgic.

OUTPUT
Return ONLY one JSON object, with no markdown and no commentary, in exactly this shape:
{
  "title": "string",
  "chapters": [
    { "title": "string", "text": "string", "svg": "string" }
  ]
}
- Exactly 5 chapters, in order from the house to the unknown place.
- "text": 90 to 130 words of story, in English, in the past tense.
- "svg": one complete standalone SVG document for that chapter's picture. Use viewBox="0 0 800 600", the origami style above (faceted polygons, folded planes, paper textures made of flat shapes), and no text or images inside it. Do NOT use <script>, <foreignObject>, <image>, external references, or event attributes. Keep each SVG short: at most 25 shapes and under 2500 characters, so the whole book fits in one reply.
- Escape quotes and newlines correctly so the whole output is valid JSON.`;

type Chapter = { title: string; text: string; svg: string };
type Book = { title: string; chapters: Chapter[] };

function extractJson(raw: string): Book {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("The model did not return JSON.");
  return JSON.parse(raw.slice(start, end + 1)) as Book;
}

// Drop anything that could run code, then ship the picture as a data URL.
function svgToDataUrl(svg: string): string {
  const clean = svg
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, "")
    .replace(/<image[^>]*\/?>/gi, "")
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "");
  return "data:image/svg+xml;base64," + Buffer.from(clean, "utf8").toString("base64");
}

export async function POST(request: Request) {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) {
    return NextResponse.json({ error: "OPENROUTER_API_KEY is not set." }, { status: 500 });
  }

  let machine: MachineKind = "paper";
  try {
    const body = await request.json();
    if (body?.machine && body.machine in MACHINES) machine = body.machine as MachineKind;
  } catch {
    // No body: use the default machine.
  }
  const systemPrompt = buildPrompt(machine);
  const models = [process.env.OPENROUTER_MODEL, ...FREE_MODELS].filter(
    (m): m is string => Boolean(m),
  );

  let model = "";
  let book: Book | null = null;
  let lastStatus = 502;
  let lastDetail = "";

  for (const candidate of models) {
    const upstream = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        "X-Title": "story-machine",
      },
      body: JSON.stringify({
        model: candidate,
        max_tokens: 16000,
        temperature: 0.9,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: "Write the storybook now." },
        ],
      }),
    });

    if (!upstream.ok) {
      lastStatus = upstream.status;
      lastDetail = (await upstream.text()).slice(0, 500);
      // Rate limited or overloaded: try the next model. Other errors stop here.
      if (upstream.status === 429 || upstream.status >= 500) continue;
      break;
    }

    const data = await upstream.json();
    const raw: string = data?.choices?.[0]?.message?.content ?? "";
    try {
      book = extractJson(raw);
      model = candidate;
      break;
    } catch {
      lastStatus = 502;
      lastDetail = `${candidate}: unreadable output (${raw.length} chars, finish=${data?.choices?.[0]?.finish_reason}): ${raw.slice(0, 200)} ... ${raw.slice(-200)}`;
    }
  }

  if (!book) {
    return NextResponse.json(
      { error: `No free model could write the story (last status ${lastStatus}). Try again in a minute.`, detail: lastDetail },
      { status: 502 },
    );
  }

  if (!Array.isArray(book.chapters) || book.chapters.length === 0) {
    return NextResponse.json({ error: "The story had no chapters. Try again." }, { status: 502 });
  }

  return NextResponse.json({
    title: String(book.title ?? "Untitled"),
    model,
    machine,
    chapters: book.chapters.map((c) => ({
      title: String(c.title ?? ""),
      text: String(c.text ?? ""),
      image: svgToDataUrl(String(c.svg ?? "")),
    })),
  });
}
