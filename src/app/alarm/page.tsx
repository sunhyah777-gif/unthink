"use client";

import { useEffect, useState } from "react";
import { useLocalStorage } from "@/lib/storage";

type Alarm = {
  id: string;
  time: string; // HH:mm, target wake time
  wakeWindowMinutes: number; // smart window before target time
  days: boolean[]; // Sun..Sat
  enabled: boolean;
};

const dayLabels = ["일", "월", "화", "수", "목", "금", "토"];

function newAlarm(): Alarm {
  return {
    id: crypto.randomUUID(),
    time: "07:00",
    wakeWindowMinutes: 20,
    days: [true, true, true, true, true, true, true],
    enabled: true,
  };
}

function minutesUntil(time: string): number {
  const [h, m] = time.split(":").map(Number);
  const now = new Date();
  const target = new Date();
  target.setHours(h, m, 0, 0);
  if (target.getTime() <= now.getTime()) target.setDate(target.getDate() + 1);
  return Math.round((target.getTime() - now.getTime()) / 60000);
}

export default function AlarmPage() {
  const [alarms, setAlarms] = useLocalStorage<Alarm[]>("sleep-alarms", []);
  const [, forceTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => forceTick((n) => n + 1), 30_000);
    return () => clearInterval(id);
  }, []);

  function addAlarm() {
    setAlarms((prev) => [...prev, newAlarm()]);
  }

  function updateAlarm(id: string, patch: Partial<Alarm>) {
    setAlarms((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  }

  function toggleDay(id: string, dayIndex: number) {
    setAlarms((prev) =>
      prev.map((a) =>
        a.id === id
          ? { ...a, days: a.days.map((d, i) => (i === dayIndex ? !d : d)) }
          : a
      )
    );
  }

  function removeAlarm(id: string) {
    setAlarms((prev) => prev.filter((a) => a.id !== id));
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-6 py-10">
      <section className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-50">스마트 알람</h1>
          <p className="mt-1 text-sm text-slate-400">
            목표 기상 시간 전, 얕은 잠 구간에 깨워줄 준비를 해요.
          </p>
        </div>
        <button
          onClick={addAlarm}
          className="rounded-full bg-indigo-500 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-400"
        >
          + 알람 추가
        </button>
      </section>

      <section className="flex flex-col gap-4">
        {alarms.length === 0 && (
          <p className="text-sm text-slate-500">등록된 알람이 없어요.</p>
        )}
        {alarms.map((alarm) => (
          <div
            key={alarm.id}
            className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-slate-900/60 p-6"
          >
            <div className="flex items-center justify-between">
              <input
                type="time"
                value={alarm.time}
                onChange={(e) => updateAlarm(alarm.id, { time: e.target.value })}
                className="rounded-lg border border-white/10 bg-slate-950 px-3 py-2 text-2xl font-semibold text-slate-100"
              />
              <label className="flex items-center gap-2 text-sm text-slate-300">
                <input
                  type="checkbox"
                  checked={alarm.enabled}
                  onChange={(e) => updateAlarm(alarm.id, { enabled: e.target.checked })}
                />
                활성화
              </label>
            </div>

            {alarm.enabled && (
              <p className="text-xs text-indigo-300">
                이 화면을 열어두면 {minutesUntil(alarm.time)}분 후 알람이 울려요.
              </p>
            )}

            <label className="flex flex-col gap-1 text-sm text-slate-300">
              스마트 웨이크업 윈도우: {alarm.wakeWindowMinutes}분 전부터 얕은 잠일 때 깨움
              <input
                type="range"
                min={0}
                max={30}
                step={5}
                value={alarm.wakeWindowMinutes}
                onChange={(e) =>
                  updateAlarm(alarm.id, { wakeWindowMinutes: Number(e.target.value) })
                }
              />
            </label>

            <div className="flex gap-1">
              {dayLabels.map((label, i) => (
                <button
                  key={label}
                  onClick={() => toggleDay(alarm.id, i)}
                  className={`h-8 w-8 rounded-full text-xs transition-colors ${
                    alarm.days[i]
                      ? "bg-indigo-500 text-white"
                      : "bg-slate-800 text-slate-400"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <button
              onClick={() => removeAlarm(alarm.id)}
              className="self-start text-xs text-slate-500 hover:text-red-400"
            >
              알람 삭제
            </button>
          </div>
        ))}
      </section>
    </main>
  );
}
