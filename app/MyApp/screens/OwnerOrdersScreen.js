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
import { getHubTokens, HUB_THEME } from "../theme/hubTheme";

export default function OwnerOrdersScreen({ navigation }) {
  const { colors, isDark } = useAppTheme();
  const hub = getHubTokens(colors, isDark);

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
            backgroundColor: hub.cardBg,
            borderColor: hub.borderColor,
            borderLeftColor: hub.accent,
          },
        ]}
      >
        <View style={styles.cardHeader}>
          <Text style={[styles.orderId, { color: hub.textPrimary }]}>
            ORD{o.id}
          </Text>
          <View
            style={[
              styles.pill,
              {
                backgroundColor: isDelivered ? hub.accentSoft : hub.surfaceTint,
                borderColor: isDelivered ? hub.borderColor : hub.borderColor,
              },
            ]}
          >
            <Text
              style={{
                fontSize: 12,
                fontWeight: "700",
                color: isDelivered ? hub.accentText : hub.textSecondary,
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
              backgroundColor: hub.surfaceTint,
              borderColor: hub.borderColor,
            },
          ]}
        >
          <Text style={[styles.customerLine, { color: hub.textPrimary }]}>
            {o.customerName || "Customer"} · {o.shopName || "Shop Not Saved"}
          </Text>
          <Text style={[styles.smallLine, { color: hub.textSecondary }]}>
            Phone: {o.phone || "-"}
          </Text>
          <Text style={[styles.smallLine, { color: hub.textSecondary }]}>
            Address: {o.address || "-"}
          </Text>
          <Text style={[styles.smallLine, { color: hub.textSecondary }]}>
            Placed: {fmt(o.placedAt || o.createdAt)} ·{" "}
            {isDelivered
              ? `Delivered: ${fmt(o.deliveryDate)}`
              : `Expected: ${fmt(o.deliveryDate)}`}
          </Text>
        </View>

        <View style={[styles.divider, { backgroundColor: hub.borderColor }]} />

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
                    backgroundColor: hub.surfaceTint,
                    borderColor: hub.borderColor,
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
                    color={hub.textSecondary}
                  />
                )}
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  numberOfLines={2}
                  style={[styles.prodTitle, { color: hub.textPrimary }]}
                >
                  {i.name}
                </Text>
                <Text style={[styles.prodMrp, { color: hub.textSecondary }]}>
                  MRP ₹{i.price}
                </Text>
                <Text style={[styles.prodCalc, { color: hub.textPrimary }]}>
                  Qty: {i.quantity} × ₹{i.price} ={" "}
                  <Text style={{ fontWeight: "700", color: hub.accentText }}>
                    ₹{i.quantity * i.price}
                  </Text>
                </Text>
              </View>
            </View>
          );
        })}

        <View style={[styles.totalRow, { borderTopColor: hub.borderColor }]}>
          <Text style={[styles.totalQty, { color: hub.textSecondary }]}>
            Total Qty: {o.totalQuantity}
          </Text>
          <Text style={[styles.totalAmt, { color: hub.textPrimary }]}>
            ₹{o.total || o.totalAmount}
          </Text>
        </View>

        {!isDelivered && (
          <TouchableOpacity
            activeOpacity={0.85}
            style={[styles.confirmBtn, { backgroundColor: hub.ctaBg }]}
            onPress={() => setConfirmOrder(o)}
          >
            <Text style={[styles.confirmBtnText, { color: hub.ctaText }]}>
              Confirm Delivery
            </Text>
          </TouchableOpacity>
        )}
      </View>
    );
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
          <Text style={[styles.backText, { color: hub.textPrimary }]}>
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
              <AppIcon name="shopping-bag" size={30} color={hub.accentText} />
            </View>
            <Text style={[styles.emptyTitle, { color: hub.textPrimary }]}>
              No Orders Yet
            </Text>
            <Text style={[styles.emptySub, { color: hub.textSecondary }]}>
              All customers' orders will appear here
            </Text>
          </View>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.titleRow}>
            <View style={[styles.roseBar, { backgroundColor: hub.accent }]} />
            <Text style={[styles.kicker, { color: hub.accentText }]}>
              OWNER CONSOLE
            </Text>
          </View>
          <Text style={[styles.pageTitle, { color: hub.textPrimary }]}>
            Order Management
          </Text>

          {/* SUMMARY CARDS */}
          <View style={styles.summaryRow}>
            <View
              style={[
                styles.summaryCard,
                {
                  backgroundColor: hub.cardBg,
                  borderColor: hub.borderColor,
                },
              ]}
            >
              <Text style={[styles.summaryNum, { color: hub.textPrimary }]}>
                {orders.length}
              </Text>
              <Text
                style={[styles.summaryLabel, { color: hub.textSecondary }]}
              >
                Total Orders
              </Text>
            </View>

            <View
              style={[
                styles.summaryCard,
                {
                  backgroundColor: hub.cardBg,
                  borderColor: hub.borderColor,
                },
              ]}
            >
              <Text style={[styles.summaryNum, { color: hub.accentText }]}>
                ₹{totalRevenue}
              </Text>
              <Text
                style={[styles.summaryLabel, { color: hub.textSecondary }]}
              >
                Revenue
              </Text>
            </View>

            <View
              style={[
                styles.summaryCard,
                {
                  backgroundColor: hub.cardBg,
                  borderColor: hub.borderColor,
                },
              ]}
            >
              <Text style={[styles.summaryNum, { color: hub.textPrimary }]}>
                {current.length}
              </Text>
              <Text
                style={[styles.summaryLabel, { color: hub.textSecondary }]}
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
                backgroundColor: hub.inputBg,
                borderColor: hub.borderColor,
              },
            ]}
          >
            <AppIcon
              name="search"
              size={16}
              color={hub.accentText}
              style={{ marginRight: 8 }}
            />
            <TextInput
              style={[styles.searchInput, { color: hub.textPrimary }]}
              placeholder="Search customer, shop or product..."
              placeholderTextColor={hub.textSecondary}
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
                      backgroundColor: active ? hub.ctaBg : hub.cardBg,
                      borderColor: active ? hub.ctaBg : hub.borderColor,
                    },
                  ]}
                  onPress={() => setFilter(t.key)}
                >
                  <Text
                    style={[
                      styles.tabText,
                      { color: active ? hub.ctaText : hub.textPrimary },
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
                color: hub.textSecondary,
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
              Has order ORD{confirmOrder.id} reached{" "}
              {confirmOrder.customerName || "customer"}?
            </Text>
            <TouchableOpacity
              activeOpacity={0.85}
              style={[styles.modalConfirm, { backgroundColor: hub.ctaBg }]}
              onPress={confirmDelivery}
            >
              <Text style={[styles.modalConfirmText, { color: hub.ctaText }]}>
                Yes, Delivered
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.85}
              style={[
                styles.modalCancel,
                {
                  backgroundColor: hub.surfaceTint,
                  borderColor: hub.borderColor,
                },
              ]}
              onPress={() => setConfirmOrder(null)}
            >
              <Text style={[styles.modalCancelText, { color: hub.textPrimary }]}>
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
    borderRadius: HUB_THEME.radii.pill,
    borderWidth: 1,
  },
  backText: { fontSize: 14, fontWeight: "600" },
  scrollContent: {
    maxWidth: 680,
    width: "100%",
    alignSelf: "center",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  roseBar: {
    width: 4,
    height: 14,
    borderRadius: 2,
  },
  kicker: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
  },
  pageTitle: {
    fontSize: 22,
    fontWeight: "800",
    paddingHorizontal: 16,
    paddingTop: 4,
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
  emptySub: { fontSize: 15, marginTop: 6, textAlign: "center" },
  summaryRow: { flexDirection: "row", gap: 10, padding: 14 },
  summaryCard: {
    flex: 1,
    borderRadius: HUB_THEME.radii.card,
    borderWidth: 1,
    padding: 14,
    alignItems: "center",
  },
  summaryNum: { fontWeight: "800", fontSize: 19 },
  summaryLabel: { fontSize: 13, fontWeight: "600", marginTop: 4 },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 14,
    marginBottom: 12,
    paddingHorizontal: 14,
    borderRadius: HUB_THEME.radii.input,
    borderWidth: 1,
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
    borderRadius: HUB_THEME.radii.input,
    borderWidth: 1,
    alignItems: "center",
  },
  tabText: { fontWeight: "700", fontSize: 13 },
  card: {
    marginHorizontal: 14,
    marginBottom: 14,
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
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: HUB_THEME.radii.pill,
    borderWidth: 1,
  },
  customerBox: {
    padding: 12,
    borderRadius: HUB_THEME.radii.input,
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
    borderRadius: HUB_THEME.radii.input,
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
  totalAmt: { fontWeight: "800", fontSize: 18 },
  confirmBtn: {
    marginTop: 12,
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
  modalConfirm: {
    paddingVertical: 14,
    borderRadius: HUB_THEME.radii.input,
    alignItems: "center",
    marginTop: 20,
    width: "100%",
  },
  modalConfirmText: { fontWeight: "700", fontSize: 16 },
  modalCancel: {
    paddingVertical: 14,
    borderRadius: HUB_THEME.radii.input,
    alignItems: "center",
    marginTop: 10,
    width: "100%",
    borderWidth: 1,
  },
  modalCancelText: { fontWeight: "700", fontSize: 15 },
});