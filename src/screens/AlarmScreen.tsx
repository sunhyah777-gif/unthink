import { useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import Slider from "@react-native-community/slider";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useAsyncStorage } from "../lib/asyncStorage";
import { Alarm, cancelAlarmSchedule, dayLabels, newAlarm, syncAlarmSchedule } from "../lib/alarms";
import { colors } from "../theme";

function timeToDate(time: string): Date {
  const [h, m] = time.split(":").map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d;
}

function dateToTime(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function AlarmScreen() {
  const [alarms, setAlarms] = useAsyncStorage<Alarm[]>("sleep-alarms", []);
  const [pickerAlarmId, setPickerAlarmId] = useState<string | null>(null);

  // Alarms are added/updated in local state immediately so the UI never
  // blocks on the notification permission prompt; the actual OS schedule
  // syncs in the background and patches in real notification ids once ready.
  function addAlarm() {
    const alarm = newAlarm();
    setAlarms((prev) => [...prev, alarm]);
    syncAlarmSchedule(alarm).then((synced) => {
      setAlarms((prev) => prev.map((a) => (a.id === alarm.id ? synced : a)));
    });
  }

  function updateAlarm(id: string, patch: Partial<Alarm>) {
    let merged: Alarm | undefined;
    setAlarms((prev) =>
      prev.map((a) => {
        if (a.id !== id) return a;
        merged = { ...a, ...patch };
        return merged;
      })
    );
    if (!merged) return;
    syncAlarmSchedule(merged).then((synced) => {
      setAlarms((prev) => prev.map((a) => (a.id === id ? synced : a)));
    });
  }

  function toggleDay(id: string, dayIndex: number) {
    const current = alarms.find((a) => a.id === id);
    if (!current) return;
    const days = current.days.map((d, i) => (i === dayIndex ? !d : d));
    updateAlarm(id, { days });
  }

  function removeAlarm(id: string) {
    const current = alarms.find((a) => a.id === id);
    if (current) cancelAlarmSchedule(current);
    setAlarms((prev) => prev.filter((a) => a.id !== id));
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>스마트 알람</Text>
          <Text style={styles.subtitle}>
            목표 기상 시간 전, 얕은 잠 구간에 깨워줄 준비를 해요.
          </Text>
        </View>
        <Pressable style={styles.addButton} onPress={addAlarm}>
          <Text style={styles.addButtonText}>+ 추가</Text>
        </Pressable>
      </View>

      {alarms.length === 0 && <Text style={styles.emptyText}>등록된 알람이 없어요.</Text>}

      {alarms.map((alarm) => (
        <View key={alarm.id} style={styles.card}>
          <View style={styles.timeRow}>
            <Pressable onPress={() => setPickerAlarmId(alarm.id)}>
              <Text style={styles.timeText}>{alarm.time}</Text>
            </Pressable>
            <Switch
              value={alarm.enabled}
              onValueChange={(enabled) => updateAlarm(alarm.id, { enabled })}
              trackColor={{ true: colors.accentStrong }}
            />
          </View>

          {pickerAlarmId === alarm.id && (
            <DateTimePicker
              value={timeToDate(alarm.time)}
              mode="time"
              display={Platform.OS === "ios" ? "spinner" : "default"}
              onChange={(_, selected) => {
                if (Platform.OS !== "ios") setPickerAlarmId(null);
                if (!selected) return;
                updateAlarm(alarm.id, { time: dateToTime(selected) });
              }}
            />
          )}
          {pickerAlarmId === alarm.id && Platform.OS === "ios" && (
            <Pressable onPress={() => setPickerAlarmId(null)} style={{ alignSelf: "flex-end" }}>
              <Text style={styles.doneText}>완료</Text>
            </Pressable>
          )}

          <Text style={styles.fieldLabel}>
            스마트 웨이크업 윈도우: {alarm.wakeWindowMinutes}분 전부터 얕은 잠일 때 깨움
          </Text>
          <Slider
            minimumValue={0}
            maximumValue={30}
            step={5}
            value={alarm.wakeWindowMinutes}
            onSlidingComplete={(v) => updateAlarm(alarm.id, { wakeWindowMinutes: v })}
            minimumTrackTintColor={colors.accentStrong}
            maximumTrackTintColor={colors.border}
          />

          <View style={styles.dayRow}>
            {dayLabels.map((label, i) => (
              <Pressable
                key={label}
                onPress={() => toggleDay(alarm.id, i)}
                style={[styles.dayChip, alarm.days[i] && styles.dayChipActive]}
              >
                <Text style={[styles.dayText, alarm.days[i] && styles.dayTextActive]}>
                  {label}
                </Text>
              </Pressable>
            ))}
          </View>

          <Pressable onPress={() => removeAlarm(alarm.id)}>
            <Text style={styles.deleteText}>알람 삭제</Text>
          </Pressable>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, gap: 16, paddingBottom: 40 },
  headerRow: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  title: { color: colors.text, fontSize: 22, fontWeight: "600" },
  subtitle: { color: colors.muted, fontSize: 13, marginTop: 4 },
  addButton: {
    backgroundColor: colors.accentStrong,
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  addButtonText: { color: "white", fontWeight: "600", fontSize: 13 },
  emptyText: { color: colors.muted, fontSize: 13 },
  card: { backgroundColor: colors.card, borderRadius: 20, padding: 20, gap: 10 },
  timeRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  timeText: { color: colors.text, fontSize: 32, fontWeight: "700" },
  doneText: { color: colors.accent, fontWeight: "600" },
  fieldLabel: { color: "#cbd5e1", fontSize: 13, marginTop: 8 },
  dayRow: { flexDirection: "row", gap: 6, marginTop: 4 },
  dayChip: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
  },
  dayChipActive: { backgroundColor: colors.accentStrong },
  dayText: { color: colors.muted, fontSize: 12 },
  dayTextActive: { color: "white" },
  deleteText: { color: colors.muted, fontSize: 12, marginTop: 4 },
});
