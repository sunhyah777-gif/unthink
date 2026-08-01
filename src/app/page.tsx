"use client";

import Link from "next/link";
import { useLocalStorage } from "@/lib/storage";
import {
  SleepEntry,
  averageScore,
  durationHours,
  formatHours,
  sleepScore,
  sortByBedtimeDesc,
} from "@/lib/sleep";

export default function Home() {
  const [entries] = useLocalStorage<SleepEntry[]>("sleep-entries", []);
  const sorted = sortByBedtimeDesc(entries);
  const latest = sorted[0];
  const recentWeek = sorted.slice(0, 7);
  const weeklyAverage = averageScore(recentWeek);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-6 py-10">
      <section>
        <p className="text-sm text-indigo-300">오늘 밤, 더 깊은 잠으로</p>
        <h1 className="mt-1 text-2xl font-semibold text-slate-50">
          {latest ? "최근 수면 요약" : "첫 수면 기록을 시작해보세요"}
        </h1>
      </section>

      {latest ? (
        <section className="rounded-2xl border border-white/10 bg-slate-900/60 p-6">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-sm text-slate-400">수면 점수</p>
              <p className="text-5xl font-bold text-indigo-300">{sleepScore(latest)}</p>
            </div>
            <div className="text-right text-sm text-slate-400">
              <p>{formatHours(durationHours(latest))} 수면</p>
              <p>최근 7일 평균 {weeklyAverage}점</p>
            </div>
          </div>

          <div className="mt-6 flex items-end gap-2">
            {[...recentWeek].reverse().map((entry) => {
              const score = sleepScore(entry);
              return (
                <div key={entry.id} className="flex flex-1 flex-col items-center gap-1">
                  <div
                    className="w-full rounded-t-md bg-indigo-500/70"
                    style={{ height: `${Math.max(6, score)}px` }}
                    title={`${score}점`}
                  />
                  <span className="text-[10px] text-slate-500">
                    {new Date(entry.bedtime).toLocaleDateString("ko-KR", {
                      weekday: "short",
                    })}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      ) : (
        <section className="rounded-2xl border border-dashed border-white/15 bg-slate-900/40 p-6 text-center text-slate-400">
          아직 기록이 없어요. 취침/기상 시간을 기록하면 수면 점수를 볼 수 있어요.
        </section>
      )}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <QuickLink href="/log" emoji="📝" title="수면 기록" desc="취침/기상 시간 남기기" />
        <QuickLink href="/sounds" emoji="🌊" title="사운드" desc="백색소음 · 모노럴 비트" />
        <QuickLink href="/alarm" emoji="⏰" title="스마트 알람" desc="기상 알람 설정" />
      </section>
    </main>
  );
}

function QuickLink({
  href,
  emoji,
  title,
  desc,
}: {
  href: string;
  emoji: string;
  title: string;
  desc: string;
}) {
  return (
    <Link
      href={href}
      className="flex flex-col gap-1 rounded-2xl border border-white/10 bg-slate-900/60 p-5 transition-colors hover:border-indigo-400/40 hover:bg-slate-900"
    >
      <span className="text-2xl">{emoji}</span>
      <span className="font-medium text-slate-50">{title}</span>
      <span className="text-sm text-slate-400">{desc}</span>
    </Link>
  );
}
