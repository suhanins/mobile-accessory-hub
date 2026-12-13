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

export default function AdminDashboardScreen({ navigation }) {
  const { colors, isDark } = useAppTheme();
  const [adminEmail, setAdminEmail] = useState("");
  const [loading, setLoading] = useState(true);

  const cardBorder = isDark ? "#0284C7" : colors.border;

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
      <SafeAreaView style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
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
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <View style={styles.topBar}>
        <Text style={[styles.brandLabel, { color: colors.textSecondary }]}>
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
              backgroundColor: colors.surface,
              borderColor: cardBorder,
              shadowColor: colors.shadow,
            },
          ]}
        >
          <View
            style={[
              styles.headerBadge,
              {
                backgroundColor: colors.primarySoft,
                borderColor: colors.primary,
              },
            ]}
          >
            <AppIcon name="smartphone" size={22} color={colors.primary} />
          </View>
          <Text style={[styles.title, { color: colors.text }]}>
            Owner Dashboard
          </Text>
          {adminEmail ? (
            <Text style={[styles.email, { color: colors.primary }]}>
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
                  backgroundColor: colors.surface,
                  borderColor: cardBorder,
                  shadowColor: colors.shadow,
                },
              ]}
              onPress={() => navigation.navigate(b.screen)}
            >
              <View
                style={[
                  styles.iconBox,
                  {
                    backgroundColor: colors.surfaceAlt,
                    borderColor: cardBorder,
                  },
                ]}
              >
                <AppIcon name={b.icon} size={20} color={colors.primary} />
              </View>
              <Text style={[styles.menuTitle, { color: colors.text }]}>
                {b.title}
              </Text>
              <Text style={[styles.menuSub, { color: colors.textSecondary }]}>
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
              backgroundColor: colors.surface,
              borderColor: cardBorder,
            },
          ]}
        >
          <View style={styles.previewRow}>
            <AppIcon name="eye" size={18} color={colors.primary} style={{ marginRight: 8 }} />
            <Text style={[styles.previewText, { color: colors.text }]}>
              Customer Preview
            </Text>
          </View>
          <Text style={[styles.previewSub, { color: colors.textSecondary }]}>
            View app as customer
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={handleLogout}
          style={[
            styles.logoutBtn,
            {
              backgroundColor: colors.dangerSoft,
              borderColor: colors.danger,
            },
          ]}
        >
          <Text style={[styles.logoutText, { color: colors.danger }]}>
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
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 22,
    alignItems: "center",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },
  headerBadge: {
    width: 48,
    height: 48,
    borderRadius: 14,
    borderWidth: 1.2,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  title: {
    fontSize: 23,
    fontWeight: "700",
  },
  email: {
    fontSize: 14,
    fontWeight: "600",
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
    borderRadius: 14,
    borderWidth: 1.5,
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
    borderRadius: 12,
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
    borderWidth: 1.5,
    borderRadius: 14,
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
    borderWidth: 1.5,
    padding: 15,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 14,
  },
  logoutText: {
    fontWeight: "700",
    fontSize: 16,
  },
});