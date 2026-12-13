import AsyncStorage from "@react-native-async-storage/async-storage";
import React from "react";
import { SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import AppIcon from "../src/components/AppIcon";
import { ThemeToggleButton, useAppTheme } from "../src/context/ThemeContext";

export default function OnboardingScreen({ navigation }) {
  const { colors, isDark } = useAppTheme();
  const cardBorder = isDark ? "#0284C7" : colors.border;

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
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <View style={styles.topBar}>
        <ThemeToggleButton />
      </View>

      <View style={styles.container}>
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: cardBorder,
              shadowColor: colors.shadow,
            },
          ]}
        >
          <View
            style={[
              styles.brandMark,
              { backgroundColor: colors.primary },
            ]}
          >
            <AppIcon
              name="smartphone"
              size={28}
              color={isDark ? "#0B1120" : "#FFFFFF"}
            />
          </View>

          <Text style={[styles.title, { color: colors.text }]}>
            Welcome to Mobile Accessory Hub
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Your trusted wholesale partner for mobile accessories
          </Text>

          <View
            style={[
              styles.featuresBox,
              {
                backgroundColor: colors.surfaceAlt,
                borderColor: cardBorder,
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
                    borderBottomColor: colors.border,
                  },
                ]}
              >
                <View
                  style={[
                    styles.checkDot,
                    { backgroundColor: colors.primary },
                  ]}
                />
                <Text style={[styles.featureText, { color: colors.text }]}>
                  {item}
                </Text>
              </View>
            ))}
          </View>

          <TouchableOpacity
            activeOpacity={0.85}
            style={[styles.button, { backgroundColor: colors.primary }]}
            onPress={handleGetStarted}
          >
            <Text
              style={[
                styles.buttonText,
                { color: isDark ? "#0B1120" : "#FFFFFF" },
              ]}
            >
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
    borderRadius: 18,
    borderWidth: 1.5,
    padding: 28,
    alignItems: "center",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 14,
    elevation: 3,
  },
  brandMark: {
    width: 58,
    height: 58,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 18,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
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
    borderRadius: 12,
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
    borderRadius: 12,
    alignItems: "center",
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "700",
  },
});