import React from "react";
import { SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import AppIcon from "../src/components/AppIcon";
import { ThemeToggleButton, useAppTheme } from "../src/context/ThemeContext";
import { getHubTokens, HUB_THEME } from "../theme/hubTheme";

export default function ChooseRoleScreen({ navigation }) {
  const { colors, isDark } = useAppTheme();
  const hub = getHubTokens(colors, isDark);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: hub.pageBg }]}>
      <View style={styles.topBar}>
        <ThemeToggleButton />
      </View>

      <View style={styles.container}>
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
            WHOLESALE PORTAL
          </Text>
        </View>

        <Text style={[styles.title, { color: hub.textPrimary }]}>
          Mobile Accessory Hub
        </Text>
        <Text style={[styles.sub, { color: hub.textSecondary }]}>
          Wholesale Distribution & Inventory Portal
        </Text>

        <View style={styles.cardGroup}>
          <TouchableOpacity
            activeOpacity={0.85}
            style={[
              styles.card,
              {
                backgroundColor: hub.cardBg,
                borderColor: hub.borderColor,
                shadowColor: colors.shadow,
              },
            ]}
            onPress={() => navigation.navigate("LoginScreen")}
          >
            <View
              style={[
                styles.iconBox,
                {
                  backgroundColor: hub.accentSoft,
                  borderColor: hub.borderColor,
                },
              ]}
            >
              <AppIcon name="shopping-bag" size={20} color={hub.accentText} />
            </View>
            <View style={styles.cardBody}>
              <Text style={[styles.cardTitle, { color: hub.textPrimary }]}>
                Customer Login
              </Text>
              <Text style={[styles.cardDesc, { color: hub.textSecondary }]}>
                Sign in with Phone or Name and 4-digit PIN
              </Text>
            </View>
            <AppIcon name="chevron-right" size={22} color={hub.accentText} />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            style={[
              styles.card,
              {
                backgroundColor: hub.cardBg,
                borderColor: hub.borderColor,
                shadowColor: colors.shadow,
              },
            ]}
            onPress={() => navigation.navigate("AdminLoginScreen")}
          >
            <View
              style={[
                styles.iconBox,
                {
                  backgroundColor: hub.accentSoft,
                  borderColor: hub.borderColor,
                },
              ]}
            >
              <AppIcon name="sliders" size={20} color={hub.accentText} />
            </View>
            <View style={styles.cardBody}>
              <Text style={[styles.cardTitle, { color: hub.textPrimary }]}>
                Owner Login
              </Text>
              <Text style={[styles.cardDesc, { color: hub.textSecondary }]}>
                Manage catalog, wholesale orders & accounts
              </Text>
            </View>
            <AppIcon name="chevron-right" size={22} color={hub.accentText} />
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
    marginBottom: 16,
  },
  kickerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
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
    fontSize: 26,
    fontWeight: "800",
    textAlign: "center",
    letterSpacing: -0.5,
  },
  sub: {
    fontSize: 14,
    textAlign: "center",
    marginTop: 6,
    marginBottom: 34,
  },
  cardGroup: {
    gap: 14,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 18,
    borderRadius: HUB_THEME.radii.card,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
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
    fontWeight: "700",
  },
  cardDesc: {
    fontSize: 13,
    marginTop: 2,
  },
});