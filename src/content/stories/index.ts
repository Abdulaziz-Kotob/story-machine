import story1 from "./story-1.json";
import story2 from "./story-2.json";
import story3 from "./story-3.json";

export type StoryChapter = { title: string; text: string; image: string };
export type Story = { title: string; model: string; machine: string; cover?: string; chapters: StoryChapter[] };

export const stories: Record<string, Story> = {
  "story-1": story1 as Story,
  "story-2": story2 as Story,
  "story-3": story3 as Story,
};

export const storyIds = Object.keys(stories);
