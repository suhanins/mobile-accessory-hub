import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { API_BASE_URL } from "../src/api/config";
import AppIcon from "../src/components/AppIcon";
import { ThemeToggleButton, useAppTheme } from "../src/context/ThemeContext";
import { getHubTokens, HUB_THEME } from "../theme/hubTheme";

export default function AdminLoginScreen({ navigation }) {
  const { colors, isDark } = useAppTheme();
  const hub = getHubTokens(colors, isDark);

  const [mode, setMode] = useState("loading");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);

  const [setupEmail, setSetupEmail] = useState("");
  const [setupRecoveryEmail, setSetupRecoveryEmail] = useState("");
  const [setupPassword, setSetupPassword] = useState("");
  const [setupConfirmPassword, setSetupConfirmPassword] = useState("");
  const [showSetupPass, setShowSetupPass] = useState(false);

  const [showForgotPass, setShowForgotPass] = useState(false);
  const [showForgotEmail, setShowForgotEmail] = useState(false);
  const [fpEmail, setFpEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPass, setNewPass] = useState("");
  const [showNewPass, setShowNewPass] = useState(false);
  const [otpSent, setOtpSent] = useState(false);

  const [feRecoveryEmail, setFeRecoveryEmail] = useState("");

  const showMsg = (text, isError = false) => setMsg({ text, isError });
  const isGmail = (v) => (v || "").trim().toLowerCase().endsWith("@gmail.com");

  const checkSetup = async () => {
    setMode("loading");
    setMsg(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/check-setup`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Could not check owner setup");
      const exists = data.setupCompleted ?? data.exists ?? data.isSetup ?? false;
      setMode(exists ? "login" : "setup");
    } catch (e) {
      setMode("error");
      setMsg({
        text: "Cannot connect to backend. Start IntelliJ backend on port 8080 and check Wi-Fi/IP.",
        isError: true,
      });
    }
  };

  useEffect(() => {
    checkSetup();
  }, []);

  const handleSetup = async () => {
    if (!setupEmail.trim() || !setupRecoveryEmail.trim() || !setupPassword) {
      showMsg("Please fill Primary Email, Recovery Email and Password", true);
      return;
    }
    if (!isGmail(setupEmail)) {
      showMsg("Primary email must end with @gmail.com", true);
      return;
    }
    if (!isGmail(setupRecoveryEmail)) {
      showMsg("Recovery email must end with @gmail.com", true);
      return;
    }
    if (setupEmail.trim().toLowerCase() === setupRecoveryEmail.trim().toLowerCase()) {
      showMsg("Primary and Recovery email must be different", true);
      return;
    }
    if (setupPassword.length < 4) {
      showMsg("Password must be at least 4 characters", true);
      return;
    }
    if (setupPassword !== setupConfirmPassword) {
      showMsg("Password and Confirm Password do not match", true);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/setup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: setupEmail.trim().toLowerCase(),
          recoveryEmail: setupRecoveryEmail.trim().toLowerCase(),
          password: setupPassword,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        await AsyncStorage.setItem("admin", JSON.stringify(data));
        navigation.replace("AdminDashboardScreen");
      } else {
        showMsg(data.message || "Owner setup failed", true);
      }
    } catch (e) {
      showMsg("Cannot connect to backend. Is server running on port 8080?", true);
    }
    setLoading(false);
  };

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      showMsg("Please enter Email and Password", true);
      return;
    }
    if (!isGmail(email)) {
      showMsg("Owner Email must end with @gmail.com", true);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        await AsyncStorage.setItem("admin", JSON.stringify(data));
        navigation.replace("AdminDashboardScreen");
      } else {
        showMsg(data.message || "Wrong email or password", true);
      }
    } catch (e) {
      showMsg("Cannot connect to backend. Is server running on port 8080?", true);
    }
    setLoading(false);
  };

  const handleRequestOtp = async () => {
    if (!isGmail(fpEmail)) {
      showMsg("Primary email must end with @gmail.com", true);
      return;
    }
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/forgot-password/request`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: fpEmail.trim().toLowerCase() }),
      });
      const out = await res.json().catch(() => ({}));
      if (res.ok) {
        showMsg(out.message || "OTP sent to your Gmail");
        setOtpSent(true);
      } else showMsg(out.message || "Failed to send OTP", true);
    } catch {
      showMsg("Cannot connect to backend", true);
    }
  };

  const handleResetPass = async () => {
    if (!otp || !newPass) {
      showMsg("Enter OTP and New Password", true);
      return;
    }
    if (newPass.length < 4) {
      showMsg("Password must be at least 4 characters", true);
      return;
    }
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/forgot-password/reset`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: fpEmail.trim().toLowerCase(),
          otp,
          newPassword: newPass,
        }),
      });
      const out = await res.json().catch(() => ({}));
      if (res.ok) {
        showMsg(out.message || "Password reset successfully. Please login.");
        setShowForgotPass(false);
        setOtpSent(false);
        setOtp("");
        setNewPass("");
      } else showMsg(out.message || "Password reset failed", true);
    } catch {
      showMsg("Cannot connect to backend", true);
    }
  };

  const handleForgotEmail = async () => {
    if (!isGmail(feRecoveryEmail)) {
      showMsg("Recovery email must end with @gmail.com", true);
      return;
    }
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/forgot-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recoveryEmail: feRecoveryEmail.trim().toLowerCase() }),
      });
      const out = await res.json().catch(() => ({}));
      if (res.ok) showMsg(out.message || "Primary email sent to recovery email");
      else showMsg(out.message || "Failed", true);
    } catch {
      showMsg("Cannot connect to backend", true);
    }
  };

  if (mode === "loading") {
    return (
      <SafeAreaView style={[styles.center, { backgroundColor: hub.pageBg }]}>
        <ActivityIndicator size="large" color={hub.ctaBg} />
        <Text style={[styles.centerText, { color: hub.textSecondary }]}>
          Checking owner setup...
        </Text>
      </SafeAreaView>
    );
  }

  if (mode === "error") {
    return (
      <SafeAreaView style={[styles.center, { backgroundColor: hub.pageBg }]}>
        <View style={styles.topBar}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={[
              styles.backBtn,
              { backgroundColor: hub.cardBg, borderColor: hub.borderColor },
            ]}
          >
            <AppIcon name="arrow-left" size={16} color={hub.textPrimary} style={{ marginRight: 6 }} />
            <Text style={[styles.backText, { color: hub.textPrimary }]}>Back</Text>
          </TouchableOpacity>
          <ThemeToggleButton />
        </View>

        <View
          style={[
            styles.card,
            {
              backgroundColor: hub.cardBg,
              borderColor: hub.borderColor,
              marginTop: 40,
            },
          ]}
        >
          <Text style={[styles.centerTitle, { color: hub.textPrimary }]}>
            Backend Not Reachable
          </Text>
          {msg ? (
            <Text style={[styles.centerText, { color: hub.textSecondary }]}>
              {msg.text}
            </Text>
          ) : null}
          <TouchableOpacity
            style={[styles.btn, { backgroundColor: hub.ctaBg, marginTop: 18 }]}
            onPress={checkSetup}
          >
            <Text style={[styles.btnText, { color: hub.ctaText }]}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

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
          <AppIcon name="arrow-left" size={16} color={hub.textPrimary} style={{ marginRight: 6 }} />
          <Text style={[styles.backText, { color: hub.textPrimary }]}>Back</Text>
        </TouchableOpacity>
        <ThemeToggleButton />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <View
          style={[
            styles.card,
            {
              backgroundColor: hub.cardBg,
              borderColor: hub.borderColor,
            },
          ]}
        >
          <View style={[styles.shieldBadge, { backgroundColor: hub.accentSoft, borderColor: hub.borderColor }]}>
            <AppIcon name="user" size={24} color={hub.accentText} />
          </View>

          <Text style={[styles.kicker, { color: hub.accentText }]}>
            STORE OWNER ACCESS
          </Text>
          <Text style={[styles.title, { color: hub.textPrimary }]}>
            {mode === "setup" ? "Create Owner Account" : "Owner Sign In"}
          </Text>
          <Text style={[styles.sub, { color: hub.textSecondary }]}>
            Mobile Accessory Hub · Executive Console
          </Text>

          {msg ? (
            <View
              style={[
                styles.msgBox,
                msg.isError
                  ? { backgroundColor: hub.dangerBg, borderColor: hub.dangerText }
                  : { backgroundColor: hub.accentSoft, borderColor: hub.accent },
              ]}
            >
              <Text
                style={{
                  color: msg.isError ? hub.dangerText : hub.accentText,
                  fontWeight: "600",
                  fontSize: 14,
                }}
              >
                {msg.text}
              </Text>
            </View>
          ) : null}

          {mode === "setup" ? (
            <>
              <View
                style={[
                  styles.lockBox,
                  {
                    backgroundColor: hub.accentSoft,
                    borderColor: hub.borderColor,
                  },
                ]}
              >
                <Text style={[styles.lockTitle, { color: hub.accentText }]}>
                  One-Time Setup
                </Text>
                <Text style={[styles.lockText, { color: hub.textSecondary }]}>
                  This owner account can be created only once. After creation, this setup is locked.
                </Text>
              </View>

              <Text style={[styles.label, { color: hub.textSecondary }]}>
                Primary Owner Email
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: hub.inputBg,
                    borderColor: hub.borderColor,
                    color: hub.textPrimary,
                  },
                ]}
                placeholder="Primary Owner Email *"
                placeholderTextColor={hub.textSecondary}
                value={setupEmail}
                onChangeText={setSetupEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />

              <Text style={[styles.label, { color: hub.textSecondary }]}>
                Recovery Email
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: hub.inputBg,
                    borderColor: hub.borderColor,
                    color: hub.textPrimary,
                  },
                ]}
                placeholder="Recovery Email * (different Gmail)"
                placeholderTextColor={hub.textSecondary}
                value={setupRecoveryEmail}
                onChangeText={setSetupRecoveryEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />

              <Text style={[styles.label, { color: hub.textSecondary }]}>
                Password
              </Text>
              <View
                style={[
                  styles.passRow,
                  {
                    backgroundColor: hub.inputBg,
                    borderColor: hub.borderColor,
                  },
                ]}
              >
                <TextInput
                  style={[styles.passInput, { color: hub.textPrimary }]}
                  placeholder="Create Password *"
                  placeholderTextColor={hub.textSecondary}
                  secureTextEntry={!showSetupPass}
                  value={setupPassword}
                  onChangeText={setSetupPassword}
                />
                <TouchableOpacity
                  onPress={() => setShowSetupPass(!showSetupPass)}
                  style={styles.eyeBtn}
                >
                  <AppIcon
                    name={showSetupPass ? "eye-off" : "eye"}
                    size={19}
                    color={hub.textSecondary}
                  />
                </TouchableOpacity>
              </View>

              <Text style={[styles.label, { color: hub.textSecondary }]}>
                Confirm Password
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: hub.inputBg,
                    borderColor: hub.borderColor,
                    color: hub.textPrimary,
                  },
                ]}
                placeholder="Confirm Password *"
                placeholderTextColor={hub.textSecondary}
                secureTextEntry={!showSetupPass}
                value={setupConfirmPassword}
                onChangeText={setSetupConfirmPassword}
              />

              <TouchableOpacity
                style={[styles.btn, { backgroundColor: hub.ctaBg }]}
                onPress={handleSetup}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color={hub.ctaText} />
                ) : (
                  <Text style={[styles.btnText, { color: hub.ctaText }]}>
                    Create Owner Account
                  </Text>
                )}
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Text style={[styles.label, { color: hub.textSecondary }]}>
                Primary Owner Email
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: hub.inputBg,
                    borderColor: hub.borderColor,
                    color: hub.textPrimary,
                  },
                ]}
                placeholder="Primary Owner Email"
                placeholderTextColor={hub.textSecondary}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />

              <Text style={[styles.label, { color: hub.textSecondary }]}>
                Password
              </Text>
              <View
                style={[
                  styles.passRow,
                  {
                    backgroundColor: hub.inputBg,
                    borderColor: hub.borderColor,
                  },
                ]}
              >
                <TextInput
                  style={[styles.passInput, { color: hub.textPrimary }]}
                  placeholder="Password"
                  placeholderTextColor={hub.textSecondary}
                  secureTextEntry={!showPass}
                  value={password}
                  onChangeText={setPassword}
                  onSubmitEditing={handleLogin}
                />
                <TouchableOpacity
                  onPress={() => setShowPass(!showPass)}
                  style={styles.eyeBtn}
                >
                  <AppIcon
                    name={showPass ? "eye-off" : "eye"}
                    size={19}
                    color={hub.textSecondary}
                  />
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={[styles.btn, { backgroundColor: hub.ctaBg }]}
                onPress={handleLogin}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color={hub.ctaText} />
                ) : (
                  <Text style={[styles.btnText, { color: hub.ctaText }]}>
                    Access Dashboard →
                  </Text>
                )}
              </TouchableOpacity>

              <View style={styles.forgotRow}>
                <TouchableOpacity
                  onPress={() => {
                    setShowForgotPass(!showForgotPass);
                    setShowForgotEmail(false);
                  }}
                >
                  <Text style={[styles.linkSmall, { color: hub.accentText }]}>
                    Forgot Password?
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => {
                    setShowForgotEmail(!showForgotEmail);
                    setShowForgotPass(false);
                  }}
                >
                  <Text style={[styles.linkSmall, { color: hub.accentText }]}>
                    Forgot Email?
                  </Text>
                </TouchableOpacity>
              </View>

              {showForgotPass && (
                <View
                  style={[
                    styles.miniCard,
                    {
                      backgroundColor: hub.surfaceTint,
                      borderColor: hub.borderColor,
                    },
                  ]}
                >
                  <Text style={[styles.miniTitle, { color: hub.textPrimary }]}>
                    Reset Password via OTP
                  </Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        backgroundColor: hub.cardBg,
                        borderColor: hub.borderColor,
                        color: hub.textPrimary,
                      },
                    ]}
                    placeholder="Primary Owner Email"
                    placeholderTextColor={hub.textSecondary}
                    value={fpEmail}
                    onChangeText={setFpEmail}
                    autoCapitalize="none"
                  />
                  <TouchableOpacity
                    style={[styles.smallBtn, { backgroundColor: hub.ctaBg }]}
                    onPress={handleRequestOtp}
                  >
                    <Text style={[styles.btnText, { color: hub.ctaText }]}>
                      Send OTP to Primary Email
                    </Text>
                  </TouchableOpacity>
                  {otpSent && (
                    <View style={{ marginTop: 12 }}>
                      <TextInput
                        style={[
                          styles.input,
                          {
                            backgroundColor: hub.cardBg,
                            borderColor: hub.borderColor,
                            color: hub.textPrimary,
                          },
                        ]}
                        placeholder="6-Digit OTP"
                        placeholderTextColor={hub.textSecondary}
                        keyboardType="number-pad"
                        maxLength={6}
                        value={otp}
                        onChangeText={setOtp}
                      />
                      <View
                        style={[
                          styles.passRow,
                          {
                            backgroundColor: hub.cardBg,
                            borderColor: hub.borderColor,
                          },
                        ]}
                      >
                        <TextInput
                          style={[styles.passInput, { color: hub.textPrimary }]}
                          placeholder="New Password (min 4 chars)"
                          placeholderTextColor={hub.textSecondary}
                          secureTextEntry={!showNewPass}
                          value={newPass}
                          onChangeText={setNewPass}
                        />
                        <TouchableOpacity
                          onPress={() => setShowNewPass(!showNewPass)}
                          style={styles.eyeBtn}
                        >
                          <AppIcon
                            name={showNewPass ? "eye-off" : "eye"}
                            size={19}
                            color={hub.textSecondary}
                          />
                        </TouchableOpacity>
                      </View>
                      <TouchableOpacity
                        style={[styles.smallBtn, { backgroundColor: hub.ctaBg }]}
                        onPress={handleResetPass}
                      >
                        <Text style={[styles.btnText, { color: hub.ctaText }]}>
                          Reset Password
                        </Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              )}

              {showForgotEmail && (
                <View
                  style={[
                    styles.miniCard,
                    {
                      backgroundColor: hub.surfaceTint,
                      borderColor: hub.borderColor,
                    },
                  ]}
                >
                  <Text style={[styles.miniTitle, { color: hub.textPrimary }]}>
                    Recover Primary Email
                  </Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        backgroundColor: hub.cardBg,
                        borderColor: hub.borderColor,
                        color: hub.textPrimary,
                      },
                    ]}
                    placeholder="Recovery Email"
                    placeholderTextColor={hub.textSecondary}
                    value={feRecoveryEmail}
                    onChangeText={setFeRecoveryEmail}
                    autoCapitalize="none"
                  />
                  <TouchableOpacity
                    style={[styles.smallBtn, { backgroundColor: hub.ctaBg }]}
                    onPress={handleForgotEmail}
                  >
                    <Text style={[styles.btnText, { color: hub.ctaText }]}>
                      Send Primary Email to Recovery Email
                    </Text>
                  </TouchableOpacity>
                  <Text style={[styles.hintText, { color: hub.textSecondary }]}>
                    We will email your Primary Owner Email to this Recovery Email.
                  </Text>
                </View>
              )}
            </>
          )}
        </View>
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
    paddingHorizontal: 20,
    paddingTop: 16,
    width: "100%",
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: HUB_THEME.radii.pill,
    borderWidth: 1,
  },
  backText: { fontSize: 14, fontWeight: "600" },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  centerTitle: { fontSize: 22, fontWeight: "800", textAlign: "center" },
  centerText: {
    fontSize: 15,
    marginTop: 10,
    textAlign: "center",
    lineHeight: 22,
  },
  scroll: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 20,
  },
  card: {
    maxWidth: 440,
    width: "100%",
    alignSelf: "center",
    borderRadius: HUB_THEME.radii.card,
    borderWidth: 1,
    padding: 28,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  shieldBadge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginBottom: 12,
  },
  kicker: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.2,
    textAlign: "center",
    marginBottom: 4,
  },
  title: { fontSize: 24, fontWeight: "800", textAlign: "center" },
  sub: {
    fontSize: 14,
    marginTop: 6,
    marginBottom: 22,
    fontWeight: "500",
    textAlign: "center",
  },
  label: { fontSize: 13, fontWeight: "700", marginBottom: 6 },
  msgBox: {
    padding: 12,
    borderRadius: HUB_THEME.radii.input,
    marginBottom: 16,
    borderWidth: 1,
  },
  lockBox: {
    borderWidth: 1,
    borderRadius: HUB_THEME.radii.input,
    padding: 14,
    marginBottom: 18,
  },
  lockTitle: { fontWeight: "800", fontSize: 14 },
  lockText: { marginTop: 4, lineHeight: 20, fontSize: 13 },
  input: {
    borderWidth: 1,
    borderRadius: HUB_THEME.radii.input,
    paddingHorizontal: 14,
    paddingVertical: 13,
    marginBottom: 14,
    fontSize: 15,
    outlineStyle: "none",
  },
  passRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: HUB_THEME.radii.input,
    marginBottom: 14,
  },
  passInput: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
    outlineStyle: "none",
  },
  eyeBtn: { paddingHorizontal: 14, paddingVertical: 10 },
  btn: {
    paddingVertical: 15,
    borderRadius: HUB_THEME.radii.input,
    alignItems: "center",
    marginTop: 6,
  },
  smallBtn: {
    paddingVertical: 13,
    borderRadius: HUB_THEME.radii.input,
    alignItems: "center",
    marginTop: 6,
  },
  btnText: { fontSize: 15, fontWeight: "700", letterSpacing: 0.3 },
  forgotRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 18,
  },
  linkSmall: { fontWeight: "700", fontSize: 14 },
  miniCard: {
    borderWidth: 1,
    borderRadius: HUB_THEME.radii.card,
    padding: 16,
    marginTop: 18,
  },
  miniTitle: { fontWeight: "800", fontSize: 15, marginBottom: 12 },
  hintText: { fontSize: 13, marginTop: 10, lineHeight: 19 },
});