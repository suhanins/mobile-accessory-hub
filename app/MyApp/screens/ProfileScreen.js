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
import { getHubTokens, HUB_THEME } from "../theme/hubTheme";

export default function ProfileScreen({ navigation }) {
  const { colors, isDark } = useAppTheme();
  const hub = getHubTokens(colors, isDark);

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
      <View style={[styles.center, { backgroundColor: hub.pageBg }]}>
        <ActivityIndicator size="large" color={hub.ctaBg} />
      </View>
    );
  }

  const display = details || user;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: hub.pageBg }]}>
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={[
            styles.backBtn,
            { backgroundColor: hub.cardBg, borderColor: hub.borderColor },
          ]}
        >
          <AppIcon
            name="arrow-left"
            size={15}
            color={hub.textPrimary}
            style={{ marginRight: 6 }}
          />
          <Text style={[styles.backText, { color: hub.textPrimary }]}>Back</Text>
        </TouchableOpacity>
        <ThemeToggleButton />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.titleRow}>
          <View style={[styles.roseBar, { backgroundColor: hub.accent }]} />
          <Text style={[styles.titleKicker, { color: hub.accentText }]}>
            ACCOUNT
          </Text>
        </View>
        <Text style={[styles.title, { color: hub.textPrimary }]}>My Profile</Text>

        {/* CUSTOMER DETAILS */}
        <View
          style={[
            styles.card,
            { backgroundColor: hub.cardBg, borderColor: hub.borderColor },
          ]}
        >
          <Text style={[styles.section, { color: hub.accentText }]}>
            Customer Details
          </Text>

          <Text style={[styles.label, { color: hub.textSecondary }]}>
            Customer Name
          </Text>
          <Text style={[styles.value, { color: hub.textPrimary }]}>
            {display?.name || "-"}
          </Text>

          <Text style={[styles.label, { color: hub.textSecondary }]}>
            Shop Name
          </Text>
          <Text style={[styles.value, { color: hub.textPrimary }]}>
            {display?.shopName || "-"}
          </Text>

          <Text style={[styles.label, { color: hub.textSecondary }]}>
            Phone Number
          </Text>
          <Text style={[styles.value, { color: hub.textPrimary }]}>
            {display?.phone || "-"}
          </Text>

          {display?.alternatePhone ? (
            <>
              <Text style={[styles.label, { color: hub.textSecondary }]}>
                Alternate Phone
              </Text>
              <Text style={[styles.value, { color: hub.textPrimary }]}>
                {display.alternatePhone}
              </Text>
            </>
          ) : null}

          <Text style={[styles.label, { color: hub.textSecondary }]}>
            Email Address
          </Text>
          <Text style={[styles.value, { color: hub.textPrimary }]}>
            {display?.email || "-"}
          </Text>

          <Text style={[styles.label, { color: hub.textSecondary }]}>
            GST Number
          </Text>
          <Text style={[styles.value, { color: hub.textPrimary }]}>
            {display?.gstNumber || "-"}
          </Text>
        </View>

        {/* SHOP ADDRESS */}
        <View
          style={[
            styles.card,
            { backgroundColor: hub.cardBg, borderColor: hub.borderColor },
          ]}
        >
          <Text style={[styles.section, { color: hub.accentText }]}>
            Shop Address
          </Text>
          {display?.address ? (
            <>
              <Text style={[styles.value, { color: hub.textPrimary }]}>
                {display.address.line1}
              </Text>
              {display.address.line2 ? (
                <Text style={[styles.value, { color: hub.textPrimary }]}>
                  {display.address.line2}
                </Text>
              ) : null}
              <Text style={[styles.value, { color: hub.textPrimary }]}>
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
            <Text style={{ color: hub.textSecondary, fontSize: 15 }}>
              No address found
            </Text>
          )}
        </View>

        <Text style={[styles.noteText, { color: hub.textSecondary }]}>
          To update details, please contact shop owner.
        </Text>

        {/* LOGOUT BUTTON */}
        <TouchableOpacity
          activeOpacity={0.85}
          style={[
            styles.logoutBtn,
            {
              backgroundColor: hub.dangerBg,
              borderColor: hub.dangerText,
            },
          ]}
          onPress={handleLogout}
        >
          <Text style={[styles.logoutText, { color: hub.dangerText }]}>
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
    borderRadius: HUB_THEME.radii.pill,
    borderWidth: 1,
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
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  roseBar: {
    width: 4,
    height: 14,
    borderRadius: 2,
  },
  titleKicker: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    marginBottom: 16,
  },
  card: {
    padding: 18,
    borderRadius: HUB_THEME.radii.card,
    borderWidth: 1,
    marginBottom: 16,
  },
  section: {
    fontWeight: "800",
    fontSize: 16,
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
    borderRadius: HUB_THEME.radii.input,
    borderWidth: 1,
    alignItems: "center",
    marginTop: 20,
    marginBottom: 40,
  },
  logoutText: {
    fontWeight: "700",
    fontSize: 16,
  },
});