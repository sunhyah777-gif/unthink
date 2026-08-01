import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useAsyncStorage } from "../lib/asyncStorage";
import {
  SleepEntry,
  averageScore,
  durationHours,
  formatHours,
  sleepScore,
  sortByBedtimeDesc,
} from "../lib/sleep";
import { colors } from "../theme";

export default function HomeScreen() {
  const [entries] = useAsyncStorage<SleepEntry[]>("sleep-entries", []);
  const sorted = sortByBedtimeDesc(entries);
  const latest = sorted[0];
  const recentWeek = sorted.slice(0, 7);
  const weeklyAverage = averageScore(recentWeek);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.eyebrow}>오늘 밤, 더 깊은 잠으로</Text>
      <Text style={styles.title}>
        {latest ? "최근 수면 요약" : "첫 수면 기록을 시작해보세요"}
      </Text>

      {latest ? (
        <View style={styles.card}>
          <View style={styles.scoreRow}>
            <View>
              <Text style={styles.label}>수면 점수</Text>
              <Text style={styles.score}>{sleepScore(latest)}</Text>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Text style={styles.metaText}>{formatHours(durationHours(latest))} 수면</Text>
              <Text style={styles.metaText}>최근 7일 평균 {weeklyAverage}점</Text>
            </View>
          </View>

          <View style={styles.chartRow}>
            {[...recentWeek].reverse().map((entry) => {
              const score = sleepScore(entry);
              return (
                <View key={entry.id} style={styles.chartCol}>
                  <View style={[styles.bar, { height: Math.max(6, score) }]} />
                  <Text style={styles.chartLabel}>
                    {new Date(entry.bedtime).toLocaleDateString("ko-KR", { weekday: "short" })}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      ) : (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>
            아직 기록이 없어요. 취침/기상 시간을 기록하면 수면 점수를 볼 수 있어요.
          </Text>
        </View>
      )}

      <View style={styles.quickGrid}>
        <QuickLink to="Log" emoji="📝" title="수면 기록" desc="취침/기상 시간 남기기" />
        <QuickLink to="Sounds" emoji="🌊" title="사운드" desc="백색소음 · 모노럴 비트" />
        <QuickLink to="Alarm" emoji="⏰" title="스마트 알람" desc="기상 알람 설정" />
      </View>
    </ScrollView>
  );
}

function QuickLink({
  to,
  emoji,
  title,
  desc,
}: {
  to: string;
  emoji: string;
  title: string;
  desc: string;
}) {
  const navigation = useNavigation<any>();
  return (
    <Pressable style={styles.quickLink} onPress={() => navigation.navigate(to)}>
      <Text style={styles.quickEmoji}>{emoji}</Text>
      <Text style={styles.quickTitle}>{title}</Text>
      <Text style={styles.quickDesc}>{desc}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, gap: 16, paddingBottom: 40 },
  eyebrow: { color: colors.accent, fontSize: 13 },
  title: { color: colors.text, fontSize: 22, fontWeight: "600" },
  card: { backgroundColor: colors.card, borderRadius: 20, padding: 20, gap: 16 },
  scoreRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" },
  label: { color: colors.muted, fontSize: 13 },
  score: { color: colors.accent, fontSize: 44, fontWeight: "700" },
  metaText: { color: colors.muted, fontSize: 13 },
  chartRow: { flexDirection: "row", alignItems: "flex-end", gap: 8 },
  chartCol: { flex: 1, alignItems: "center", gap: 4 },
  bar: { width: "100%", backgroundColor: colors.accentDim, borderRadius: 4, minHeight: 6 },
  chartLabel: { color: colors.muted, fontSize: 10 },
  emptyCard: {
    borderRadius: 20,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.border,
    padding: 24,
  },
  emptyText: { color: colors.muted, textAlign: "center" },
  quickGrid: { gap: 12 },
  quickLink: {
    backgroundColor: colors.card,
    borderRadius: 18,
    padding: 18,
    gap: 4,
  },
  quickEmoji: { fontSize: 22 },
  quickTitle: { color: colors.text, fontWeight: "600", fontSize: 16 },
  quickDesc: { color: colors.muted, fontSize: 13 },
});
