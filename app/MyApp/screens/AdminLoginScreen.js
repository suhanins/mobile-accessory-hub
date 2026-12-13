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

export default function AdminLoginScreen({ navigation }) {
  const { colors, isDark } = useAppTheme();

  // mode: loading | setup | login | error
  const [mode, setMode] = useState("loading");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null); // { text, isError }

  // Login fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);

  // One-time setup fields
  const [setupEmail, setSetupEmail] = useState("");
  const [setupRecoveryEmail, setSetupRecoveryEmail] = useState("");
  const [setupPassword, setSetupPassword] = useState("");
  const [setupConfirmPassword, setSetupConfirmPassword] = useState("");
  const [showSetupPass, setShowSetupPass] = useState(false);

  // Forgot password fields
  const [showForgotPass, setShowForgotPass] = useState(false);
  const [showForgotEmail, setShowForgotEmail] = useState(false);
  const [fpEmail, setFpEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPass, setNewPass] = useState("");
  const [showNewPass, setShowNewPass] = useState(false);
  const [otpSent, setOtpSent] = useState(false);

  // Forgot email field
  const [feRecoveryEmail, setFeRecoveryEmail] = useState("");

  const cardBorder = isDark ? "#0284C7" : colors.border;
  const subCardBorder = isDark ? "#0369A1" : colors.border;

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

  // ONE-TIME OWNER SETUP - locked by backend after first owner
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

  // OWNER LOGIN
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

  // FORGOT PASSWORD - Step 1: OTP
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

  // FORGOT PASSWORD - Step 2: reset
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

  // FORGOT EMAIL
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
      <SafeAreaView style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.centerText, { color: colors.textSecondary }]}>
          Checking owner setup...
        </Text>
      </SafeAreaView>
    );
  }

  if (mode === "error") {
    return (
      <SafeAreaView style={[styles.center, { backgroundColor: colors.background }]}>
        <View style={styles.topBar}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={[
              styles.backBtn,
              { backgroundColor: colors.surface, borderColor: cardBorder },
            ]}
          >
            <AppIcon name="arrow-left" size={16} color={colors.text} style={{ marginRight: 6 }} />
            <Text style={[styles.backText, { color: colors.text }]}>Back</Text>
          </TouchableOpacity>
          <ThemeToggleButton />
        </View>

        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: cardBorder,
              marginTop: 40,
            },
          ]}
        >
          <Text style={[styles.centerTitle, { color: colors.text }]}>
            Backend Not Reachable
          </Text>
          {msg ? (
            <Text style={[styles.centerText, { color: colors.textSecondary }]}>
              {msg.text}
            </Text>
          ) : null}
          <TouchableOpacity
            style={[styles.btn, { backgroundColor: colors.primary, marginTop: 18 }]}
            onPress={checkSetup}
          >
            <Text style={[styles.btnText, { color: isDark ? "#0B1120" : "#FFFFFF" }]}>
              Retry
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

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
          <AppIcon name="arrow-left" size={16} color={colors.text} style={{ marginRight: 6 }} />
          <Text style={[styles.backText, { color: colors.text }]}>Back</Text>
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
              backgroundColor: colors.surface,
              borderColor: cardBorder,
              shadowColor: colors.shadow,
            },
          ]}
        >
          <Text style={[styles.title, { color: colors.text }]}>
            {mode === "setup" ? "Create Owner Account" : "Owner Login"}
          </Text>
          <Text style={[styles.sub, { color: colors.primary }]}>
            Mobile Accessory Hub · Owner Only
          </Text>

          {msg ? (
            <View
              style={[
                styles.msgBox,
                msg.isError
                  ? { backgroundColor: colors.dangerSoft, borderColor: colors.danger }
                  : { backgroundColor: colors.badgeBg, borderColor: colors.primary },
              ]}
            >
              <Text
                style={{
                  color: msg.isError ? colors.danger : colors.badgeText,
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
                    backgroundColor: colors.surfaceAlt,
                    borderColor: subCardBorder,
                  },
                ]}
              >
                <Text style={[styles.lockTitle, { color: colors.primary }]}>
                  One-Time Setup
                </Text>
                <Text style={[styles.lockText, { color: colors.textSecondary }]}>
                  This owner account can be created only once. After creation, this setup is locked.
                </Text>
              </View>

              <Text style={[styles.label, { color: colors.textSecondary }]}>
                Primary Owner Email
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.inputBg,
                    borderColor: subCardBorder,
                    color: colors.text,
                  },
                ]}
                placeholder="Primary Owner Email *"
                placeholderTextColor={colors.textMuted}
                value={setupEmail}
                onChangeText={setSetupEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />

              <Text style={[styles.label, { color: colors.textSecondary }]}>
                Recovery Email
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.inputBg,
                    borderColor: subCardBorder,
                    color: colors.text,
                  },
                ]}
                placeholder="Recovery Email * (different Gmail)"
                placeholderTextColor={colors.textMuted}
                value={setupRecoveryEmail}
                onChangeText={setSetupRecoveryEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />

              <Text style={[styles.label, { color: colors.textSecondary }]}>
                Password
              </Text>
              <View
                style={[
                  styles.passRow,
                  {
                    backgroundColor: colors.inputBg,
                    borderColor: subCardBorder,
                  },
                ]}
              >
                <TextInput
                  style={[styles.passInput, { color: colors.text }]}
                  placeholder="Create Password *"
                  placeholderTextColor={colors.textMuted}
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
                    color={colors.textMuted}
                  />
                </TouchableOpacity>
              </View>

              <Text style={[styles.label, { color: colors.textSecondary }]}>
                Confirm Password
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.inputBg,
                    borderColor: subCardBorder,
                    color: colors.text,
                  },
                ]}
                placeholder="Confirm Password *"
                placeholderTextColor={colors.textMuted}
                secureTextEntry={!showSetupPass}
                value={setupConfirmPassword}
                onChangeText={setSetupConfirmPassword}
              />

              <TouchableOpacity
                style={[styles.btn, { backgroundColor: colors.primary }]}
                onPress={handleSetup}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color={isDark ? "#0B1120" : "#FFFFFF"} />
                ) : (
                  <Text style={[styles.btnText, { color: isDark ? "#0B1120" : "#FFFFFF" }]}>
                    Create Owner Account
                  </Text>
                )}
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Text style={[styles.label, { color: colors.textSecondary }]}>
                Primary Owner Email
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.inputBg,
                    borderColor: subCardBorder,
                    color: colors.text,
                  },
                ]}
                placeholder="Primary Owner Email"
                placeholderTextColor={colors.textMuted}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />

              <Text style={[styles.label, { color: colors.textSecondary }]}>
                Password
              </Text>
              <View
                style={[
                  styles.passRow,
                  {
                    backgroundColor: colors.inputBg,
                    borderColor: subCardBorder,
                  },
                ]}
              >
                <TextInput
                  style={[styles.passInput, { color: colors.text }]}
                  placeholder="Password"
                  placeholderTextColor={colors.textMuted}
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
                    color={colors.textMuted}
                  />
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={[styles.btn, { backgroundColor: colors.primary }]}
                onPress={handleLogin}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color={isDark ? "#0B1120" : "#FFFFFF"} />
                ) : (
                  <Text style={[styles.btnText, { color: isDark ? "#0B1120" : "#FFFFFF" }]}>
                    Login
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
                  <Text style={[styles.linkSmall, { color: colors.primary }]}>
                    Forgot Password?
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => {
                    setShowForgotEmail(!showForgotEmail);
                    setShowForgotPass(false);
                  }}
                >
                  <Text style={[styles.linkSmall, { color: colors.primary }]}>
                    Forgot Email?
                  </Text>
                </TouchableOpacity>
              </View>

              {showForgotPass && (
                <View
                  style={[
                    styles.miniCard,
                    {
                      backgroundColor: colors.surfaceAlt,
                      borderColor: subCardBorder,
                    },
                  ]}
                >
                  <Text style={[styles.miniTitle, { color: colors.text }]}>
                    Reset Password via OTP
                  </Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        backgroundColor: colors.inputBg,
                        borderColor: subCardBorder,
                        color: colors.text,
                      },
                    ]}
                    placeholder="Primary Owner Email"
                    placeholderTextColor={colors.textMuted}
                    value={fpEmail}
                    onChangeText={setFpEmail}
                    autoCapitalize="none"
                  />
                  <TouchableOpacity
                    style={[styles.smallBtn, { backgroundColor: colors.primary }]}
                    onPress={handleRequestOtp}
                  >
                    <Text style={[styles.btnText, { color: isDark ? "#0B1120" : "#FFFFFF" }]}>
                      Send OTP to Primary Email
                    </Text>
                  </TouchableOpacity>
                  {otpSent && (
                    <View style={{ marginTop: 12 }}>
                      <TextInput
                        style={[
                          styles.input,
                          {
                            backgroundColor: colors.inputBg,
                            borderColor: subCardBorder,
                            color: colors.text,
                          },
                        ]}
                        placeholder="6-Digit OTP"
                        placeholderTextColor={colors.textMuted}
                        keyboardType="number-pad"
                        maxLength={6}
                        value={otp}
                        onChangeText={setOtp}
                      />
                      <View
                        style={[
                          styles.passRow,
                          {
                            backgroundColor: colors.inputBg,
                            borderColor: subCardBorder,
                          },
                        ]}
                      >
                        <TextInput
                          style={[styles.passInput, { color: colors.text }]}
                          placeholder="New Password (min 4 chars)"
                          placeholderTextColor={colors.textMuted}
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
                            color={colors.textMuted}
                          />
                        </TouchableOpacity>
                      </View>
                      <TouchableOpacity
                        style={[styles.smallBtn, { backgroundColor: colors.primary }]}
                        onPress={handleResetPass}
                      >
                        <Text style={[styles.btnText, { color: isDark ? "#0B1120" : "#FFFFFF" }]}>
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
                      backgroundColor: colors.surfaceAlt,
                      borderColor: subCardBorder,
                    },
                  ]}
                >
                  <Text style={[styles.miniTitle, { color: colors.text }]}>
                    Recover Primary Email
                  </Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        backgroundColor: colors.inputBg,
                        borderColor: subCardBorder,
                        color: colors.text,
                      },
                    ]}
                    placeholder="Recovery Email"
                    placeholderTextColor={colors.textMuted}
                    value={feRecoveryEmail}
                    onChangeText={setFeRecoveryEmail}
                    autoCapitalize="none"
                  />
                  <TouchableOpacity
                    style={[styles.smallBtn, { backgroundColor: colors.primary }]}
                    onPress={handleForgotEmail}
                  >
                    <Text style={[styles.btnText, { color: isDark ? "#0B1120" : "#FFFFFF" }]}>
                      Send Primary Email to Recovery Email
                    </Text>
                  </TouchableOpacity>
                  <Text style={[styles.hintText, { color: colors.textSecondary }]}>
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
  safe: {
    flex: 1,
  },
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
    borderRadius: 20,
    borderWidth: 1.5,
  },
  backText: {
    fontSize: 14,
    fontWeight: "600",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  centerTitle: {
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
  },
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
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 28,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  title: {
    fontSize: 25,
    fontWeight: "700",
  },
  sub: {
    fontSize: 14,
    marginTop: 6,
    marginBottom: 22,
    fontWeight: "600",
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 6,
  },
  msgBox: {
    padding: 12,
    borderRadius: 10,
    marginBottom: 16,
    borderWidth: 1,
  },
  lockBox: {
    borderWidth: 1.5,
    borderRadius: 10,
    padding: 14,
    marginBottom: 18,
  },
  lockTitle: {
    fontWeight: "700",
    fontSize: 15,
  },
  lockText: {
    marginTop: 4,
    lineHeight: 21,
    fontSize: 14,
  },
  input: {
    borderWidth: 1.5,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 13,
    marginBottom: 14,
    fontSize: 16,
    outlineStyle: "none",
  },
  passRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderRadius: 10,
    marginBottom: 14,
  },
  passInput: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 16,
    outlineStyle: "none",
  },
  eyeBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  btn: {
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 6,
  },
  smallBtn: {
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 6,
  },
  btnText: {
    fontSize: 16,
    fontWeight: "700",
  },
  forgotRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 18,
  },
  linkSmall: {
    fontWeight: "600",
    fontSize: 15,
  },
  miniCard: {
    borderWidth: 1.5,
    borderRadius: 12,
    padding: 16,
    marginTop: 18,
  },
  miniTitle: {
    fontWeight: "700",
    fontSize: 16,
    marginBottom: 12,
  },
  hintText: {
    fontSize: 13,
    marginTop: 10,
    lineHeight: 19,
  },
});