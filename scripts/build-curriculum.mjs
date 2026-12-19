/**
 * Builds src/data/curriculum.json from scripts/content-*.mjs
 * Run: npm run curriculum
 * To add a lesson/module: edit a content-*.mjs file, re-run, commit the JSON.
 * A future C++ track = one more content-cpp.mjs + one line below.
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { pythonTrack } from "./content-python.mjs";
import { cssTrack } from "./content-css.mjs";

const CHECKLIST = [
  { id: "read", label: "I read “What It Is” carefully" },
  { id: "breakdown", label: "I studied the line-by-line breakdown" },
  { id: "ran-code", label: "I ran / tried the code example myself" },
  { id: "challenge", label: "I completed the mini-challenge" },
  { id: "teach-back", label: "I could explain this out loud without looking" },
];

const tracks = [pythonTrack, cssTrack];
const flat = [];

for (const track of tracks) {
  for (const mod of track.modules) {
    if (mod.lessons.length < 1) throw new Error(`Module ${mod.slug} has no lessons`);
    for (const l of mod.lessons) {
      for (const k of ["slug", "title", "what", "code", "breakdown", "mistakes", "challenge"]) {
        if (!l[k]) throw new Error(`${mod.slug}/${l.slug}: missing ${k}`);
      }
      l.checklist = CHECKLIST;
      l.moduleSlug = mod.slug;
      l.moduleTitle = mod.title;
      l.track = track.id;
      l.language = track.id === "python" ? "python" : "css";
      flat.push(l);
    }
  }
}

const data = {
  generatedBy: "scripts/build-curriculum.mjs — edit scripts/content-*.mjs and re-run `npm run curriculum`",
  tracks,
};
mkdirSync("src/data", { recursive: true });
writeFileSync("src/data/curriculum.json", JSON.stringify(data, null, 2) + "\n");
const py = flat.filter((l) => l.track === "python").length;
const css = flat.filter((l) => l.track === "css").length;
console.log(`✓ curriculum.json — ${tracks.length} tracks, ${tracks.reduce((n, t) => n + t.modules.length, 0)} modules, ${flat.length} lessons (Python ${py}, CSS ${css})`);
