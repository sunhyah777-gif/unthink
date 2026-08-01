"use client";

import { useEffect, useRef, useState } from "react";
import { SoundId, playSound, setVolume, stopSound } from "@/lib/soundEngine";

const sounds: { id: SoundId; emoji: string; title: string; desc: string }[] = [
  { id: "white", emoji: "📻", title: "화이트 노이즈", desc: "일정한 잡음으로 주변 소리 차단" },
  { id: "brown", emoji: "🌲", title: "브라운 노이즈", desc: "더 낮고 부드러운 저음 노이즈" },
  { id: "rain", emoji: "🌧️", title: "빗소리", desc: "필터링된 노이즈로 만든 빗소리" },
  {
    id: "monaural-delta",
    emoji: "🌀",
    title: "모노럴 비트 (델타)",
    desc: "깊은 수면에 맞춘 2Hz 비트",
  },
  {
    id: "monaural-theta",
    emoji: "💫",
    title: "모노럴 비트 (세타)",
    desc: "이완/수면 진입에 맞춘 6Hz 비트",
  },
];

export default function SoundsPage() {
  const [playing, setPlaying] = useState<SoundId | null>(null);
  const [volume, setVolumeState] = useState(0.4);
  const [timerMinutes, setTimerMinutes] = useState<number | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      stopSound();
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  function toggle(id: SoundId) {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (playing === id) {
      stopSound();
      setPlaying(null);
      setTimerMinutes(null);
      return;
    }
    playSound(id, volume);
    setPlaying(id);
    if (timerMinutes) armTimer(timerMinutes);
  }

  function armTimer(minutes: number) {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      stopSound();
      setPlaying(null);
    }, minutes * 60 * 1000);
  }

  function handleVolume(v: number) {
    setVolumeState(v);
    setVolume(v);
  }

  function handleTimer(minutes: number | null) {
    setTimerMinutes(minutes);
    if (playing && minutes) armTimer(minutes);
    if (timeoutRef.current && !minutes) clearTimeout(timeoutRef.current);
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-6 py-10">
      <section>
        <h1 className="text-2xl font-semibold text-slate-50">사운드</h1>
        <p className="mt-1 text-sm text-slate-400">
          백색소음과 모노럴 비트로 수면을 도와드려요.
        </p>
      </section>

      <section className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-slate-900/60 p-6">
        <label className="flex flex-col gap-2 text-sm text-slate-300">
          볼륨
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => handleVolume(Number(e.target.value))}
          />
        </label>
        <div className="flex items-center gap-2 text-sm text-slate-300">
          <span>수면 타이머</span>
          {[15, 30, 60, null].map((m) => (
            <button
              key={String(m)}
              onClick={() => handleTimer(m)}
              className={`rounded-full px-3 py-1 text-xs transition-colors ${
                timerMinutes === m
                  ? "bg-indigo-500 text-white"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              {m ? `${m}분` : "끄지 않음"}
            </button>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {sounds.map((sound) => {
          const isPlaying = playing === sound.id;
          return (
            <button
              key={sound.id}
              onClick={() => toggle(sound.id)}
              className={`flex flex-col items-start gap-1 rounded-2xl border p-5 text-left transition-colors ${
                isPlaying
                  ? "border-indigo-400/60 bg-indigo-500/10"
                  : "border-white/10 bg-slate-900/60 hover:border-white/20"
              }`}
            >
              <span className="text-2xl">{sound.emoji}</span>
              <span className="font-medium text-slate-50">{sound.title}</span>
              <span className="text-sm text-slate-400">{sound.desc}</span>
              <span className="mt-2 text-xs text-indigo-300">
                {isPlaying ? "⏸ 재생 중 · 탭하여 정지" : "▶ 탭하여 재생"}
              </span>
            </button>
          );
        })}
      </section>
    </main>
  );
}
