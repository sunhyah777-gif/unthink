export type SoundId = "white" | "brown" | "rain" | "monaural-delta" | "monaural-theta";

export const sounds: {
  id: SoundId;
  emoji: string;
  title: string;
  desc: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  file: any;
}[] = [
  {
    id: "white",
    emoji: "📻",
    title: "화이트 노이즈",
    desc: "일정한 잡음으로 주변 소리 차단",
    file: require("../../assets/sounds/white.wav"),
  },
  {
    id: "brown",
    emoji: "🌲",
    title: "브라운 노이즈",
    desc: "더 낮고 부드러운 저음 노이즈",
    file: require("../../assets/sounds/brown.wav"),
  },
  {
    id: "rain",
    emoji: "🌧️",
    title: "빗소리",
    desc: "필터링된 노이즈로 만든 빗소리",
    file: require("../../assets/sounds/rain.wav"),
  },
  {
    id: "monaural-delta",
    emoji: "🌀",
    title: "모노럴 비트 (델타)",
    desc: "깊은 수면에 맞춘 2Hz 비트",
    file: require("../../assets/sounds/monaural-delta.wav"),
  },
  {
    id: "monaural-theta",
    emoji: "💫",
    title: "모노럴 비트 (세타)",
    desc: "이완/수면 진입에 맞춘 6Hz 비트",
    file: require("../../assets/sounds/monaural-theta.wav"),
  },
];
