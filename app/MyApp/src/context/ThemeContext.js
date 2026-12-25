import React, { createContext, useContext, useEffect, useState } from "react";
import { TouchableOpacity, Text, StyleSheet } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import AppIcon from "../components/AppIcon";
import { getHubTokens, HUB_THEME } from "../../theme/hubTheme";

// Light Mode: Refined Slate-Ivory & Deep Forest Emerald
export const LIGHT_COLORS = {
  mode: "light",
  background: "#EEF2F6",
  surface: "#FFFFFF",
  surfaceAlt: "#F8FAFC",
  primary: "#047857",
  primarySoft: "#D1FAE5",
  accent: "#0F766E",
  text: "#0F172A",
  textSecondary: "#334155",
  textMuted: "#64748B",
  border: "#CBD5E1",
  headerBg: "#FFFFFF",
  headerText: "#0F172A",
  badgeBg: "#DCFCE7",
  badgeText: "#166534",
  danger: "#DC2626",
  dangerSoft: "#FEF2F2",
  warning: "#D97706",
  warningSoft: "#FFFBEB",
  inputBg: "#F8FAFC",
  shadow: "#0F172A",
};

// Dark Mode: Obsidian & Electric Cyan
export const DARK_COLORS = {
  mode: "dark",
  background: "#0B1120",
  surface: "#151F32",
  surfaceAlt: "#1E293B",
  primary: "#06B6D4",
  primarySoft: "#164E63",
  accent: "#6366F1",
  text: "#F8FAFC",
  textSecondary: "#CBD5E1",
  textMuted: "#64748B",
  border: "#263349",
  headerBg: "#0F172A",
  headerText: "#F8FAFC",
  badgeBg: "#064E3B",
  badgeText: "#34D399",
  danger: "#F87171",
  dangerSoft: "#450A0A",
  warning: "#FBBF24",
  warningSoft: "#451A03",
  inputBg: "#1E293B",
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
  const hub = getHubTokens(colors, isDark);

  return (
    <TouchableOpacity
      onPress={toggleTheme}
      activeOpacity={0.8}
      style={[
        styles.toggleBtn,
        {
          backgroundColor: hub.cardBg,
          borderColor: hub.borderColor,
        },
        style,
      ]}
    >
      <AppIcon
        name={isDark ? "sun" : "moon"}
        size={14}
        color={hub.accentText}
        style={{ marginRight: 6 }}
      />
      <Text style={[styles.toggleText, { color: hub.textPrimary }]}>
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