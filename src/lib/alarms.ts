import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

export type Alarm = {
  id: string;
  time: string; // "HH:mm", target wake time
  wakeWindowMinutes: number; // smart window before target time
  days: boolean[]; // index 0 = Sunday .. 6 = Saturday
  enabled: boolean;
  notificationIds: string[];
};

export const dayLabels = ["일", "월", "화", "수", "목", "금", "토"];

export function newAlarm(): Alarm {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    time: "07:00",
    wakeWindowMinutes: 20,
    days: [true, true, true, true, true, true, true],
    enabled: true,
    notificationIds: [],
  };
}

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function ensureNotificationPermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

async function cancelIds(ids: string[]) {
  try {
    await Promise.all(ids.map((id) => Notifications.cancelScheduledNotificationAsync(id)));
  } catch (error) {
    console.warn("Failed to cancel scheduled notifications", error);
  }
}

// Schedules one repeating weekly notification per selected day, replacing
// any previously scheduled notifications for this alarm. Never throws — if
// notifications aren't available (e.g. running in a web preview, or the
// user denied permission), the alarm is still saved with an empty schedule.
export async function syncAlarmSchedule(alarm: Alarm): Promise<Alarm> {
  await cancelIds(alarm.notificationIds);

  if (!alarm.enabled) {
    return { ...alarm, notificationIds: [] };
  }

  try {
    const granted = await ensureNotificationPermission();
    if (!granted) {
      return { ...alarm, notificationIds: [] };
    }

    const [hour, minute] = alarm.time.split(":").map(Number);
    const ids: string[] = [];

    for (let day = 0; day < 7; day++) {
      if (!alarm.days[day]) continue;
      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: "일어날 시간이에요 ☀️",
          body:
            alarm.wakeWindowMinutes > 0
              ? `목표 기상 ${alarm.time} · 얕은 잠일 때 ${alarm.wakeWindowMinutes}분 전부터 깨워드려요`
              : `목표 기상 시간 ${alarm.time}`,
          sound: Platform.OS === "ios" ? "default" : undefined,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
          weekday: day + 1, // expo-notifications: 1 = Sunday
          hour,
          minute,
        },
      });
      ids.push(id);
    }

    return { ...alarm, notificationIds: ids };
  } catch (error) {
    console.warn("Failed to schedule alarm notifications", error);
    return { ...alarm, notificationIds: [] };
  }
}

export async function cancelAlarmSchedule(alarm: Alarm) {
  await cancelIds(alarm.notificationIds);
}
