import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, SafeAreaView, StyleSheet, Text, View } from "react-native";
import AppIcon from "../src/components/AppIcon";
import { useAppTheme } from "../src/context/ThemeContext";
import { getHubTokens, HUB_THEME } from "../theme/hubTheme";

export default function SplashScreen({ navigation }) {
  const { colors, isDark } = useAppTheme();
  const hub = getHubTokens(colors, isDark);
  const [error, setError] = useState("");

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
    <SafeAreaView style={[styles.container, { backgroundColor: hub.pageBg }]}>
      <View
        style={[
          styles.brandCard,
          {
            backgroundColor: hub.cardBg,
            borderColor: hub.borderColor,
          },
        ]}
      >
        <View
          style={[
            styles.logoBadge,
            { backgroundColor: hub.ctaBg },
          ]}
        >
          <AppIcon
            name="smartphone"
            size={30}
            color={hub.ctaText}
          />
        </View>

        <View style={styles.kickerRow}>
          <View style={[styles.roseBar, { backgroundColor: hub.accent }]} />
          <Text style={[styles.kicker, { color: hub.accentText }]}>
            WHOLESALE EDIT
          </Text>
        </View>

        <Text style={[styles.logo, { color: hub.textPrimary }]}>
          Mobile Accessory Hub
        </Text>
        <Text style={[styles.subtitle, { color: hub.textSecondary }]}>
          Wholesale Accessories Store
        </Text>

        <View style={styles.loaderRow}>
          <ActivityIndicator size="small" color={hub.accent} />
          <Text style={[styles.loading, { color: hub.textSecondary }]}>
            Loading...
          </Text>
        </View>

        {error ? (
          <Text style={[styles.error, { color: hub.dangerText }]}>{error}</Text>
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
    borderRadius: HUB_THEME.radii.card + 6,
    borderWidth: 1,
    paddingVertical: 38,
    paddingHorizontal: 28,
    alignItems: "center",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 14,
    elevation: 3,
  },
  logoBadge: {
    width: 64,
    height: 64,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  kickerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 6,
  },
  roseBar: {
    width: 4,
    height: 12,
    borderRadius: 2,
  },
  kicker: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
  },
  logo: {
    fontSize: 24,
    fontWeight: "800",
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
    fontWeight: "600",
  },
  error: {
    marginTop: 14,
    fontSize: 13,
    textAlign: "center",
  },
});