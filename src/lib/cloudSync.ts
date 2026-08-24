import AsyncStorage from "@react-native-async-storage/async-storage";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "./firebase";

const SYNCED_KEYS = ["sleep-entries", "sleep-alarms"] as const;

// One doc per signed-in user, holding a full snapshot of their local data.
// This is intentionally a simple last-write-wins backup/restore, not a
// merge — good enough for "back up my one phone's data", not for editing
// the same account from two devices at once.
export async function pushLocalDataToCloud(uid: string): Promise<void> {
  if (!db) throw new Error("Firebase가 아직 설정되지 않았어요.");
  const snapshot: Record<string, unknown> = {};
  for (const key of SYNCED_KEYS) {
    const raw = await AsyncStorage.getItem(key);
    snapshot[key] = raw ? JSON.parse(raw) : null;
  }
  await setDoc(doc(db, "users", uid), {
    ...snapshot,
    updatedAt: new Date().toISOString(),
  });
}

export async function pullCloudDataToLocal(uid: string): Promise<void> {
  if (!db) throw new Error("Firebase가 아직 설정되지 않았어요.");
  const snap = await getDoc(doc(db, "users", uid));
  if (!snap.exists()) return;
  const data = snap.data();
  for (const key of SYNCED_KEYS) {
    if (data[key] != null) {
      await AsyncStorage.setItem(key, JSON.stringify(data[key]));
    }
  }
}
