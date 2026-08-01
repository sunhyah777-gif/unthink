export type SleepEntry = {
  id: string;
  bedtime: string; // ISO datetime
  wakeTime: string; // ISO datetime
  quality: number; // 1-5, how rested the user felt
  note?: string;
};

export function durationHours(entry: SleepEntry): number {
  const ms = new Date(entry.wakeTime).getTime() - new Date(entry.bedtime).getTime();
  return Math.max(0, ms / 1000 / 60 / 60);
}

// Weighted score out of 100: rewards ~8h duration and how rested the user felt.
export function sleepScore(entry: SleepEntry): number {
  const hours = durationHours(entry);
  const durationScore = Math.max(0, 100 - Math.abs(hours - 8) * 18);
  const qualityScore = (entry.quality / 5) * 100;
  return Math.round(durationScore * 0.6 + qualityScore * 0.4);
}

export function averageScore(entries: SleepEntry[]): number {
  if (entries.length === 0) return 0;
  return Math.round(entries.reduce((sum, e) => sum + sleepScore(e), 0) / entries.length);
}

export function formatHours(hours: number): string {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return `${h}시간 ${m}분`;
}

export function sortByBedtimeDesc(entries: SleepEntry[]): SleepEntry[] {
  return [...entries].sort(
    (a, b) => new Date(b.bedtime).getTime() - new Date(a.bedtime).getTime()
  );
}
