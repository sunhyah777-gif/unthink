import { StatusBar } from "expo-status-bar";
import { NavigationContainer, DarkTheme } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Text } from "react-native";
import HomeScreen from "./src/screens/HomeScreen";
import LogScreen from "./src/screens/LogScreen";
import SoundsScreen from "./src/screens/SoundsScreen";
import AlarmScreen from "./src/screens/AlarmScreen";
import AccountScreen from "./src/screens/AccountScreen";
import { AuthProvider } from "./src/context/AuthContext";
import { colors } from "./src/theme";

const Tab = createBottomTabNavigator();

const navTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: colors.background,
    card: colors.card,
    border: colors.border,
    primary: colors.accentStrong,
    text: colors.text,
  },
};

const icons: Record<string, string> = {
  Home: "🌙",
  Log: "📝",
  Sounds: "🌊",
  Alarm: "⏰",
  Account: "👤",
};

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer theme={navTheme}>
        <StatusBar style="light" />
        <Tab.Navigator
          screenOptions={({ route }) => ({
            headerStyle: { backgroundColor: colors.background },
            headerTitleStyle: { color: colors.text },
            tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border },
            tabBarActiveTintColor: colors.accent,
            tabBarInactiveTintColor: colors.muted,
            tabBarIcon: () => <Text style={{ fontSize: 18 }}>{icons[route.name]}</Text>,
          })}
        >
          <Tab.Screen
            name="Home"
            component={HomeScreen}
            options={{ title: "Unthink Sleep", tabBarLabel: "홈" }}
          />
          <Tab.Screen
            name="Log"
            component={LogScreen}
            options={{ title: "수면 기록", tabBarLabel: "수면 기록" }}
          />
          <Tab.Screen
            name="Sounds"
            component={SoundsScreen}
            options={{ title: "사운드", tabBarLabel: "사운드" }}
          />
          <Tab.Screen
            name="Alarm"
            component={AlarmScreen}
            options={{ title: "스마트 알람", tabBarLabel: "알람" }}
          />
          <Tab.Screen
            name="Account"
            component={AccountScreen}
            options={{ title: "계정", tabBarLabel: "계정" }}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </AuthProvider>
  );
}
