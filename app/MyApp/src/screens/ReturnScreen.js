import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system/legacy";
import { BACKEND_URL } from "../api/config";
import { useShop } from "../context/ShopContext";
import AppIcon from "../components/AppIcon";
import { useAppTheme } from "../context/ThemeContext";

const REASONS = [
  "Defective Product",
  "Wrong Item Received",
  "Damaged in Shipping",
  "Not as Described",
  "Changed Mind",
  "Other",
];

function notify(title, message) {
  if (Platform.OS === "web") {
    window.alert(`${title}\n\n${message}`);
    return;
  }
  Alert.alert(title, message);
}

function itemsText(order) {
  if (Array.isArray(order.items)) return order.items.join(", ");
  if (typeof order.items === "string" && order.items.trim() !== "")
    return order.items;
  if (order.itemsJson) {
    try {
      const arr = JSON.parse(order.itemsJson);
      if (Array.isArray(arr)) {
        return arr.map((i) => `${i.name} × ${i.quantity}`).join(", ");
      }
    } catch (e) {
      // ignore and fall through
    }
  }
  return "Items not available";
}

async function imageToBase64(uri) {
  if (Platform.OS === "web") {
    const blob = await (await fetch(uri)).blob();
    const type = blob.type || "image/jpeg";
    const base64 = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(String(reader.result).split(",")[1]);
      reader.onerror = () => reject(new Error("Could not read the photo"));
      reader.readAsDataURL(blob);
    });
    return { base64, type };
  }
  const base64 = await FileSystem.readAsStringAsync(uri, { encoding: "base64" });
  return { base64, type: "image/jpeg" };
}

