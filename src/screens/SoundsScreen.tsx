import { useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Slider from "@react-native-community/slider";
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from "expo-audio";
import { SoundId, sounds } from "../lib/sounds";
import { colors } from "../theme";

const timerOptions: (number | null)[] = [15, 30, 60, null];

export default function SoundsScreen() {
  const [playing, setPlaying] = useState<SoundId | null>(null);
  const [volume, setVolume] = useState(0.4);
  const [timerMinutes, setTimerMinutes] = useState<number | null>(null);
  const playerRef = useRef<AudioPlayer | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true });
    return () => {
      stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function stop() {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    playerRef.current?.remove();
    playerRef.current = null;
  }

  function armTimer(minutes: number) {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      stop();
      setPlaying(null);
    }, minutes * 60 * 1000);
  }

  function toggle(id: SoundId) {
    if (playing === id) {
      stop();
      setPlaying(null);
      return;
    }
    stop();
    const sound = sounds.find((s) => s.id === id)!;
    const player = createAudioPlayer(sound.file);
    player.loop = true;
    player.volume = volume;
    player.play();
    playerRef.current = player;
    setPlaying(id);
    if (timerMinutes) armTimer(timerMinutes);
  }

  function handleVolume(v: number) {
    setVolume(v);
    if (playerRef.current) playerRef.current.volume = v;
  }

  function handleTimer(minutes: number | null) {
    setTimerMinutes(minutes);
    if (playing && minutes) armTimer(minutes);
    if (timeoutRef.current && !minutes) clearTimeout(timeoutRef.current);
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>사운드</Text>
      <Text style={styles.subtitle}>백색소음과 모노럴 비트로 수면을 도와드려요.</Text>

      <View style={styles.card}>
        <Text style={styles.fieldLabel}>볼륨</Text>
        <Slider
          minimumValue={0}
          maximumValue={1}
          value={volume}
          onValueChange={handleVolume}
          minimumTrackTintColor={colors.accentStrong}
          maximumTrackTintColor={colors.border}
        />

        <Text style={[styles.fieldLabel, { marginTop: 12 }]}>수면 타이머</Text>
        <View style={styles.timerRow}>
          {timerOptions.map((m) => (
            <Pressable
              key={String(m)}
              onPress={() => handleTimer(m)}
              style={[styles.timerChip, timerMinutes === m && styles.timerChipActive]}
            >
              <Text
                style={[styles.timerChipText, timerMinutes === m && styles.timerChipTextActive]}
              >
                {m ? `${m}분` : "끄지 않음"}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={{ gap: 12 }}>
        {sounds.map((sound) => {
          const isPlaying = playing === sound.id;
          return (
            <Pressable
              key={sound.id}
              onPress={() => toggle(sound.id)}
              style={[styles.soundCard, isPlaying && styles.soundCardActive]}
            >
              <Text style={styles.soundEmoji}>{sound.emoji}</Text>
              <Text style={styles.soundTitle}>{sound.title}</Text>
              <Text style={styles.soundDesc}>{sound.desc}</Text>
              <Text style={styles.soundStatus}>
                {isPlaying ? "재생 중 · 탭하여 정지" : "탭하여 재생"}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, gap: 16, paddingBottom: 40 },
  title: { color: colors.text, fontSize: 22, fontWeight: "600" },
  subtitle: { color: colors.muted, fontSize: 13 },
  card: { backgroundColor: colors.card, borderRadius: 20, padding: 20 },
  fieldLabel: { color: "#cbd5e1", fontSize: 13, marginBottom: 4 },
  timerRow: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  timerChip: {
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: colors.background,
  },
  timerChipActive: { backgroundColor: colors.accentStrong },
  timerChipText: { color: colors.muted, fontSize: 12 },
  timerChipTextActive: { color: "white" },
  soundCard: {
    backgroundColor: colors.card,
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: "transparent",
  },
  soundCardActive: { borderColor: colors.accentStrong, backgroundColor: "rgba(99,102,241,0.12)" },
  soundEmoji: { fontSize: 22 },
  soundTitle: { color: colors.text, fontWeight: "600", fontSize: 16, marginTop: 4 },
  soundDesc: { color: colors.muted, fontSize: 13, marginTop: 2 },
  soundStatus: { color: colors.accent, fontSize: 12, marginTop: 8 },
});
