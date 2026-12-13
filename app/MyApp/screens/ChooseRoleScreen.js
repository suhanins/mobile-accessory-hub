import React from "react";
import { SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import AppIcon from "../src/components/AppIcon";
import { ThemeToggleButton, useAppTheme } from "../src/context/ThemeContext";

export default function ChooseRoleScreen({ navigation }) {
  const { colors, isDark } = useAppTheme();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <View style={styles.topBar}>
        <ThemeToggleButton />
      </View>

      <View style={styles.container}>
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
          Mobile Accessory Hub
        </Text>
        <Text style={[styles.sub, { color: colors.textSecondary }]}>
          Wholesale Distribution & Inventory Portal
        </Text>

        <View style={styles.cardGroup}>
          <TouchableOpacity
            activeOpacity={0.85}
            style={[
              styles.card,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                shadowColor: colors.shadow,
              },
            ]}
            onPress={() => navigation.navigate("LoginScreen")}
          >
            <View
              style={[
                styles.iconBox,
                {
                  backgroundColor: colors.surfaceAlt,
                  borderColor: colors.border,
                },
              ]}
            >
              <AppIcon name="shopping-bag" size={20} color={colors.primary} />
            </View>
            <View style={styles.cardBody}>
              <Text style={[styles.cardTitle, { color: colors.text }]}>
                Customer Login
              </Text>
              <Text style={[styles.cardDesc, { color: colors.textSecondary }]}>
                Sign in with Phone or Name and 4-digit PIN
              </Text>
            </View>
            <AppIcon name="chevron-right" size={22} color={colors.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            style={[
              styles.card,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                shadowColor: colors.shadow,
              },
            ]}
            onPress={() => navigation.navigate("AdminLoginScreen")}
          >
            <View
              style={[
                styles.iconBox,
                {
                  backgroundColor: colors.surfaceAlt,
                  borderColor: colors.border,
                },
              ]}
            >
              <AppIcon name="sliders" size={20} color={colors.primary} />
            </View>
            <View style={styles.cardBody}>
              <Text style={[styles.cardTitle, { color: colors.text }]}>
                Owner Login
              </Text>
              <Text style={[styles.cardDesc, { color: colors.textSecondary }]}>
                Manage catalog, wholesale orders & accounts
              </Text>
            </View>
            <AppIcon name="chevron-right" size={22} color={colors.textMuted} />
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
    paddingHorizontal: 24,
    paddingBottom: 40,
    maxWidth: 460,
    width: "100%",
    alignSelf: "center",
  },
  brandMark: {
    width: 60,
    height: 60,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    textAlign: "center",
    letterSpacing: -0.5,
  },
  sub: {
    fontSize: 14,
    textAlign: "center",
    marginTop: 6,
    marginBottom: 36,
  },
  cardGroup: {
    gap: 14,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 18,
    borderRadius: 14,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 11,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },
  cardBody: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  cardDesc: {
    fontSize: 13,
    marginTop: 2,
  },
});