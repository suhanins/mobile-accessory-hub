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
import { BACKEND_URL } from "../src/api/config";
import AppIcon from "../src/components/AppIcon";
import { ThemeToggleButton, useAppTheme } from "../src/context/ThemeContext";

export default function ProfileScreen({ navigation }) {
  const { colors, isDark } = useAppTheme();
  const cardBorder = isDark ? "#0284C7" : colors.border;

  const [user, setUser] = useState(null);
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const stored = await AsyncStorage.getItem("user");
      if (stored) {
        const u = JSON.parse(stored);
        setUser(u);
        try {
          const res = await fetch(
            `${BACKEND_URL}/api/admin/customers/${u.userId}`
          );
          if (res.ok) {
            const data = await res.json();
            setDetails(data);
          } else {
            setDetails(u);
          }
        } catch {
          setDetails(u);
        }
      }
      setLoading(false);
    };
    load();
  }, []);

  const handleLogout = async () => {
    await AsyncStorage.removeItem("user");
    await AsyncStorage.removeItem("hasSeenOnboarding");
    navigation.reset({
      index: 0,
      routes: [{ name: "SplashScreen" }],
    });
  };

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const display = details || user;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={[
            styles.backBtn,
            { backgroundColor: colors.surface, borderColor: cardBorder },
          ]}
        >
          <AppIcon
            name="arrow-left"
            size={15}
            color={colors.text}
            style={{ marginRight: 6 }}
          />
          <Text style={[styles.backText, { color: colors.text }]}>Back</Text>
        </TouchableOpacity>
        <ThemeToggleButton />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scrollContent}
      >
        <Text style={[styles.title, { color: colors.text }]}>My Profile</Text>

        {/* CUSTOMER DETAILS */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: cardBorder },
          ]}
        >
          <Text style={[styles.section, { color: colors.primary }]}>
            Customer Details
          </Text>

          <Text style={[styles.label, { color: colors.textSecondary }]}>
            Customer Name
          </Text>
          <Text style={[styles.value, { color: colors.text }]}>
            {display?.name || "-"}
          </Text>

          <Text style={[styles.label, { color: colors.textSecondary }]}>
            Shop Name
          </Text>
          <Text style={[styles.value, { color: colors.text }]}>
            {display?.shopName || "-"}
          </Text>

          <Text style={[styles.label, { color: colors.textSecondary }]}>
            Phone Number
          </Text>
          <Text style={[styles.value, { color: colors.text }]}>
            {display?.phone || "-"}
          </Text>

          {display?.alternatePhone ? (
            <>
              <Text style={[styles.label, { color: colors.textSecondary }]}>
                Alternate Phone
              </Text>
              <Text style={[styles.value, { color: colors.text }]}>
                {display.alternatePhone}
              </Text>
            </>
          ) : null}

          <Text style={[styles.label, { color: colors.textSecondary }]}>
            Email Address
          </Text>
          <Text style={[styles.value, { color: colors.text }]}>
            {display?.email || "-"}
          </Text>

          <Text style={[styles.label, { color: colors.textSecondary }]}>
            GST Number
          </Text>
          <Text style={[styles.value, { color: colors.text }]}>
            {display?.gstNumber || "-"}
          </Text>
        </View>

        {/* SHOP ADDRESS */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: cardBorder },
          ]}
        >
          <Text style={[styles.section, { color: colors.primary }]}>
            Shop Address
          </Text>
          {display?.address ? (
            <>
              <Text style={[styles.value, { color: colors.text }]}>
                {display.address.line1}
              </Text>
              {display.address.line2 ? (
                <Text style={[styles.value, { color: colors.text }]}>
                  {display.address.line2}
                </Text>
              ) : null}
              <Text style={[styles.value, { color: colors.text }]}>
                {[
                  display.address.city,
                  display.address.state,
                  display.address.pincode,
                ]
                  .filter(Boolean)
                  .join(", ")}
              </Text>
            </>
          ) : (
            <Text style={{ color: colors.textSecondary, fontSize: 15 }}>
              No address found
            </Text>
          )}
        </View>

        <Text style={[styles.noteText, { color: colors.textSecondary }]}>
          To update details, please contact shop owner.
        </Text>

        {/* LOGOUT BUTTON */}
        <TouchableOpacity
          activeOpacity={0.85}
          style={[
            styles.logoutBtn,
            {
              backgroundColor: colors.dangerSoft,
              borderColor: colors.danger,
            },
          ]}
          onPress={handleLogout}
        >
          <Text style={[styles.logoutText, { color: colors.danger }]}>
            Logout
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 6,
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1.2,
  },
  backText: { fontSize: 14, fontWeight: "600" },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  scrollContent: {
    padding: 18,
    maxWidth: 680,
    width: "100%",
    alignSelf: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 16,
  },
  card: {
    padding: 18,
    borderRadius: 16,
    borderWidth: 1.5,
    marginBottom: 16,
  },
  section: {
    fontWeight: "700",
    fontSize: 17,
    marginBottom: 8,
  },
  label: { fontSize: 13, marginTop: 10 },
  value: { fontSize: 16, fontWeight: "600", marginTop: 3, lineHeight: 22 },
  noteText: {
    textAlign: "center",
    fontSize: 14,
    marginTop: 6,
  },
  logoutBtn: {
    paddingVertical: 15,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: "center",
    marginTop: 20,
    marginBottom: 40,
  },
  logoutText: {
    fontWeight: "700",
    fontSize: 16,
  },
});