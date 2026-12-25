import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import AppIcon from "../src/components/AppIcon";
import { ThemeToggleButton, useAppTheme } from "../src/context/ThemeContext";
import { getHubTokens, HUB_THEME } from "../theme/hubTheme";

export default function AdminDashboardScreen({ navigation }) {
  const { colors, isDark } = useAppTheme();
  const hub = getHubTokens(colors, isDark);

  const [adminEmail, setAdminEmail] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const check = async () => {
      const admin = await AsyncStorage.getItem("admin");
      if (!admin) {
        navigation.replace("AdminLoginScreen");
        return;
      }
      try {
        setAdminEmail(JSON.parse(admin).email || "");
      } catch (e) {}
      setLoading(false);
    };
    check();
  }, []);

  const handleLogout = async () => {
    await AsyncStorage.removeItem("admin");
    navigation.replace("ChooseRoleScreen");
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.center, { backgroundColor: hub.pageBg }]}>
        <ActivityIndicator size="large" color={hub.accentText} />
        <Text style={[styles.loadingText, { color: hub.textSecondary }]}>
          Loading dashboard...
        </Text>
      </SafeAreaView>
    );
  }

  const buttons = [
    {
      icon: "user-check",
      title: "Customer Management",
      sub: "Add, Edit, Delete customers",
      screen: "CustomerManagementScreen",
    },
    {
      icon: "shopping-bag",
      title: "Product Management",
      sub: "Add, Edit, Delete products & categories",
      screen: "AdminProducts",
    },
    {
      icon: "sliders",
      title: "Order Management",
      sub: "View all customer orders",
      screen: "OwnerOrdersScreen",
    },
    {
      icon: "phone",
      title: "Chat Management",
      sub: "Reply to customer questions",
      screen: "OwnerChatScreen",
    },
  ];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: hub.pageBg }]}>
      <View style={styles.topBar}>
        <Text style={[styles.brandLabel, { color: hub.textSecondary }]}>
          Mobile Accessory Hub
        </Text>
        <ThemeToggleButton />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.headerCard,
            {
              backgroundColor: hub.cardBg,
              borderColor: hub.borderColor,
              borderLeftColor: hub.accent,
              borderLeftWidth: 4,
              shadowColor: colors.shadow,
            },
          ]}
        >
          <View
            style={[
              styles.headerBadge,
              {
                backgroundColor: hub.accentSoft,
                borderColor: hub.borderColor,
              },
            ]}
          >
            <AppIcon name="smartphone" size={22} color={hub.accentText} />
          </View>
          <View style={styles.kickerRow}>
            <View style={[styles.roseBar, { backgroundColor: hub.accent }]} />
            <Text style={[styles.kicker, { color: hub.accentText }]}>
              OWNER CONSOLE
            </Text>
          </View>
          <Text style={[styles.title, { color: hub.textPrimary }]}>
            Owner Dashboard
          </Text>
          {adminEmail ? (
            <Text style={[styles.email, { color: hub.accentText }]}>
              {adminEmail}
            </Text>
          ) : null}
        </View>

        <View style={styles.grid}>
          {buttons.map((b) => (
            <TouchableOpacity
              key={b.title}
              activeOpacity={0.85}
              style={[
                styles.menuCard,
                {
                  backgroundColor: hub.cardBg,
                  borderColor: hub.borderColor,
                  shadowColor: colors.shadow,
                },
              ]}
              onPress={() => navigation.navigate(b.screen)}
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
                <AppIcon name={b.icon} size={20} color={hub.accentText} />
              </View>
              <Text style={[styles.menuTitle, { color: hub.textPrimary }]}>
                {b.title}
              </Text>
              <Text style={[styles.menuSub, { color: hub.textSecondary }]}>
                {b.sub}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => navigation.navigate("HomeScreen")}
          style={[
            styles.previewBtn,
            {
              backgroundColor: hub.cardBg,
              borderColor: hub.borderColor,
            },
          ]}
        >
          <View style={styles.previewRow}>
            <AppIcon
              name="eye"
              size={18}
              color={hub.accentText}
              style={{ marginRight: 8 }}
            />
            <Text style={[styles.previewText, { color: hub.textPrimary }]}>
              Customer Preview
            </Text>
          </View>
          <Text style={[styles.previewSub, { color: hub.textSecondary }]}>
            View app as customer
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={handleLogout}
          style={[
            styles.logoutBtn,
            {
              backgroundColor: hub.dangerBg,
              borderColor: hub.dangerText,
            },
          ]}
        >
          <Text style={[styles.logoutText, { color: hub.dangerText }]}>
            Logout
          </Text>
        </TouchableOpacity>

        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 6,
  },
  brandLabel: {
    fontSize: 14,
    fontWeight: "600",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 15,
  },
  scroll: {
    padding: 20,
    maxWidth: 640,
    width: "100%",
    alignSelf: "center",
  },
  headerCard: {
    borderRadius: HUB_THEME.radii.card + 2,
    borderWidth: 1,
    padding: 22,
    alignItems: "center",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  headerBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  kickerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 2,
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
    fontSize: 23,
    fontWeight: "800",
  },
  email: {
    fontSize: 14,
    fontWeight: "700",
    marginTop: 4,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginTop: 18,
  },
  menuCard: {
    width: "48.2%",
    borderRadius: HUB_THEME.radii.card,
    borderWidth: 1,
    padding: 18,
    alignItems: "center",
    marginBottom: 14,
    minHeight: 152,
    justifyContent: "center",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  iconBox: {
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
  },
  menuSub: {
    fontSize: 13,
    textAlign: "center",
    marginTop: 5,
    lineHeight: 18,
  },
  previewBtn: {
    borderWidth: 1,
    borderRadius: HUB_THEME.radii.card,
    padding: 16,
    alignItems: "center",
    marginTop: 4,
  },
  previewRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  previewText: {
    fontWeight: "700",
    fontSize: 16,
  },
  previewSub: {
    fontSize: 13,
    marginTop: 4,
  },
  logoutBtn: {
    borderWidth: 1,
    padding: 15,
    borderRadius: HUB_THEME.radii.card,
    alignItems: "center",
    marginTop: 14,
  },
  logoutText: {
    fontWeight: "700",
    fontSize: 16,
  },
});