import { useTheme } from "@/src/context/ThemeContext";
import Icons from "@expo/vector-icons/MaterialIcons";
import { DefaultScreenOptions, getThemeColors } from "@style/theme";
import { Tabs } from "expo-router";

const TabLayout = () => {
  const { isDark } = useTheme();
  const themeColors = getThemeColors(isDark);

  return (
    <Tabs
      screenOptions={{
        ...DefaultScreenOptions,
        tabBarStyle: {
          backgroundColor: themeColors.card,
          borderTopColor: themeColors.border,
        },
      }}
    >
      <Tabs.Screen
        name="attendances"
        options={{
          title: "Aanwezigheid",
          tabBarIcon: ({ color, size }) => (
            <Icons size={size} name="check-circle" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="qrs"
        options={{
          title: "Scan",
          tabBarIcon: ({ color, size }) => (
            <Icons size={size} name="qr-code-scanner" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Instellingen",
          tabBarIcon: ({ color, size }) => (
            <Icons size={size} name="settings" color={color} />
          ),
        }}
      />
    </Tabs>
  );
};

export default TabLayout;
