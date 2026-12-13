import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  SafeAreaView,
} from "react-native";
import { getImageUrl } from "../constants/api";
import { BACKEND_URL } from "../src/api/config";
import AppIcon from "../src/components/AppIcon";
import { useAppTheme } from "../src/context/ThemeContext";

export default function OwnerOrdersScreen({ navigation }) {
  const { colors, isDark } = useAppTheme();
  const cardBorder = isDark ? "#0284C7" : colors.border;
  const activeBtnText = isDark ? "#0B1120" : "#FFFFFF";

  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [confirmOrder, setConfirmOrder] = useState(null);

  const load = async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/orders/all`);
      if (res.ok) {
        const data = await res.json();
        setOrders(Array.isArray(data) ? data : []);
      }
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
      await fetch(`${BACKEND_URL}/api/orders/${confirmOrder.id}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "Delivered" }),
      });
    } catch (e) {}
    setConfirmOrder(null);
    load();
  };

  const fmt = (iso) =>
    iso
      ? new Date(iso).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      : "-";

  const current = orders.filter((o) => o.status !== "Delivered");
  const delivered = orders.filter((o) => o.status === "Delivered");
  const totalRevenue = orders.reduce(
    (sum, o) => sum + (o.total || o.totalAmount || 0),
    0
  );

  let filtered = orders;
  if (filter === "current") filtered = current;
  if (filter === "delivered") filtered = delivered;
  if (search.trim()) {
    const q = search.toLowerCase();
    filtered = filtered.filter(
      (o) =>
        (o.customerName || "").toLowerCase().includes(q) ||
        (o.shopName || "").toLowerCase().includes(q) ||
        (o.items || []).some((i) => (i.name || "").toLowerCase().includes(q))
    );
  }

  const renderOrder = (o) => {
    const isDelivered = o.status === "Delivered";
    return (
      <View
        key={o.id}
        style={[
          styles.card,
          {
            backgroundColor: colors.surface,
            borderColor: cardBorder,
            borderLeftColor: colors.primary,
          },
        ]}
      >
        <View style={styles.cardHeader}>
          <Text style={[styles.orderId, { color: colors.text }]}>
            ORD{o.id}
          </Text>
          <View
            style={[
              styles.pill,
              {
                backgroundColor: isDelivered
                  ? colors.badgeBg
                  : colors.warningSoft,
              },
            ]}
          >
            <Text
              style={{
                fontSize: 12,
                fontWeight: "700",
                color: isDelivered ? colors.badgeText : colors.warning,
              }}
            >
              {isDelivered ? "Delivered" : "On the Way"}
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.customerBox,
            {
              backgroundColor: colors.surfaceAlt,
              borderColor: cardBorder,
            },
          ]}
        >
          <Text style={[styles.customerLine, { color: colors.text }]}>
            {o.customerName || "Customer"} · {o.shopName || "Shop Not Saved"}
          </Text>
          <Text style={[styles.smallLine, { color: colors.textSecondary }]}>
            Phone: {o.phone || "-"}
          </Text>
          <Text style={[styles.smallLine, { color: colors.textSecondary }]}>
            Address: {o.address || "-"}
          </Text>
          <Text style={[styles.smallLine, { color: colors.textSecondary }]}>
            Placed: {fmt(o.placedAt || o.createdAt)} ·{" "}
            {isDelivered
              ? `Delivered: ${fmt(o.deliveryDate)}`
              : `Expected: ${fmt(o.deliveryDate)}`}
          </Text>
        </View>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        {(o.items || []).map((i, idx) => {
          const raw = i.image1 || i.image || null;
          const uri = raw
            ? raw.startsWith("http")
              ? raw
              : getImageUrl(raw)
            : null;
          return (
            <View key={idx} style={styles.productRow}>
              <View
                style={[
                  styles.thumb,
                  {
                    backgroundColor: colors.surfaceAlt,
                    borderColor: cardBorder,
                  },
                ]}
              >
                {uri ? (
                  <Image
                    source={{ uri }}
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
                  numberOfLines={2}
                  style={[styles.prodTitle, { color: colors.text }]}
                >
                  {i.name}
                </Text>
                <Text style={[styles.prodMrp, { color: colors.textSecondary }]}>
                  MRP ₹{i.price}
                </Text>
                <Text style={[styles.prodCalc, { color: colors.text }]}>
                  Qty: {i.quantity} × ₹{i.price} ={" "}
                  <Text style={{ fontWeight: "700", color: colors.primary }}>
                    ₹{i.quantity * i.price}
                  </Text>
                </Text>
              </View>
            </View>
          );
        })}

        <View style={[styles.totalRow, { borderTopColor: colors.border }]}>
          <Text style={[styles.totalQty, { color: colors.textSecondary }]}>
            Total Qty: {o.totalQuantity}
          </Text>
          <Text style={[styles.totalAmt, { color: colors.primary }]}>
            ₹{o.total || o.totalAmount}
          </Text>
        </View>

        {!isDelivered && (
          <TouchableOpacity
            activeOpacity={0.85}
            style={[styles.confirmBtn, { backgroundColor: colors.primary }]}
            onPress={() => setConfirmOrder(o)}
          >
            <Text style={[styles.confirmBtnText, { color: activeBtnText }]}>
              Confirm Delivery
            </Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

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
          <Text style={[styles.backText, { color: colors.text }]}>
            Dashboard
          </Text>
        </TouchableOpacity>
      </View>

      {orders.length === 0 ? (
        <View style={styles.emptyCenter}>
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
              <AppIcon name="shopping-bag" size={30} color={colors.primary} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              No Orders Yet
            </Text>
            <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
              All customers' orders will appear here
            </Text>
          </View>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Text style={[styles.pageTitle, { color: colors.text }]}>
            Order Management
          </Text>

          {/* SUMMARY CARDS */}
          <View style={styles.summaryRow}>
            <View
              style={[
                styles.summaryCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: cardBorder,
                },
              ]}
            >
              <Text style={[styles.summaryNum, { color: colors.primary }]}>
                {orders.length}
              </Text>
              <Text
                style={[styles.summaryLabel, { color: colors.textSecondary }]}
              >
                Total Orders
              </Text>
            </View>

            <View
              style={[
                styles.summaryCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: cardBorder,
                },
              ]}
            >
              <Text style={[styles.summaryNum, { color: colors.primary }]}>
                ₹{totalRevenue}
              </Text>
              <Text
                style={[styles.summaryLabel, { color: colors.textSecondary }]}
              >
                Revenue
              </Text>
            </View>

            <View
              style={[
                styles.summaryCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: cardBorder,
                },
              ]}
            >
              <Text style={[styles.summaryNum, { color: colors.primary }]}>
                {current.length}
              </Text>
              <Text
                style={[styles.summaryLabel, { color: colors.textSecondary }]}
              >
                Pending
              </Text>
            </View>
          </View>

          {/* SEARCH BAR */}
          <View
            style={[
              styles.searchWrap,
              {
                backgroundColor: colors.surface,
                borderColor: cardBorder,
              },
            ]}
          >
            <AppIcon
              name="search"
              size={16}
              color={colors.textMuted}
              style={{ marginRight: 8 }}
            />
            <TextInput
              style={[styles.searchInput, { color: colors.text }]}
              placeholder="Search customer, shop or product..."
              placeholderTextColor={colors.textMuted}
              value={search}
              onChangeText={setSearch}
            />
          </View>

          {/* FILTER TABS */}
          <View style={styles.tabRow}>
            {[
              { key: "all", label: `All (${orders.length})` },
              { key: "current", label: `Current (${current.length})` },
              { key: "delivered", label: `Previous (${delivered.length})` },
            ].map((t) => {
              const active = filter === t.key;
              return (
                <TouchableOpacity
                  key={t.key}
                  style={[
                    styles.tab,
                    {
                      backgroundColor: active ? colors.primary : colors.surface,
                      borderColor: active ? colors.primary : cardBorder,
                    },
                  ]}
                  onPress={() => setFilter(t.key)}
                >
                  <Text
                    style={[
                      styles.tabText,
                      { color: active ? activeBtnText : colors.text },
                    ]}
                  >
                    {t.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {filtered.length === 0 ? (
            <Text
              style={{
                padding: 16,
                color: colors.textSecondary,
                fontSize: 15,
              }}
            >
              No orders in this list
            </Text>
          ) : (
            filtered.map(renderOrder)
          )}
          <View style={{ height: 30 }} />
        </ScrollView>
      )}

      {/* CONFIRM DELIVERY MODAL */}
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
              Has order ORD{confirmOrder.id} reached{" "}
              {confirmOrder.customerName || "customer"}?
            </Text>
            <TouchableOpacity
              activeOpacity={0.85}
              style={[styles.modalConfirm, { backgroundColor: colors.primary }]}
              onPress={confirmDelivery}
            >
              <Text
                style={[styles.modalConfirmText, { color: activeBtnText }]}
              >
                Yes, Delivered
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.85}
              style={[
                styles.modalCancel,
                {
                  backgroundColor: colors.surfaceAlt,
                  borderColor: cardBorder,
                },
              ]}
              onPress={() => setConfirmOrder(null)}
            >
              <Text style={[styles.modalCancelText, { color: colors.text }]}>
                Cancel
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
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
  scrollContent: {
    maxWidth: 680,
    width: "100%",
    alignSelf: "center",
  },
  pageTitle: {
    fontSize: 22,
    fontWeight: "700",
    paddingHorizontal: 16,
    paddingTop: 10,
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
  emptySub: { fontSize: 15, marginTop: 6, textAlign: "center" },
  summaryRow: { flexDirection: "row", gap: 10, padding: 14 },
  summaryCard: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1.5,
    padding: 14,
    alignItems: "center",
  },
  summaryNum: { fontWeight: "700", fontSize: 19 },
  summaryLabel: { fontSize: 13, fontWeight: "600", marginTop: 4 },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 14,
    marginBottom: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
    outlineStyle: "none",
  },
  tabRow: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 14,
    marginBottom: 12,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1.2,
    alignItems: "center",
  },
  tabText: { fontWeight: "700", fontSize: 14 },
  card: {
    marginHorizontal: 14,
    marginBottom: 14,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1.5,
    borderLeftWidth: 4,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  orderId: { fontWeight: "700", fontSize: 16 },
  pill: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12 },
  customerBox: {
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    marginTop: 12,
  },
  customerLine: { fontWeight: "700", fontSize: 15 },
  smallLine: { fontSize: 13, marginTop: 4, lineHeight: 19 },
  divider: { height: 1, marginVertical: 14 },
  productRow: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
    marginBottom: 12,
  },
  thumb: {
    width: 56,
    height: 56,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    borderWidth: 1,
  },
  prodTitle: { fontWeight: "700", fontSize: 15 },
  prodMrp: { fontSize: 13, marginTop: 2 },
  prodCalc: { fontSize: 14, marginTop: 2 },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  totalQty: { fontSize: 15, fontWeight: "600" },
  totalAmt: { fontWeight: "700", fontSize: 18 },
  confirmBtn: {
    marginTop: 12,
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
  modalConfirm: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 20,
    width: "100%",
  },
  modalConfirmText: { fontWeight: "700", fontSize: 16 },
  modalCancel: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
    width: "100%",
    borderWidth: 1.2,
  },
  modalCancelText: { fontWeight: "700", fontSize: 15 },
});