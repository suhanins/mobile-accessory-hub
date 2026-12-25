import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { BACKEND_URL } from "../src/api/config";
import AppIcon from "../src/components/AppIcon";
import { ThemeToggleButton, useAppTheme } from "../src/context/ThemeContext";
import { getHubTokens, HUB_THEME } from "../theme/hubTheme";

export default function LoginScreen({ navigation }) {
  const { colors, isDark } = useAppTheme();
  const hub = getHubTokens(colors, isDark);

  const [identifier, setIdentifier] = useState("");
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [debugMsg, setDebugMsg] = useState("");

  const handleLogin = async () => {
    setDebugMsg("");
    const idTrim = identifier.trim();

    if (!idTrim || !pin) {
      Alert.alert("Required", "Please enter Phone/Name and PIN");
      return;
    }
    if (!/^\d{4}$/.test(pin)) {
      Alert.alert("Invalid PIN", "PIN must be exactly 4 digits");
      return;
    }
    const isPhoneLike = /^\d+$/.test(idTrim);
    if (isPhoneLike && !/^\d{10}$/.test(idTrim)) {
      Alert.alert("Invalid Phone", "Phone must be exactly 10 digits");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/user/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: idTrim, password: pin }),
      });
      const text = await response.text();
      let data = {};
      try {
        data = JSON.parse(text);
      } catch {
        data = { message: text };
      }

      if (response.ok) {
        await AsyncStorage.setItem("user", JSON.stringify(data));
        navigation.replace("HomeScreen");
      } else if (response.status === 404) {
        const hint = isPhoneLike
          ? "Try logging in with Customer Name."
          : "Try logging in with Phone Number.";
        setDebugMsg((data.message || "Not registered") + "\n" + hint);
        Alert.alert(
          "Not Registered",
          (data.message || "Not registered") + "\n" + hint
        );
      } else if (response.status === 401) {
        setDebugMsg(data.message || "Wrong PIN");
        Alert.alert(
          "Wrong PIN",
          data.message || "Wrong PIN. Check your email or contact owner."
        );
      } else {
        setDebugMsg(data.message || "Login failed");
        Alert.alert("Login Failed", data.message || "Login failed");
      }
    } catch (error) {
      Alert.alert(
        "Connection Error",
        "Cannot connect to backend. Is the server running on port 8080?"
      );
    }
    setLoading(false);
  };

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

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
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
                styles.iconBadge,
                {
                  backgroundColor: hub.accentSoft,
                  borderColor: hub.borderColor,
                },
              ]}
            >
              <AppIcon name="user-check" size={22} color={hub.accentText} />
            </View>

            <View style={styles.kickerRow}>
              <View style={[styles.roseBar, { backgroundColor: hub.accent }]} />
              <Text style={[styles.kicker, { color: hub.accentText }]}>
                CUSTOMER PORTAL
              </Text>
            </View>

            <Text style={[styles.title, { color: hub.textPrimary }]}>
              Customer Login
            </Text>
            <Text style={[styles.subtitle, { color: hub.textSecondary }]}>
              Sign in using your registered Phone or Name and 4-digit PIN
            </Text>

            <Text style={[styles.label, { color: hub.textSecondary }]}>
              PHONE NUMBER OR CUSTOMER NAME
            </Text>
            <View
              style={[
                styles.inputBox,
                {
                  backgroundColor: hub.inputBg,
                  borderColor: hub.borderColor,
                },
              ]}
            >
              <AppIcon
                name="phone"
                size={16}
                color={hub.accentText}
                style={{ marginRight: 10 }}
              />
              <TextInput
                style={[styles.inputField, { color: hub.textPrimary }]}
                placeholder="e.g. 9686064550 or Store Name"
                placeholderTextColor={hub.textSecondary}
                value={identifier}
                onChangeText={setIdentifier}
                autoCapitalize="none"
              />
            </View>

            <Text style={[styles.label, { color: hub.textSecondary }]}>
              4-DIGIT SECURITY PIN
            </Text>
            <View
              style={[
                styles.inputBox,
                {
                  backgroundColor: hub.inputBg,
                  borderColor: hub.borderColor,
                },
              ]}
            >
              <AppIcon
                name="lock"
                size={16}
                color={hub.accentText}
                style={{ marginRight: 10 }}
              />
              <TextInput
                style={[styles.pinInput, { color: hub.textPrimary }]}
                placeholder="••••"
                placeholderTextColor={hub.textSecondary}
                keyboardType="number-pad"
                secureTextEntry={!showPin}
                maxLength={4}
                value={pin}
                onChangeText={(t) => setPin(t.replace(/[^0-9]/g, ""))}
                onSubmitEditing={handleLogin}
              />
              <TouchableOpacity
                style={styles.eyeBtn}
                onPress={() => setShowPin(!showPin)}
              >
                <AppIcon
                  name={showPin ? "eye-off" : "eye"}
                  size={18}
                  color={hub.textSecondary}
                />
              </TouchableOpacity>
            </View>

            {debugMsg ? (
              <View
                style={[
                  styles.errorBox,
                  {
                    backgroundColor: hub.dangerBg,
                    borderColor: hub.dangerText,
                  },
                ]}
              >
                <Text style={[styles.errorMsg, { color: hub.dangerText }]}>
                  {debugMsg}
                </Text>
              </View>
            ) : null}

            <TouchableOpacity
              activeOpacity={0.85}
              style={[styles.button, { backgroundColor: hub.ctaBg }]}
              onPress={handleLogin}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color={hub.ctaText} />
              ) : (
                <Text style={[styles.buttonText, { color: hub.ctaText }]}>
                  Continue to Catalog
                </Text>
              )}
            </TouchableOpacity>

            <View
              style={[
                styles.infoNote,
                {
                  backgroundColor: hub.surfaceTint,
                  borderColor: hub.borderColor,
                },
              ]}
            >
              <Text style={[styles.hint, { color: hub.textPrimary }]}>
                Need an account?
              </Text>
              <Text style={[styles.hintSmall, { color: hub.textSecondary }]}>
                Contact the shop owner to register your business. Your 4-digit PIN
                will be sent directly to your registered Gmail.
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
    paddingTop: 16,
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: HUB_THEME.radii.pill,
    borderWidth: 1,
  },
  backText: {
    fontSize: 13,
    fontWeight: "600",
  },
  scroll: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 20,
  },
  card: {
    maxWidth: 420,
    width: "100%",
    alignSelf: "center",
    borderRadius: HUB_THEME.radii.card + 6,
    borderWidth: 1,
    padding: 28,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 14,
    elevation: 3,
  },
  iconBadge: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginBottom: 14,
  },
  kickerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginBottom: 4,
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
    fontSize: 22,
    fontWeight: "800",
    textAlign: "center",
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 13,
    textAlign: "center",
    marginTop: 6,
    marginBottom: 24,
    lineHeight: 19,
  },
  label: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.6,
    marginBottom: 6,
  },
  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: HUB_THEME.radii.input,
    paddingHorizontal: 14,
    marginBottom: 16,
  },
  inputField: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
    outlineStyle: "none",
  },
  pinInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 17,
    letterSpacing: 4,
    outlineStyle: "none",
  },
  eyeBtn: {
    paddingLeft: 10,
    paddingVertical: 10,
  },
  errorBox: {
    borderWidth: 1,
    borderRadius: HUB_THEME.radii.input,
    padding: 10,
    marginBottom: 14,
  },
  errorMsg: {
    fontSize: 13,
    textAlign: "center",
    fontWeight: "600",
  },
  button: {
    paddingVertical: 14,
    borderRadius: HUB_THEME.radii.input,
    alignItems: "center",
    marginTop: 4,
  },
  buttonText: {
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  infoNote: {
    marginTop: 22,
    padding: 14,
    borderRadius: HUB_THEME.radii.card,
    borderWidth: 1,
  },
  hint: {
    textAlign: "center",
    fontSize: 13,
    fontWeight: "700",
  },
  hintSmall: {
    textAlign: "center",
    fontSize: 12,
    marginTop: 4,
    lineHeight: 17,
  },
});