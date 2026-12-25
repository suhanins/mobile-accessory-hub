import AsyncStorage from "@react-native-async-storage/async-storage";
import React from "react";
import { SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import AppIcon from "../src/components/AppIcon";
import { ThemeToggleButton, useAppTheme } from "../src/context/ThemeContext";
import { getHubTokens, HUB_THEME } from "../theme/hubTheme";

export default function OnboardingScreen({ navigation }) {
  const { colors, isDark } = useAppTheme();
  const hub = getHubTokens(colors, isDark);

  const handleGetStarted = async () => {
    await AsyncStorage.setItem("hasSeenOnboarding", "true");
    navigation.replace("ChooseRoleScreen");
  };

  const features = [
    "Quality products",
    "Wholesale prices",
    "Fast delivery",
    "Dedicated support",
  ];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: hub.pageBg }]}>
      <View style={styles.topBar}>
        <ThemeToggleButton />
      </View>

      <View style={styles.container}>
        <View
          style={[
            styles.card,
            {
              backgroundColor: hub.cardBg,
              borderColor: hub.borderColor,
              shadowColor: colors.shadow,
            },
          ]}
        >
          <View
            style={[
              styles.brandMark,
              { backgroundColor: hub.ctaBg },
            ]}
          >
            <AppIcon
              name="smartphone"
              size={28}
              color={hub.ctaText}
            />
          </View>

          <View style={styles.kickerRow}>
            <View style={[styles.roseBar, { backgroundColor: hub.accent }]} />
            <Text style={[styles.kicker, { color: hub.accentText }]}>
              WHOLESALE EDIT
            </Text>
          </View>

          <Text style={[styles.title, { color: hub.textPrimary }]}>
            Welcome to Mobile Accessory Hub
          </Text>
          <Text style={[styles.subtitle, { color: hub.textSecondary }]}>
            Your trusted wholesale partner for mobile accessories
          </Text>

          <View
            style={[
              styles.featuresBox,
              {
                backgroundColor: hub.surfaceTint,
                borderColor: hub.borderColor,
              },
            ]}
          >
            {features.map((item, idx) => (
              <View
                key={item}
                style={[
                  styles.featureRow,
                  idx !== features.length - 1 && {
                    borderBottomWidth: 1,
                    borderBottomColor: hub.borderColor,
                  },
                ]}
              >
                <View
                  style={[
                    styles.checkDot,
                    { backgroundColor: hub.accent },
                  ]}
                />
                <Text style={[styles.featureText, { color: hub.textPrimary }]}>
                  {item}
                </Text>
              </View>
            ))}
          </View>

          <TouchableOpacity
            activeOpacity={0.85}
            style={[styles.button, { backgroundColor: hub.ctaBg }]}
            onPress={handleGetStarted}
          >
            <Text style={[styles.buttonText, { color: hub.ctaText }]}>
              Get Started
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "flex-end",
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
    maxWidth: 460,
    width: "100%",
    alignSelf: "center",
  },
  card: {
    borderRadius: HUB_THEME.radii.card + 6,
    borderWidth: 1,
    padding: 28,
    alignItems: "center",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 14,
    elevation: 3,
  },
  brandMark: {
    width: 58,
    height: 58,
    borderRadius: 16,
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
  title: {
    fontSize: 24,
    fontWeight: "800",
    textAlign: "center",
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 15,
    textAlign: "center",
    marginTop: 8,
    marginBottom: 24,
    lineHeight: 22,
  },
  featuresBox: {
    width: "100%",
    borderRadius: HUB_THEME.radii.card,
    borderWidth: 1,
    paddingHorizontal: 16,
    marginBottom: 26,
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 13,
  },
  checkDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 12,
  },
  featureText: {
    fontSize: 16,
    fontWeight: "600",
  },
  button: {
    width: "100%",
    paddingVertical: 15,
    borderRadius: HUB_THEME.radii.input,
    alignItems: "center",
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "700",
  },
});