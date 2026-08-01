"use client";

import { useState } from "react";
import { useLocalStorage } from "@/lib/storage";
import {
  SleepEntry,
  durationHours,
  formatHours,
  sleepScore,
  sortByBedtimeDesc,
} from "@/lib/sleep";

function defaultDateTime(hourOffset: number) {
  const d = new Date();
  d.setHours(d.getHours() + hourOffset, 0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export default function LogPage() {
  const [entries, setEntries] = useLocalStorage<SleepEntry[]>("sleep-entries", []);
  const [bedtime, setBedtime] = useState(defaultDateTime(-8));
  const [wakeTime, setWakeTime] = useState(defaultDateTime(0));
  const [quality, setQuality] = useState(3);
  const [note, setNote] = useState("");

  function addEntry() {
    if (!bedtime || !wakeTime) return;
    const entry: SleepEntry = {
      id: crypto.randomUUID(),
      bedtime: new Date(bedtime).toISOString(),
      wakeTime: new Date(wakeTime).toISOString(),
      quality,
      note: note.trim() || undefined,
    };
    setEntries((prev) => [entry, ...prev]);
    setNote("");
  }

  function removeEntry(id: string) {
    setEntries((prev) => prev.filter((e) => e.id !== id));
  }

  const sorted = sortByBedtimeDesc(entries);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-6 py-10">
      <section>
        <h1 className="text-2xl font-semibold text-slate-50">수면 기록</h1>
        <p className="mt-1 text-sm text-slate-400">취침/기상 시간과 컨디션을 남겨보세요.</p>
      </section>

      <section className="rounded-2xl border border-white/10 bg-slate-900/60 p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-sm text-slate-300">
            취침 시간
            <input
              type="datetime-local"
              value={bedtime}
              onChange={(e) => setBedtime(e.target.value)}
              className="rounded-lg border border-white/10 bg-slate-950 px-3 py-2 text-slate-100"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm text-slate-300">
            기상 시간
            <input
              type="datetime-local"
              value={wakeTime}
              onChange={(e) => setWakeTime(e.target.value)}
              className="rounded-lg border border-white/10 bg-slate-950 px-3 py-2 text-slate-100"
            />
          </label>
        </div>

        <div className="mt-4">
          <label className="flex flex-col gap-2 text-sm text-slate-300">
            기상 컨디션 ({quality}/5)
            <input
              type="range"
              min={1}
              max={5}
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
            />
          </label>
        </div>

        <div className="mt-4">
          <label className="flex flex-col gap-1 text-sm text-slate-300">
            메모 (선택)
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="예: 코골이 심했음, 늦게 잠듦"
              className="rounded-lg border border-white/10 bg-slate-950 px-3 py-2 text-slate-100"
            />
          </label>
        </div>

        <button
          onClick={addEntry}
          className="mt-5 rounded-full bg-indigo-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-400"
        >
          기록 추가
        </button>
      </section>

      <section className="flex flex-col gap-3">
        {sorted.length === 0 && (
          <p className="text-sm text-slate-500">아직 기록이 없어요.</p>
        )}
        {sorted.map((entry) => (
          <div
            key={entry.id}
            className="flex items-center justify-between rounded-xl border border-white/10 bg-slate-900/50 px-4 py-3"
          >
            <div>
              <p className="text-sm text-slate-200">
                {new Date(entry.bedtime).toLocaleString("ko-KR")} →{" "}
                {new Date(entry.wakeTime).toLocaleString("ko-KR")}
              </p>
              <p className="text-xs text-slate-500">
                {formatHours(durationHours(entry))} · 컨디션 {entry.quality}/5
                {entry.note ? ` · ${entry.note}` : ""}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-lg font-semibold text-indigo-300">
                {sleepScore(entry)}
              </span>
              <button
                onClick={() => removeEntry(entry.id)}
                className="text-xs text-slate-500 hover:text-red-400"
              >
                삭제
              </button>
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}
