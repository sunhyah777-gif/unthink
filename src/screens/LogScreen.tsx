import { useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import Slider from "@react-native-community/slider";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useAsyncStorage } from "../lib/asyncStorage";
import {
  SleepEntry,
  durationHours,
  formatHours,
  sleepScore,
  sortByBedtimeDesc,
} from "../lib/sleep";
import { colors } from "../theme";

function defaultBedtime() {
  const d = new Date();
  d.setHours(d.getHours() - 8, 0, 0, 0);
  return d;
}

export default function LogScreen() {
  const [entries, setEntries] = useAsyncStorage<SleepEntry[]>("sleep-entries", []);
  const [bedtime, setBedtime] = useState(defaultBedtime());
  const [wakeTime, setWakeTime] = useState(new Date());
  const [quality, setQuality] = useState(3);
  const [note, setNote] = useState("");
  const [pickerTarget, setPickerTarget] = useState<"bedtime" | "wakeTime" | null>(null);

  function addEntry() {
    const entry: SleepEntry = {
      id: `${Date.now()}`,
      bedtime: bedtime.toISOString(),
      wakeTime: wakeTime.toISOString(),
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
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>수면 기록</Text>
      <Text style={styles.subtitle}>취침/기상 시간과 컨디션을 남겨보세요.</Text>

      <View style={styles.card}>
        <DateField
          label="취침 시간"
          value={bedtime}
          onPress={() => setPickerTarget("bedtime")}
        />
        <DateField
          label="기상 시간"
          value={wakeTime}
          onPress={() => setPickerTarget("wakeTime")}
        />

        {pickerTarget && (
          <DateTimePicker
            value={pickerTarget === "bedtime" ? bedtime : wakeTime}
            mode="datetime"
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onChange={(_, selected) => {
              if (Platform.OS !== "ios") setPickerTarget(null);
              if (!selected) return;
              if (pickerTarget === "bedtime") setBedtime(selected);
              else setWakeTime(selected);
            }}
          />
        )}
        {pickerTarget === "bedtime" && Platform.OS === "ios" && (
          <Pressable onPress={() => setPickerTarget(null)} style={styles.doneButton}>
            <Text style={styles.doneButtonText}>완료</Text>
          </Pressable>
        )}
        {pickerTarget === "wakeTime" && Platform.OS === "ios" && (
          <Pressable onPress={() => setPickerTarget(null)} style={styles.doneButton}>
            <Text style={styles.doneButtonText}>완료</Text>
          </Pressable>
        )}

        <Text style={styles.fieldLabel}>기상 컨디션 ({quality}/5)</Text>
        <Slider
          minimumValue={1}
          maximumValue={5}
          step={1}
          value={quality}
          onValueChange={setQuality}
          minimumTrackTintColor={colors.accentStrong}
          maximumTrackTintColor={colors.border}
        />

        <Text style={styles.fieldLabel}>메모 (선택)</Text>
        <TextInput
          value={note}
          onChangeText={setNote}
          placeholder="예: 코골이 심했음, 늦게 잠듦"
          placeholderTextColor={colors.muted}
          style={styles.input}
        />

        <Pressable style={styles.addButton} onPress={addEntry}>
          <Text style={styles.addButtonText}>기록 추가</Text>
        </Pressable>
      </View>

      <View style={{ gap: 10 }}>
        {sorted.length === 0 && <Text style={styles.emptyText}>아직 기록이 없어요.</Text>}
        {sorted.map((entry) => (
          <View key={entry.id} style={styles.entryRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.entryTime}>
                {new Date(entry.bedtime).toLocaleString("ko-KR")} {"->"}{" "}
                {new Date(entry.wakeTime).toLocaleString("ko-KR")}
              </Text>
              <Text style={styles.entryMeta}>
                {formatHours(durationHours(entry))} · 컨디션 {entry.quality}/5
                {entry.note ? ` · ${entry.note}` : ""}
              </Text>
            </View>
            <Text style={styles.entryScore}>{sleepScore(entry)}</Text>
            <Pressable onPress={() => removeEntry(entry.id)}>
              <Text style={styles.deleteText}>삭제</Text>
            </Pressable>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

function DateField({
  label,
  value,
  onPress,
}: {
  label: string;
  value: Date;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.dateBox}>
        <Text style={styles.dateText}>{value.toLocaleString("ko-KR")}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, gap: 16, paddingBottom: 40 },
  title: { color: colors.text, fontSize: 22, fontWeight: "600" },
  subtitle: { color: colors.muted, fontSize: 13 },
  card: { backgroundColor: colors.card, borderRadius: 20, padding: 20, gap: 10 },
  fieldLabel: { color: "#cbd5e1", fontSize: 13, marginTop: 8 },
  dateBox: {
    backgroundColor: colors.background,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginTop: 4,
  },
  dateText: { color: colors.text },
  doneButton: { alignSelf: "flex-end" },
  doneButtonText: { color: colors.accent, fontWeight: "600" },
  input: {
    backgroundColor: colors.background,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 10,
    paddingHorizontal: 12,
    color: colors.text,
    marginTop: 4,
  },
  addButton: {
    backgroundColor: colors.accentStrong,
    borderRadius: 999,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 8,
  },
  addButtonText: { color: "white", fontWeight: "600" },
  emptyText: { color: colors.muted, fontSize: 13 },
  entryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 14,
  },
  entryTime: { color: "#e2e8f0", fontSize: 13 },
  entryMeta: { color: colors.muted, fontSize: 12, marginTop: 2 },
  entryScore: { color: colors.accent, fontSize: 18, fontWeight: "700" },
  deleteText: { color: colors.muted, fontSize: 12 },
});
