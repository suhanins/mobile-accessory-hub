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
import { getHubTokens, HUB_THEME } from "../theme/hubTheme";

export default function OrdersScreen({ navigation }) {
  const { colors, isDark } = useAppTheme();
  const hub = getHubTokens(colors, isDark);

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
          backgroundColor: hub.cardBg,
          borderColor: hub.borderColor,
          borderLeftColor: hub.accent,
        },
      ]}
    >
      <View style={styles.cardHeader}>
        <Text style={[styles.orderId, { color: hub.textPrimary }]}>ORD{o.id}</Text>
        <View
          style={[
            styles.statusPill,
            {
              backgroundColor: isPast ? hub.accentSoft : hub.surfaceTint,
              borderColor: hub.borderColor,
            },
          ]}
        >
          <Text
            style={{
              fontSize: 12,
              fontWeight: "700",
              color: isPast ? hub.accentText : hub.textSecondary,
            }}
          >
            {isPast ? "Delivered" : "On the Way"}
          </Text>
        </View>
      </View>

      <Text style={[styles.dateText, { color: hub.textSecondary }]}>
        Placed on: {fmt(o.placedAt || o.createdAt)} ·{" "}
        {isPast
          ? `Delivered: ${fmt(o.deliveryDate)}`
          : `Expected: ${fmt(o.deliveryDate)}`}
      </Text>

      {/* DELIVERY PROGRESS BAR */}
      <View style={styles.progressRow}>
        <View style={styles.step}>
          <View style={[styles.dot, { backgroundColor: hub.accent }]} />
          <Text style={[styles.stepText, { color: hub.textSecondary }]}>
            Placed
          </Text>
        </View>
        <View style={[styles.line, { backgroundColor: hub.accent }]} />
        <View style={styles.step}>
          <View style={[styles.dot, { backgroundColor: hub.accent }]} />
          <Text style={[styles.stepText, { color: hub.textSecondary }]}>
            On the Way
          </Text>
        </View>
        <View
          style={[
            styles.line,
            { backgroundColor: isPast ? hub.accent : hub.borderColor },
          ]}
        />
        <View style={styles.step}>
          <View
            style={[
              styles.dot,
              { backgroundColor: isPast ? hub.accent : hub.borderColor },
            ]}
          />
          <Text style={[styles.stepText, { color: hub.textSecondary }]}>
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
                backgroundColor: hub.surfaceTint,
                borderColor: hub.borderColor,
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
                  backgroundColor: hub.cardBg,
                  borderColor: hub.borderColor,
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
                  color={hub.textSecondary}
                />
              )}
            </View>
            <View style={{ flex: 1 }}>
              <Text
                numberOfLines={1}
                style={[styles.prodTitle, { color: hub.textPrimary }]}
              >
                {i.name}
              </Text>
              <Text style={[styles.prodMeta, { color: hub.textSecondary }]}>
                {i.quantity} × ₹{i.price} = ₹{i.quantity * i.price}
              </Text>
              <Text style={[styles.viewText, { color: hub.accentText }]}>
                Tap to view product
              </Text>
            </View>
            <AppIcon
              name="chevron-right"
              size={22}
              color={hub.accentText}
            />
          </TouchableOpacity>
        );
      })}

      {/* TOTAL */}
      <View
        style={[
          styles.totalRow,
          { borderTopColor: hub.borderColor },
        ]}
      >
        <Text style={[styles.totalQty, { color: hub.textSecondary }]}>
          Total Qty: {o.totalQuantity}
        </Text>
        <Text style={[styles.totalPrice, { color: hub.textPrimary }]}>
          ₹{o.total || o.totalAmount}
        </Text>
      </View>

      {!isPast && (
        <>
          <Text style={[styles.confirmHint, { color: hub.textSecondary }]}>
            Tap below only after you have received your items
          </Text>
          <TouchableOpacity
            activeOpacity={0.85}
            style={[styles.confirmBtn, { backgroundColor: hub.ctaBg }]}
            onPress={() => setConfirmOrder(o)}
          >
            <Text style={[styles.confirmBtnText, { color: hub.ctaText }]}>
              Confirm Delivery
            </Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );

  if (orders.length === 0) {
    return (
      <View style={[styles.emptyCenter, { backgroundColor: hub.pageBg }]}>
        <View
          style={[
            styles.emptyCard,
            {
              backgroundColor: hub.cardBg,
              borderColor: hub.borderColor,
            },
          ]}
        >
          <View
            style={[
              styles.emptyIconBox,
              {
                backgroundColor: hub.accentSoft,
                borderColor: hub.borderColor,
              },
            ]}
          >
            <AppIcon name="box" size={30} color={hub.accentText} />
          </View>
          <Text style={[styles.emptyTitle, { color: hub.textPrimary }]}>
            No Orders Yet
          </Text>
          {loadError ? (
            <Text style={{ color: hub.dangerText, marginTop: 8, fontSize: 14 }}>
              {loadError}
            </Text>
          ) : (
            <Text style={[styles.emptySub, { color: hub.textSecondary }]}>
              Your orders will appear here
            </Text>
          )}
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: hub.pageBg }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.sectionHeaderRow}>
          <View style={[styles.roseBar, { backgroundColor: hub.accent }]} />
          <Text style={[styles.section, { color: hub.textPrimary }]}>
            Current Orders ({current.length})
          </Text>
        </View>
        {current.length === 0 ? (
          <Text style={[styles.empty, { color: hub.textSecondary }]}>
            No current orders
          </Text>
        ) : (
          current.map((o) => renderOrder(o, false))
        )}

        <View style={[styles.sectionHeaderRow, { marginTop: 10 }]}>
          <View style={[styles.roseBar, { backgroundColor: hub.accent }]} />
          <Text style={[styles.section, { color: hub.textPrimary }]}>
            Previous Orders ({past.length})
          </Text>
        </View>
        {past.length === 0 ? (
          <Text style={[styles.empty, { color: hub.textSecondary }]}>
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
                backgroundColor: hub.cardBg,
                borderColor: hub.borderColor,
              },
            ]}
          >
            <View
              style={[
                styles.modalIconBox,
                {
                  backgroundColor: hub.accentSoft,
                  borderColor: hub.borderColor,
                },
              ]}
            >
              <AppIcon name="box" size={28} color={hub.accentText} />
            </View>
            <Text style={[styles.modalTitle, { color: hub.textPrimary }]}>
              Confirm Delivery
            </Text>
            <Text style={[styles.modalText, { color: hub.textSecondary }]}>
              Have you received order ORD{confirmOrder.id}?
            </Text>
            <TouchableOpacity
              activeOpacity={0.85}
              style={[
                styles.confirmModalBtn,
                { backgroundColor: hub.ctaBg },
              ]}
              onPress={confirmDelivery}
            >
              <Text
                style={[styles.confirmModalBtnText, { color: hub.ctaText }]}
              >
                Yes, I Received It
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.85}
              style={[
                styles.cancelBtn,
                {
                  backgroundColor: hub.surfaceTint,
                  borderColor: hub.borderColor,
                },
              ]}
              onPress={() => setConfirmOrder(null)}
            >
              <Text style={[styles.cancelBtnText, { color: hub.textPrimary }]}>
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
    borderRadius: HUB_THEME.radii.card,
    borderWidth: 1,
    padding: 28,
    alignItems: "center",
  },
  emptyIconBox: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyTitle: { fontWeight: "800", fontSize: 20, marginTop: 14 },
  emptySub: { fontSize: 15, marginTop: 6 },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 6,
  },
  roseBar: {
    width: 4,
    height: 15,
    borderRadius: 2,
  },
  section: { fontSize: 18, fontWeight: "800" },
  empty: { paddingHorizontal: 16, fontSize: 15, marginBottom: 8 },
  card: {
    marginHorizontal: 14,
    marginBottom: 12,
    padding: 16,
    borderRadius: HUB_THEME.radii.card,
    borderWidth: 1,
    borderLeftWidth: 4,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  orderId: { fontWeight: "800", fontSize: 16 },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: HUB_THEME.radii.pill,
    borderWidth: 1,
  },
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
    borderRadius: HUB_THEME.radii.input,
    borderWidth: 1,
  },
  thumb: {
    width: 54,
    height: 54,
    borderRadius: HUB_THEME.radii.input,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    borderWidth: 1,
  },
  prodTitle: { fontSize: 15, fontWeight: "700" },
  prodMeta: { fontSize: 13, marginTop: 2 },
  viewText: { fontSize: 12, fontWeight: "700", marginTop: 4 },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  totalQty: { fontSize: 15, fontWeight: "600" },
  totalPrice: { fontWeight: "800", fontSize: 18 },
  confirmHint: { fontSize: 13, marginTop: 12, textAlign: "center" },
  confirmBtn: {
    marginTop: 8,
    paddingVertical: 14,
    borderRadius: HUB_THEME.radii.input,
    alignItems: "center",
  },
  confirmBtnText: { fontWeight: "700", fontSize: 16 },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(36, 34, 36, 0.65)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  },
  modalCard: {
    borderRadius: HUB_THEME.radii.card + 4,
    borderWidth: 1,
    padding: 26,
    alignItems: "center",
    width: "88%",
    maxWidth: 400,
  },
  modalIconBox: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  modalTitle: { fontSize: 20, fontWeight: "800", marginTop: 14 },
  modalText: {
    textAlign: "center",
    marginTop: 8,
    fontSize: 15,
    lineHeight: 22,
  },
  confirmModalBtn: {
    paddingVertical: 14,
    borderRadius: HUB_THEME.radii.input,
    alignItems: "center",
    marginTop: 20,
    width: "100%",
  },
  confirmModalBtnText: { fontWeight: "700", fontSize: 16 },
  cancelBtn: {
    paddingVertical: 14,
    borderRadius: HUB_THEME.radii.input,
    alignItems: "center",
    marginTop: 10,
    width: "100%",
    borderWidth: 1,
  },
  cancelBtnText: { fontWeight: "700", fontSize: 15 },
});