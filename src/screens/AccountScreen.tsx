import { useState } from "react";
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useAuth } from "../context/AuthContext";
import { pullCloudDataToLocal, pushLocalDataToCloud } from "../lib/cloudSync";
import { colors } from "../theme";

export default function AccountScreen() {
  const { user, initializing, isConfigured, providers, signInWithGoogle, signInWithKakao, signInWithNaver, signOutUser } =
    useAuth();
  const [busy, setBusy] = useState(false);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    try {
      await action();
    } catch (error) {
      Alert.alert("오류", error instanceof Error ? error.message : "알 수 없는 오류가 발생했어요.");
    } finally {
      setBusy(false);
    }
  }

  async function handleBackup() {
    if (!user) return;
    await run(() => pushLocalDataToCloud(user.uid));
    Alert.alert("완료", "이 기기의 수면 기록을 클라우드에 백업했어요.");
  }

  async function handleRestore() {
    if (!user) return;
    Alert.alert("복원하시겠어요?", "클라우드에 저장된 데이터로 이 기기의 기록을 덮어써요.", [
      { text: "취소", style: "cancel" },
      {
        text: "복원",
        style: "destructive",
        onPress: () =>
          run(() => pullCloudDataToLocal(user.uid)).then(() => Alert.alert("완료", "클라우드 데이터를 불러왔어요.")),
      },
    ]);
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={{ gap: 4 }}>
        <Text style={styles.title}>계정</Text>
        <Text style={styles.subtitle}>
          로그인하면 수면 기록을 클라우드에 백업하고 다른 기기에서도 볼 수 있어요. 로그인하지 않아도 앱은 그대로 쓸 수 있어요.
        </Text>
      </View>

      {!isConfigured && (
        <View style={styles.noticeCard}>
          <Text style={styles.noticeText}>
            아직 로그인 기능이 설정되지 않았어요. Firebase 프로젝트를 만들고 .env에 키를 넣으면 활성화돼요.
          </Text>
        </View>
      )}

      {isConfigured && initializing && <ActivityIndicator color={colors.accent} />}

      {isConfigured && !initializing && !user && (
        <View style={{ gap: 12 }}>
          <ProviderButton
            label="Google로 로그인"
            enabled={providers.google}
            bg="#ffffff"
            textColor="#1f1f1f"
            border={colors.border}
            onPress={() => run(signInWithGoogle)}
          />
          <ProviderButton
            label="카카오로 로그인"
            enabled={providers.kakao}
            bg="#FEE500"
            textColor="#191919"
            onPress={() => run(signInWithKakao)}
          />
          <ProviderButton
            label="네이버로 로그인"
            enabled={providers.naver}
            bg="#03C75A"
            textColor="#ffffff"
            onPress={() => run(signInWithNaver)}
          />
        </View>
      )}

      {isConfigured && !initializing && user && (
        <View style={styles.card}>
          <Text style={styles.userText}>{user.email ?? user.uid}</Text>
          <Text style={styles.userSub}>로그인됨</Text>

          <Pressable style={styles.actionButton} onPress={handleBackup}>
            <Text style={styles.actionButtonText}>지금 백업하기</Text>
          </Pressable>
          <Pressable style={[styles.actionButton, styles.actionButtonSecondary]} onPress={handleRestore}>
            <Text style={styles.actionButtonText}>클라우드에서 복원하기</Text>
          </Pressable>
          <Pressable onPress={() => run(signOutUser)}>
            <Text style={styles.signOutText}>로그아웃</Text>
          </Pressable>
        </View>
      )}

      {busy && <ActivityIndicator color={colors.accent} />}
    </ScrollView>
  );
}

function ProviderButton({
  label,
  enabled,
  bg,
  textColor,
  border,
  onPress,
}: {
  label: string;
  enabled: boolean;
  bg: string;
  textColor: string;
  border?: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      disabled={!enabled}
      onPress={onPress}
      style={[
        styles.providerButton,
        { backgroundColor: bg, borderColor: border ?? "transparent", opacity: enabled ? 1 : 0.4 },
      ]}
    >
      <Text style={[styles.providerButtonText, { color: textColor }]}>
        {enabled ? label : `${label} (설정 필요)`}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, gap: 16, paddingBottom: 40 },
  title: { color: colors.text, fontSize: 22, fontWeight: "600" },
  subtitle: { color: colors.muted, fontSize: 13 },
  noticeCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    padding: 16,
  },
  noticeText: { color: colors.muted, fontSize: 13 },
  providerButton: {
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: "center",
    borderWidth: 1,
  },
  providerButtonText: { fontSize: 15, fontWeight: "600" },
  card: { backgroundColor: colors.card, borderRadius: 20, padding: 20, gap: 12 },
  userText: { color: colors.text, fontSize: 16, fontWeight: "600" },
  userSub: { color: colors.muted, fontSize: 13 },
  actionButton: {
    backgroundColor: colors.accentStrong,
    borderRadius: 999,
    paddingVertical: 12,
    alignItems: "center",
  },
  actionButtonSecondary: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  actionButtonText: { color: "white", fontWeight: "600" },
  signOutText: { color: colors.danger, fontSize: 13, textAlign: "center" },
});
