import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { fetchOrders, updateOrderStatus } from "../src/api/ordersApi";
import { getImageUrl } from "../constants/api";
import AppIcon from "../src/components/AppIcon";
import { useAppTheme } from "../src/context/ThemeContext";

export default function OrdersScreen({ navigation }) {
  const { colors, isDark } = useAppTheme();
  const cardBorder = isDark ? "#0284C7" : colors.border;
  const activeBtnText = isDark ? "#0B1120" : "#FFFFFF";

  const [orders, setOrders] = useState([]);
  const [confirmOrder, setConfirmOrder] = useState(null);
  const [loadError] = useState("");

  const load = async () => {
    const s = await AsyncStorage.getItem("user");
    const p = s ? JSON.parse(s) : {};
    const u = p.user ? p.user : p;
    const uid = String(u.id || u.userId || "");
    try {
      const data = await fetchOrders(uid);
      setOrders(Array.isArray(data) ? data : []);
    } catch (e) {}
  };

  useEffect(() => {
    load();
    const u = navigation.addListener("focus", load);
    return u;
  }, [navigation]);

  const confirmDelivery = async () => {
    if (!confirmOrder) return;
    try {
      await updateOrderStatus(confirmOrder.id, "Delivered");
    } catch (e) {
      alert(e.message);
    }
    setConfirmOrder(null);
    load();
  };

  const current = orders.filter((o) => o.status !== "Delivered");
  const past = orders.filter((o) => o.status === "Delivered");
  const fmt = (iso) =>
    iso
      ? new Date(iso).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      : "-";

  const renderOrder = (o, isPast) => (
    <View
      key={o.id}
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: cardBorder,
        },
      ]}
    >
      <View style={styles.cardHeader}>
        <Text style={[styles.orderId, { color: colors.text }]}>ORD{o.id}</Text>
        <View
          style={[
            styles.statusPill,
            {
              backgroundColor: isPast ? colors.badgeBg : colors.warningSoft,
            },
          ]}
        >
          <Text
            style={{
              fontSize: 12,
              fontWeight: "700",
              color: isPast ? colors.badgeText : colors.warning,
            }}
          >
            {isPast ? "Delivered" : "On the Way"}
          </Text>
        </View>
      </View>

      <Text style={[styles.dateText, { color: colors.textSecondary }]}>
        Placed on: {fmt(o.placedAt || o.createdAt)} ·{" "}
        {isPast
          ? `Delivered: ${fmt(o.deliveryDate)}`
          : `Expected: ${fmt(o.deliveryDate)}`}
      </Text>

      {/* DELIVERY PROGRESS BAR */}
      <View style={styles.progressRow}>
        <View style={styles.step}>
          <View style={[styles.dot, { backgroundColor: colors.primary }]} />
          <Text style={[styles.stepText, { color: colors.textSecondary }]}>
            Placed
          </Text>
        </View>
        <View style={[styles.line, { backgroundColor: colors.primary }]} />
        <View style={styles.step}>
          <View style={[styles.dot, { backgroundColor: colors.primary }]} />
          <Text style={[styles.stepText, { color: colors.textSecondary }]}>
            On the Way
          </Text>
        </View>
        <View
          style={[
            styles.line,
            { backgroundColor: isPast ? colors.primary : colors.border },
          ]}
        />
        <View style={styles.step}>
          <View
            style={[
              styles.dot,
              { backgroundColor: isPast ? colors.primary : colors.border },
            ]}
          />
          <Text style={[styles.stepText, { color: colors.textSecondary }]}>
            Delivered
          </Text>
        </View>
      </View>

      {/* ORDER ITEMS */}
      {(o.items || []).map((i, idx) => {
        const prodId = i.id || i.productId;
        const rawImg = i.image1 || i.image || null;
        const imgUri = rawImg
          ? rawImg.startsWith("http")
            ? rawImg
            : getImageUrl(rawImg)
          : null;
        return (
          <TouchableOpacity
            key={idx}
            activeOpacity={0.8}
            style={[
              styles.productRow,
              {
                backgroundColor: colors.surfaceAlt,
                borderColor: cardBorder,
              },
            ]}
            onPress={() => {
              if (prodId)
                navigation.navigate("ProductDetail", {
                  productId: prodId,
                  product: { ...i, id: prodId },
                });
            }}
          >
            <View
              style={[
                styles.thumb,
                {
                  backgroundColor: colors.surface,
                  borderColor: cardBorder,
                },
              ]}
            >
              {imgUri ? (
                <Image
                  source={{ uri: imgUri }}
                  style={{ width: "100%", height: "100%" }}
                  resizeMode="contain"
                />
              ) : (
                <AppIcon
                  name="smartphone"
                  size={22}
                  color={colors.textMuted}
                />
              )}
            </View>
            <View style={{ flex: 1 }}>
              <Text
                numberOfLines={1}
                style={[styles.prodTitle, { color: colors.text }]}
              >
                {i.name}
              </Text>
              <Text style={[styles.prodMeta, { color: colors.textSecondary }]}>
                {i.quantity} × ₹{i.price} = ₹{i.quantity * i.price}
              </Text>
              <Text style={[styles.viewText, { color: colors.primary }]}>
                Tap to view product
              </Text>
            </View>
            <AppIcon
              name="chevron-right"
              size={22}
              color={colors.textMuted}
            />
          </TouchableOpacity>
        );
      })}

      {/* TOTAL */}
      <View
        style={[
          styles.totalRow,
          { borderTopColor: colors.border },
        ]}
      >
        <Text style={[styles.totalQty, { color: colors.textSecondary }]}>
          Total Qty: {o.totalQuantity}
        </Text>
        <Text style={[styles.totalPrice, { color: colors.primary }]}>
          ₹{o.total || o.totalAmount}
        </Text>
      </View>

      {!isPast && (
        <>
          <Text style={[styles.confirmHint, { color: colors.textSecondary }]}>
            Tap below only after you have received your items
          </Text>
          <TouchableOpacity
            activeOpacity={0.85}
            style={[styles.confirmBtn, { backgroundColor: colors.primary }]}
            onPress={() => setConfirmOrder(o)}
          >
            <Text style={[styles.confirmBtnText, { color: activeBtnText }]}>
              Confirm Delivery
            </Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );

  if (orders.length === 0) {
    return (
      <View style={[styles.emptyCenter, { backgroundColor: colors.background }]}>
        <View
          style={[
            styles.emptyCard,
            {
              backgroundColor: colors.surface,
              borderColor: cardBorder,
            },
          ]}
        >
          <View
            style={[
              styles.emptyIconBox,
              {
                backgroundColor: colors.surfaceAlt,
                borderColor: cardBorder,
              },
            ]}
          >
            <AppIcon name="box" size={30} color={colors.primary} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.text }]}>
            No Orders Yet
          </Text>
          {loadError ? (
            <Text style={{ color: colors.danger, marginTop: 8, fontSize: 14 }}>
              {loadError}
            </Text>
          ) : (
            <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
              Your orders will appear here
            </Text>
          )}
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={[styles.section, { color: colors.text }]}>
          Current Orders ({current.length})
        </Text>
        {current.length === 0 ? (
          <Text style={[styles.empty, { color: colors.textSecondary }]}>
            No current orders
          </Text>
        ) : (
          current.map((o) => renderOrder(o, false))
        )}

        <Text style={[styles.section, { color: colors.text, marginTop: 10 }]}>
          Previous Orders ({past.length})
        </Text>
        {past.length === 0 ? (
          <Text style={[styles.empty, { color: colors.textSecondary }]}>
            No previous orders
          </Text>
        ) : (
          past.map((o) => renderOrder(o, true))
        )}
        <View style={{ height: 30 }} />
      </ScrollView>

      {confirmOrder && (
        <View style={styles.overlay}>
          <View
            style={[
              styles.modalCard,
              {
                backgroundColor: colors.surface,
                borderColor: cardBorder,
              },
            ]}
          >
            <View
              style={[
                styles.modalIconBox,
                {
                  backgroundColor: colors.primarySoft,
                  borderColor: colors.primary,
                },
              ]}
            >
              <AppIcon name="box" size={28} color={colors.primary} />
            </View>
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              Confirm Delivery
            </Text>
            <Text style={[styles.modalText, { color: colors.textSecondary }]}>
              Have you received order ORD{confirmOrder.id}?
            </Text>
            <TouchableOpacity
              activeOpacity={0.85}
              style={[
                styles.confirmModalBtn,
                { backgroundColor: colors.primary },
              ]}
              onPress={confirmDelivery}
            >
              <Text
                style={[styles.confirmModalBtnText, { color: activeBtnText }]}
              >
                Yes, I Received It
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.85}
              style={[
                styles.cancelBtn,
                {
                  backgroundColor: colors.surfaceAlt,
                  borderColor: cardBorder,
                },
              ]}
              onPress={() => setConfirmOrder(null)}
            >
              <Text style={[styles.cancelBtnText, { color: colors.text }]}>
                Not Yet
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: {
    maxWidth: 680,
    width: "100%",
    alignSelf: "center",
  },
  emptyCenter: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  emptyCard: {
    width: "100%",
    maxWidth: 400,
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 28,
    alignItems: "center",
  },
  emptyIconBox: {
    width: 60,
    height: 60,
    borderRadius: 16,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyTitle: { fontWeight: "700", fontSize: 20, marginTop: 14 },
  emptySub: { fontSize: 15, marginTop: 6 },
  section: { fontSize: 18, fontWeight: "700", padding: 16, paddingBottom: 6 },
  empty: { paddingHorizontal: 16, fontSize: 15, marginBottom: 8 },
  card: {
    marginHorizontal: 14,
    marginBottom: 12,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  orderId: { fontWeight: "700", fontSize: 16 },
  statusPill: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12 },
  dateText: { fontSize: 13, marginTop: 6 },
  progressRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 16,
    marginBottom: 6,
  },
  step: { alignItems: "center", width: 68 },
  dot: { width: 12, height: 12, borderRadius: 6 },
  stepText: { fontSize: 11, fontWeight: "600", marginTop: 5 },
  line: { flex: 1, height: 2.5, marginBottom: 16 },
  productRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 10,
    alignItems: "center",
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  thumb: {
    width: 54,
    height: 54,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    borderWidth: 1,
  },
  prodTitle: { fontSize: 15, fontWeight: "700" },
  prodMeta: { fontSize: 13, marginTop: 2 },
  viewText: { fontSize: 12, fontWeight: "600", marginTop: 4 },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  totalQty: { fontSize: 15, fontWeight: "600" },
  totalPrice: { fontWeight: "700", fontSize: 18 },
  confirmHint: { fontSize: 13, marginTop: 12, textAlign: "center" },
  confirmBtn: {
    marginTop: 8,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  confirmBtnText: { fontWeight: "700", fontSize: 16 },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.65)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  },
  modalCard: {
    borderRadius: 18,
    borderWidth: 1.5,
    padding: 26,
    alignItems: "center",
    width: "88%",
    maxWidth: 400,
  },
  modalIconBox: {
    width: 60,
    height: 60,
    borderRadius: 16,
    borderWidth: 1.5,
    justifyContent: "center",
    alignItems: "center",
  },
  modalTitle: { fontSize: 20, fontWeight: "700", marginTop: 14 },
  modalText: {
    textAlign: "center",
    marginTop: 8,
    fontSize: 15,
    lineHeight: 22,
  },
  confirmModalBtn: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 20,
    width: "100%",
  },
  confirmModalBtnText: { fontWeight: "700", fontSize: 16 },
  cancelBtn: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
    width: "100%",
    borderWidth: 1.2,
  },
  cancelBtnText: { fontWeight: "700", fontSize: 15 },
});