import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, SafeAreaView, StyleSheet, Text, View } from "react-native";
import AppIcon from "../src/components/AppIcon";
import { useAppTheme } from "../src/context/ThemeContext";

export default function SplashScreen({ navigation }) {
  const { colors, isDark } = useAppTheme();
  const [error, setError] = useState("");

  const cardBorder = isDark ? "#0284C7" : colors.border;

  useEffect(() => {
    const check = async () => {
      try {
        await new Promise((r) => setTimeout(r, 2000));
        const hasSeenOnboarding = await AsyncStorage.getItem("hasSeenOnboarding");
        const admin = await AsyncStorage.getItem("admin");
        const user = await AsyncStorage.getItem("user");

        if (!hasSeenOnboarding) {
          navigation.replace("OnboardingScreen");
        } else if (admin) {
          navigation.replace("AdminDashboardScreen");
        } else if (user) {
          navigation.replace("HomeScreen");
        } else {
          navigation.replace("ChooseRoleScreen");
        }
      } catch (e) {
        setError(e.message || String(e));
        setTimeout(() => navigation.replace("ChooseRoleScreen"), 1000);
      }
    };
    check();
  }, []);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.brandCard,
          {
            backgroundColor: colors.surface,
            borderColor: cardBorder,
            shadowColor: colors.shadow,
          },
        ]}
      >
        <View
          style={[
            styles.logoBadge,
            { backgroundColor: colors.primary },
          ]}
        >
          <AppIcon
            name="smartphone"
            size={30}
            color={isDark ? "#0B1120" : "#FFFFFF"}
          />
        </View>

        <Text style={[styles.logo, { color: colors.text }]}>
          Mobile Accessory Hub
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Wholesale Accessories Store
        </Text>

        <View style={styles.loaderRow}>
          <ActivityIndicator size="small" color={colors.primary} />
          <Text style={[styles.loading, { color: colors.textMuted }]}>
            Loading...
          </Text>
        </View>

        {error ? (
          <Text style={[styles.error, { color: colors.danger }]}>{error}</Text>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  brandCard: {
    width: "100%",
    maxWidth: 380,
    borderRadius: 20,
    borderWidth: 1.5,
    paddingVertical: 38,
    paddingHorizontal: 28,
    alignItems: "center",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  logoBadge: {
    width: 64,
    height: 64,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  logo: {
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 15,
    marginTop: 6,
    textAlign: "center",
  },
  loaderRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 28,
    gap: 10,
  },
  loading: {
    fontSize: 14,
    fontWeight: "500",
  },
  error: {
    marginTop: 14,
    fontSize: 13,
    textAlign: "center",
  },
});