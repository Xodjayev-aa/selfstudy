import data from "@/data/curriculum.json";

export interface ChecklistItem { id: string; label: string }
export interface Lesson {
  slug: string;
  title: string;
  minutes: number;
  what: string[];
  filename?: string;
  code: string;
  breakdown: [string, string][];
  mistakes: string[];
  challenge: string;
  checklist: ChecklistItem[];
  moduleSlug: string;
  moduleTitle: string;
  track: string;
  language: string;
}
export interface Module {
  slug: string;
  title: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  order: number;
  minutes: number;
  description: string;
  lessons: Lesson[];
}
export interface Track {
  id: "python" | "css" | "cpp";
  title: string;
  tagline: string;
  accent: string;
  modules: Module[];
  comingSoon?: boolean;
}

export const tracks = (data as unknown as { tracks: Track[] }).tracks;

export const allModules: (Module & { track: Track })[] = tracks.flatMap((t) =>
  t.modules.map((m) => ({ ...m, track: t })),
);

export const allLessons: Lesson[] = allModules.flatMap((m) => m.lessons);

export function lessonKey(l: Pick<Lesson, "track" | "moduleSlug" | "slug">): string {
  return `${l.track}/${l.moduleSlug}/${l.slug}`;
}
export function checkKey(l: Lesson, itemId: string): string {
  return `${lessonKey(l)}:${itemId}`;
}
export function lessonHref(l: Lesson): string {
  return `/learn/${l.track}/${l.moduleSlug}/${l.slug}`;
}
export function moduleHref(trackId: string, moduleSlug: string): string {
  return `/roadmap#${trackId}-${moduleSlug}`;
}

export function findLesson(track: string, mod: string, slug: string): Lesson | undefined {
  return allLessons.find((l) => l.track === track && l.moduleSlug === mod && l.slug === slug);
}
export function findModule(track: string, mod: string) {
  return allModules.find((m) => m.track.id === track && m.slug === mod);
}
export function neighbours(l: Lesson): { prev?: Lesson; next?: Lesson } {
  const i = allLessons.findIndex((x) => lessonKey(x) === lessonKey(l));
  // neighbours stay within the same track
  const sameTrack = allLessons.filter((x) => x.track === l.track);
  const j = sameTrack.findIndex((x) => lessonKey(x) === lessonKey(l));
  void i;
  return { prev: sameTrack[j - 1], next: sameTrack[j + 1] };
}

/** Set of checked keys helpers (checked is a Record<key, boolean>) */
export type CheckedMap = Record<string, boolean>;

export function lessonDoneCount(l: Lesson, checked: CheckedMap): number {
  return l.checklist.filter((c) => checked[checkKey(l, c.id)]).length;
}
export function lessonComplete(l: Lesson, checked: CheckedMap): boolean {
  return lessonDoneCount(l, checked) === l.checklist.length;
}
export function moduleComplete(m: Module, checked: CheckedMap): boolean {
  return m.lessons.every((l) => lessonComplete(l, checked));
}
export function progressOf(predicate: (l: Lesson) => boolean, checked: CheckedMap) {
  const lessons = allLessons.filter(predicate);
  const totalChecks = lessons.reduce((n, l) => n + l.checklist.length, 0);
  const doneChecks = lessons.reduce((n, l) => n + lessonDoneCount(l, checked), 0);
  const doneLessons = lessons.filter((l) => lessonComplete(l, checked)).length;
  return {
    totalChecks, doneChecks, doneLessons, totalLessons: lessons.length,
    pct: totalChecks ? Math.round((doneChecks / totalChecks) * 100) : 0,
  };
}
export const totalProgress = (c: CheckedMap) => progressOf(() => true, c);
export const trackProgress = (trackId: string, c: CheckedMap) =>
  progressOf((l) => l.track === trackId, c);
export const moduleProgress = (m: Module, c: CheckedMap) => {
  const total = m.lessons.reduce((n, l) => n + l.checklist.length, 0);
  const done = m.lessons.reduce((n, l) => n + lessonDoneCount(l, c), 0);
  return { total, done, pct: total ? Math.round((done / total) * 100) : 0 };
};

/** First not-fully-complete lesson (optionally within a track) — “Continue learning”. */
export function nextLesson(checked: CheckedMap, trackId?: string): Lesson | undefined {
  return allLessons.find(
    (l) => (!trackId || l.track === trackId) && !lessonComplete(l, checked),
  );
}
