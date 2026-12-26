import React, { createContext, useContext, useEffect, useState } from "react";
import { TouchableOpacity, Text, StyleSheet } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import AppIcon from "../components/AppIcon";
import { HUB_THEME } from "../../theme/hubTheme";

export const LIGHT_COLORS = {
  mode: "light",
  background: "#FFFFFF",
  surface: "#FFFFFF",
  surfaceAlt: "#FFF0F6",
  primary: "#E80071",
  primarySoft: "#FFE4F0",
  accent: "#C2005B",
  text: "#111111",
  textSecondary: "#4A4A4A",
  textMuted: "#666666",
  border: "#E5E5E5",
  headerBg: "#FFFFFF",
  headerText: "#111111",
  tabBg: "#111111",
  tabText: "#FFFFFF",
  badgeBg: "#FFE4F0",
  badgeText: "#C2005B",
  danger: "#B0003A",
  dangerSoft: "#FFE4EC",
  warning: "#B45309",
  warningSoft: "#FEF3C7",
  inputBg: "#F7F7F7",
  shadow: "#111111",
};

export const DARK_COLORS = {
  mode: "dark",
  background: "#000000",
  surface: "#141414",
  surfaceAlt: "#1F1F1F",
  primary: "#FF3B9A",
  primarySoft: "#3B0A22",
  accent: "#E80071",
  text: "#FFFFFF",
  textSecondary: "#E0E0E0",
  textMuted: "#A3A3A3",
  border: "#3A3A3A",
  headerBg: "#0A0A0A",
  headerText: "#FFFFFF",
  tabBg: "#141414",
  tabText: "#FFFFFF",
  badgeBg: "#3B0A22",
  badgeText: "#FF70B5",
  danger: "#FF6B8A",
  dangerSoft: "#3D0E1B",
  warning: "#FBBF24",
  warningSoft: "#3B2600",
  inputBg: "#1F1F1F",
  shadow: "#000000",
};

const ThemeContext = createContext({
  isDark: false,
  colors: LIGHT_COLORS,
  toggleTheme: () => {},
});

export function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem("app_theme_mode").then((saved) => {
      if (saved === "dark") setIsDark(true);
    });
  }, []);

  const toggleTheme = async () => {
    const next = !isDark;
    setIsDark(next);
    await AsyncStorage.setItem("app_theme_mode", next ? "dark" : "light");
  };

  const colors = isDark ? DARK_COLORS : LIGHT_COLORS;

  return (
    <ThemeContext.Provider value={{ isDark, colors, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useAppTheme() {
  return useContext(ThemeContext);
}

export function ThemeToggleButton({ style }) {
  const { isDark, colors, toggleTheme } = useAppTheme();

  return (
    <TouchableOpacity
      onPress={toggleTheme}
      activeOpacity={0.8}
      style={[
        styles.toggleBtn,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
        style,
      ]}
    >
      <AppIcon
        name={isDark ? "sun" : "moon"}
        size={14}
        color={colors.primary}
        style={{ marginRight: 6 }}
      />
      <Text style={[styles.toggleText, { color: colors.text }]}>
        {isDark ? "Light" : "Dark"}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  toggleBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: HUB_THEME.radii.pill,
    borderWidth: 1,
    marginRight: 8,
  },
  toggleText: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
});