export default function ReturnScreen({ route, navigation }) {
  const { colors, isDark } = useAppTheme();
  const cardBorder = isDark ? "#0284C7" : colors.border;
  const activeBtnText = isDark ? "#0B1120" : "#FFFFFF";

  const { customer, orders } = useShop();

  const deliveredOrders = (orders || []).filter(
    (o) => o.status === "delivered"
  );
  const preselectId = route.params?.orderId ?? null;

  const [selectedOrderId, setSelectedOrderId] = useState(() => {
    if (
      preselectId != null &&
      deliveredOrders.some((o) => o.id === preselectId)
    ) {
      return preselectId;
    }
    return deliveredOrders.length > 0 ? deliveredOrders[0].id : null;
  });
  const [actionType, setActionType] = useState("return");
  const [reason, setReason] = useState(null);
  const [details, setDetails] = useState("");
  const [photo, setPhoto] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [successInfo, setSuccessInfo] = useState(null);

  const [myRequests, setMyRequests] = useState([]);
  const [reqLoading, setReqLoading] = useState(true);

  const REQUEST_STATUS_THEME = {
    submitted: {
      label: "Waiting for shop review",
      color: isDark ? "#FACC15" : "#B45309",
      bg: isDark ? "rgba(250, 204, 21, 0.14)" : "#FEF3C7",
    },
    approved: {
      label: "Approved",
      color: colors.badgeText,
      bg: colors.badgeBg,
    },
    rejected: {
      label: "Rejected",
      color: colors.danger,
      bg: colors.dangerSoft,
    },
  };

  const loadRequests = useCallback(async () => {
    if (!customer?.token) {
      setReqLoading(false);
      return;
    }
    setReqLoading(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/returns/mine`, {
        headers: { "X-Customer-Token": customer.token },
      });
      const data = res.ok ? await res.json() : [];
      setMyRequests(Array.isArray(data) ? data : []);
    } catch (e) {
      setMyRequests([]);
    }
    setReqLoading(false);
  }, [customer?.token]);

  useEffect(() => {
    loadRequests();
    const unsub = navigation.addListener("focus", loadRequests);
    return unsub;
  }, [loadRequests, navigation]);

  const pickFromGallery = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        quality: 0.6,
      });
      if (!result.canceled && result.assets?.[0]?.uri) {
        setPhoto({ uri: result.assets[0].uri });
      }
    } catch (e) {
      notify("Notice", "Could not open the gallery.");
    }
  };

  const takeWithCamera = async () => {
    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (perm.status !== "granted") {
        notify("Permission needed", "Please allow camera access.");
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        quality: 0.6,
      });
      if (!result.canceled && result.assets?.[0]?.uri) {
        setPhoto({ uri: result.assets[0].uri });
      }
    } catch (e) {
      notify("Notice", "Could not open the camera.");
    }
  };

  const handleSubmit = async () => {
    if (!customer?.token) {
      notify(
        "Please wait",
        "Your account is still loading. Try again in a moment."
      );
      return;
    }
    if (!selectedOrderId) {
      notify("Select an order", "Please select a delivered order.");
      return;
    }
    if (!reason) {
      notify(
        "Choose the issue",
        "Please tap the reason that matches your problem."
      );
      return;
    }

    setSubmitting(true);
    try {
      let photoBase64 = null;
      let photoType = null;
      if (photo) {
        const converted = await imageToBase64(photo.uri);
        photoBase64 = converted.base64;
        photoType = converted.type;
      }

      const res = await fetch(`${BACKEND_URL}/api/returns`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Customer-Token": customer.token,
        },
        body: JSON.stringify({
          orderId: selectedOrderId,
          actionType,
          reason,
          details,
          photoBase64,
          photoType,
        }),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Request failed");
      }

      const data = await res.json();
      setSuccessInfo(data);
      setReason(null);
      setDetails("");
      setPhoto(null);
      setActionType("return");
      await loadRequests();
    } catch (e) {
      notify("Could not submit", e.message);
    }
    setSubmitting(false);
  };

  // ---------- success view ----------
  if (successInfo) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <ScrollView contentContainerStyle={styles.box}>
          <View
            style={[
              styles.successCard,
              {
                backgroundColor: colors.surface,
                borderColor: cardBorder,
              },
            ]}
          >
            <View
              style={[
                styles.successCircle,
                {
                  backgroundColor: colors.badgeBg,
                  borderColor: colors.primary,
                },
              ]}
            >
              <Text style={[styles.successTick, { color: colors.primary }]}>
                ✓
              </Text>
            </View>
            <Text style={[styles.successTitle, { color: colors.primary }]}>
              {successInfo.actionType === "exchange"
                ? "Exchange Request Sent"
                : "Return Request Sent"}
            </Text>
            <Text style={[styles.successBody, { color: colors.text }]}>
              Order {successInfo.orderCode} · Reason: {successInfo.reason}
            </Text>
            <View
              style={[
                styles.pendingBadge,
                { backgroundColor: REQUEST_STATUS_THEME.submitted.bg },
              ]}
            >
              <Text
                style={{
                  color: REQUEST_STATUS_THEME.submitted.color,
                  fontWeight: "700",
                  fontSize: 13,
                }}
              >
                Waiting for shop review
              </Text>
            </View>
            <Text
              style={[
                styles.muted,
                {
                  color: colors.textSecondary,
                  textAlign: "center",
                  marginTop: 12,
                },
              ]}
            >
              The shop will approve or reject it. You will see the decision
              below and in Notifications.
            </Text>
            <TouchableOpacity
              activeOpacity={0.85}
              style={[styles.primaryBtn, { backgroundColor: colors.primary }]}
              onPress={() => navigation.navigate("Notifications")}
            >
              <Text style={[styles.primaryBtnText, { color: activeBtnText }]}>
                Open Notifications
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.secondaryBtn}
              onPress={() => setSuccessInfo(null)}
            >
              <Text
                style={[styles.secondaryBtnText, { color: colors.primary }]}
              >
                Back to my requests
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ---------- main form ----------
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.box}>
        <Text style={[styles.title, { color: colors.text }]}>
          Return / Exchange
        </Text>
        <Text style={[styles.muted, { color: colors.textSecondary }]}>
          Only delivered orders can be returned or exchanged.
        </Text>

        {deliveredOrders.length === 0 ? (
          <View
            style={[
              styles.card,
              {
                backgroundColor: colors.surface,
                borderColor: cardBorder,
              },
            ]}
          >
            <Text style={[styles.body, { color: colors.textSecondary }]}>
              You have no delivered orders yet.
            </Text>
          </View>
        ) : (
          <>
            <Text
              style={[styles.sectionLabel, { color: colors.textSecondary }]}
            >
              1. Select the order
            </Text>
            {deliveredOrders.map((order) => {
              const selected = selectedOrderId === order.id;
              return (
                <TouchableOpacity
                  key={String(order.id)}
                  activeOpacity={0.85}
                  style={[
                    styles.orderCard,
                    {
                      backgroundColor: selected
                        ? colors.primarySoft
                        : colors.surface,
                      borderColor: selected ? colors.primary : cardBorder,
                    },
                  ]}
                  onPress={() => setSelectedOrderId(order.id)}
                >
                  <View style={styles.rowBetween}>
                    <View style={styles.radioRow}>
                      <View
                        style={[
                          styles.radioOuter,
                          {
                            borderColor: selected
                              ? colors.primary
                              : colors.textMuted,
                          },
                        ]}
                      >
                        {selected && (
                          <View
                            style={[
                              styles.radioInner,
                              { backgroundColor: colors.primary },
                            ]}
                          />
                        )}
                      </View>
                      <Text style={[styles.orderCode, { color: colors.text }]}>
                        {order.orderCode}
                      </Text>
                    </View>
                    <Text
                      style={[
                        styles.priceText,
                        { color: colors.primary },
                      ]}
                    >
                      ₹{order.total}
                    </Text>
                  </View>
                  <Text style={[styles.body, { color: colors.text }]}>
                    {itemsText(order)}
                  </Text>
                  <Text
                    style={[styles.muted, { color: colors.textSecondary }]}
                  >
                    Ordered on {order.orderDate}
                  </Text>
                </TouchableOpacity>
              );
            })}

            <Text
              style={[styles.sectionLabel, { color: colors.textSecondary }]}
            >
              2. What do you want?
            </Text>
            <View style={styles.rowGap}>
              <TouchableOpacity
                activeOpacity={0.85}
                style={[
                  styles.choiceBtn,
                  {
                    backgroundColor:
                      actionType === "return"
                        ? colors.primary
                        : colors.surface,
                    borderColor:
                      actionType === "return" ? colors.primary : cardBorder,
                  },
                ]}
                onPress={() => setActionType("return")}
              >
                <Text
                  style={[
                    styles.choiceText,
                    {
                      color:
                        actionType === "return"
                          ? activeBtnText
                          : colors.text,
                    },
                  ]}
                >
                  Return
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                activeOpacity={0.85}
                style={[
                  styles.choiceBtn,
                  {
                    backgroundColor:
                      actionType === "exchange"
                        ? colors.primary
                        : colors.surface,
                    borderColor:
                      actionType === "exchange" ? colors.primary : cardBorder,
                  },
                ]}
                onPress={() => setActionType("exchange")}
              >
                <Text
                  style={[
                    styles.choiceText,
                    {
                      color:
                        actionType === "exchange"
                          ? activeBtnText
                          : colors.text,
                    },
                  ]}
                >
                  Exchange
                </Text>
              </TouchableOpacity>
            </View>

            <Text
              style={[styles.sectionLabel, { color: colors.textSecondary }]}
            >
              3. What is the issue? (tap one)
            </Text>
            {REASONS.map((r) => {
              const selected = reason === r;
              return (
                <TouchableOpacity
                  key={r}
                  activeOpacity={0.85}
                  style={[
                    styles.reasonCard,
                    {
                      backgroundColor: selected
                        ? colors.primarySoft
                        : colors.surface,
                      borderColor: selected ? colors.primary : cardBorder,
                    },
                  ]}
                  onPress={() => setReason(r)}
                >
                  <View style={styles.radioRow}>
                    <View
                      style={[
                        styles.radioOuter,
                        {
                          borderColor: selected
                            ? colors.primary
                            : colors.textMuted,
                        },
                      ]}
                    >
                      {selected && (
                        <View
                          style={[
                            styles.radioInner,
                            { backgroundColor: colors.primary },
                          ]}
                        />
                      )}
                    </View>
                    <Text
                      style={[
                        styles.reasonText,
                        {
                          color: selected ? colors.primary : colors.text,
                          fontWeight: selected ? "700" : "500",
                        },
                      ]}
                    >
                      {r}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}

            <Text
              style={[styles.sectionLabel, { color: colors.textSecondary }]}
            >
              4. Tell us more (optional)
            </Text>
            <TextInput
              style={[
                styles.detailsInput,
                {
                  backgroundColor: colors.inputBg,
                  borderColor: cardBorder,
                  color: colors.text,
                },
              ]}
              placeholder="Describe the problem in a few words..."
              placeholderTextColor={colors.textMuted}
              value={details}
              onChangeText={setDetails}
              multiline
              maxLength={1000}
            />

            <Text
              style={[styles.sectionLabel, { color: colors.textSecondary }]}
            >
              5. Photo of the product (optional)
            </Text>
            <View style={styles.rowGap}>
              <TouchableOpacity
                activeOpacity={0.85}
                style={[
                  styles.photoBtn,
                  {
                    backgroundColor: colors.surface,
                    borderColor: cardBorder,
                  },
                ]}
                onPress={pickFromGallery}
              >
                <AppIcon name="image" size={18} color={colors.primary} />
                <Text style={[styles.photoBtnText, { color: colors.primary }]}>
                  Gallery
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                activeOpacity={0.85}
                style={[
                  styles.photoBtn,
                  {
                    backgroundColor: colors.surface,
                    borderColor: cardBorder,
                  },
                ]}
                onPress={takeWithCamera}
              >
                <AppIcon name="camera" size={18} color={colors.primary} />
                <Text style={[styles.photoBtnText, { color: colors.primary }]}>
                  Camera
                </Text>
              </TouchableOpacity>
            </View>

            {photo ? (
              <View style={styles.previewBox}>
                <Image
                  source={{ uri: photo.uri }}
                  style={[
                    styles.previewImage,
                    {
                      backgroundColor: colors.surfaceAlt,
                      borderColor: cardBorder,
                    },
                  ]}
                />
                <TouchableOpacity onPress={() => setPhoto(null)}>
                  <Text
                    style={[styles.removePhoto, { color: colors.danger }]}
                  >
                    Remove photo
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              <Text style={[styles.muted, { color: colors.textSecondary }]}>
                A photo helps the shop decide faster.
              </Text>
            )}

            <TouchableOpacity
              activeOpacity={0.85}
              style={[
                styles.submitBtn,
                {
                  backgroundColor:
                    !selectedOrderId || !reason || submitting
                      ? colors.surfaceAlt
                      : colors.primary,
                },
              ]}
              disabled={!selectedOrderId || !reason || submitting}
              onPress={handleSubmit}
            >
              <Text
                style={[
                  styles.submitBtnText,
                  {
                    color:
                      !selectedOrderId || !reason || submitting
                        ? colors.textMuted
                        : activeBtnText,
                  },
                ]}
              >
                {submitting
                  ? "Sending..."
                  : `Submit ${
                      actionType === "exchange" ? "Exchange" : "Return"
                    } Request`}
              </Text>
            </TouchableOpacity>
          </>
        )}

        <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
          My requests
        </Text>
        {reqLoading ? (
          <ActivityIndicator color={colors.primary} />
        ) : myRequests.length === 0 ? (
          <Text style={[styles.muted, { color: colors.textSecondary }]}>
            You have not requested any return or exchange yet.
          </Text>
        ) : (
          myRequests.map((r) => {
            const cfg =
              REQUEST_STATUS_THEME[r.status] || REQUEST_STATUS_THEME.submitted;
            return (
              <View
                key={String(r.id)}
                style={[
                  styles.card,
                  {
                    backgroundColor: colors.surface,
                    borderColor: cardBorder,
                  },
                ]}
              >
                <View style={styles.rowBetween}>
                  <Text style={[styles.orderCode, { color: colors.text }]}>
                    {r.actionType === "exchange" ? "Exchange" : "Return"} ·{" "}
                    {r.orderCode}
                  </Text>
                  <View style={[styles.badge, { backgroundColor: cfg.bg }]}>
                    <Text style={[styles.badgeText, { color: cfg.color }]}>
                      {cfg.label}
                    </Text>
                  </View>
                </View>
                <Text style={[styles.body, { color: colors.text }]}>
                  Reason: {r.reason}
                </Text>
                {r.details ? (
                  <Text
                    style={[styles.muted, { color: colors.textSecondary }]}
                  >
                    {r.details}
                  </Text>
                ) : null}
                {r.hasPhoto ? (
                  <Image
                    source={{ uri: BACKEND_URL + r.photoUrl }}
                    style={styles.requestThumb}
                  />
                ) : null}
                {r.adminNote ? (
                  <Text
                    style={[styles.adminNote, { color: colors.primary }]}
                  >
                    Shop note: {r.adminNote}
                  </Text>
                ) : null}
                <Text style={[styles.muted, { color: colors.textMuted }]}>
                  Requested on {r.requestDate}
                </Text>
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  box: {
    padding: 16,
    paddingBottom: 42,
    maxWidth: 680,
    width: "100%",
    alignSelf: "center",
  },
  title: { fontSize: 23, fontWeight: "700" },
  muted: { marginTop: 4, fontSize: 14, lineHeight: 20 },
  body: { fontSize: 15, marginTop: 6, lineHeight: 21 },
  sectionLabel: {
    marginTop: 20,
    marginBottom: 8,
    fontSize: 13,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 16,
    marginTop: 10,
  },
  orderCard: {
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1.5,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  radioRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    justifyContent: "center",
    alignItems: "center",
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  orderCode: { fontSize: 16, fontWeight: "700" },
  priceText: { fontSize: 16, fontWeight: "700" },
  rowGap: { flexDirection: "row", gap: 10 },
  choiceBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: "center",
  },
  choiceText: { fontSize: 15, fontWeight: "700" },
  reasonCard: {
    padding: 15,
    borderRadius: 12,
    borderWidth: 1.5,
    marginBottom: 8,
  },
  reasonText: { fontSize: 15 },
  detailsInput: {
    borderRadius: 12,
    borderWidth: 1.5,
    padding: 13,
    minHeight: 84,
    textAlignVertical: "top",
    fontSize: 16,
    outlineStyle: "none",
  },
  photoBtn: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  photoBtnText: { fontWeight: "700", fontSize: 15 },
  previewBox: { alignItems: "center", marginTop: 12 },
  previewImage: {
    width: 200,
    height: 150,
    borderRadius: 10,
    borderWidth: 1.2,
  },
  removePhoto: { marginTop: 8, fontWeight: "700", fontSize: 14 },
  submitBtn: {
    marginTop: 22,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  submitBtnText: { fontWeight: "700", fontSize: 16 },
  successCard: {
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 24,
    alignItems: "center",
    marginTop: 20,
  },
  successCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 3,
    justifyContent: "center",
    alignItems: "center",
  },
  successTick: { fontSize: 46, fontWeight: "700", lineHeight: 54 },
  successTitle: {
    marginTop: 14,
    fontSize: 21,
    fontWeight: "700",
    textAlign: "center",
  },
  successBody: { marginTop: 8, fontSize: 15, textAlign: "center" },
  pendingBadge: {
    marginTop: 12,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
  },
  primaryBtn: {
    marginTop: 20,
    alignSelf: "stretch",
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
  },
  primaryBtnText: { fontWeight: "700", fontSize: 16 },
  secondaryBtn: { marginTop: 12, padding: 12, alignItems: "center" },
  secondaryBtnText: { fontWeight: "700", fontSize: 15 },
  badge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  badgeText: { fontSize: 12, fontWeight: "700" },
  requestThumb: { width: 120, height: 90, borderRadius: 8, marginTop: 10 },
  adminNote: { marginTop: 8, fontSize: 14, fontWeight: "700" },
});