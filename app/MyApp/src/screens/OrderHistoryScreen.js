import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Platform,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { BACKEND_URL } from "../api/config";
import { useShop } from "../context/ShopContext";
import AppIcon from "../components/AppIcon";
import { useAppTheme } from "../context/ThemeContext";

const STEPS = [
  { key: "placed", label: "Order Placed" },
  { key: "delivered", label: "Delivered" },
];

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const pad = (n) => String(n).padStart(2, "0");

function getStatus(status) {
  if (status === "cancelled") return "cancelled";
  if (status === "delivered") return "delivered";
  return "placed";
}

function formatDateTime(value) {
  if (!value) return "—";

  const d = new Date(value);

  if (Number.isNaN(d.getTime())) return String(value);

  let h = d.getHours();
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;

  return `${pad(d.getDate())} ${MONTHS[d.getMonth()]} ${d.getFullYear()}, ${pad(h)}:${pad(d.getMinutes())} ${ampm}`;
}

function parseItemsJson(order) {
  if (!order.itemsJson) return null;

  try {
    const arr = JSON.parse(order.itemsJson);
    return Array.isArray(arr) ? arr : null;
  } catch (e) {
    return null;
  }
}

function confirmAction(title, message, onYes) {
  if (Platform.OS === "web") {
    if (window.confirm(`${title}\n\n${message}`)) onYes();
    return;
  }

  Alert.alert(title, message, [
    { text: "No", style: "cancel" },
    { text: "Yes", style: "destructive", onPress: onYes },
  ]);
}

function notify(title, message) {
  if (Platform.OS === "web") {
    window.alert(`${title}\n\n${message}`);
    return;
  }

  Alert.alert(title, message);
}

export default function OrderHistoryScreen({ navigation }) {
  const { colors, isDark } = useAppTheme();
  const cardBorder = isDark ? "#0284C7" : colors.border;
  const activeBtnText = isDark ? "#0B1120" : "#FFFFFF";

  const {
    customer,
    orders,
    reloadOrders,
    cancelOrder,
    addItemsToCart,
  } = useShop();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedId, setExpandedId] = useState(null);
  const [history, setHistory] = useState({});
  const [historyLoading, setHistoryLoading] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const STATUS_THEME = {
    placed: {
      label: "ORDER PLACED",
      color: colors.primary,
      bg: colors.primarySoft,
    },
    delivered: {
      label: "DELIVERED",
      color: colors.badgeText,
      bg: colors.badgeBg,
    },
    cancelled: {
      label: "CANCELLED",
      color: colors.danger,
      bg: colors.dangerSoft,
    },
  };

  const load = async () => {
    setLoading(true);
    setError("");

    try {
      await reloadOrders();
    } catch (e) {
      setError(e.message || "Please try again.");
    }

    setLoading(false);
  };

  useEffect(() => {
    load();

    const unsubscribe = navigation.addListener("focus", load);

    return unsubscribe;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigation]);

  const toggleTimeline = async (order) => {
    if (expandedId === order.id) {
      setExpandedId(null);
      return;
    }

    setExpandedId(order.id);
    setHistoryLoading(order.id);

    try {
      const res = await fetch(
        `${BACKEND_URL}/api/orders/${order.id}/history`
      );

      const data = res.ok ? await res.json() : [];

      const filteredHistory = Array.isArray(data)
        ? data.filter((entry) =>
            ["placed", "delivered", "cancelled"].includes(entry.status)
          )
        : [];

      setHistory((prev) => ({
        ...prev,
        [order.id]: filteredHistory,
      }));
    } catch (e) {
      setHistory((prev) => ({
        ...prev,
        [order.id]: [],
      }));
    }

    setHistoryLoading(null);
  };

  const onCancel = (order) => {
    confirmAction(
      "Cancel this order?",
      `Order ${order.orderCode} will be cancelled.`,
      async () => {
        setBusyId(order.id);

        try {
          await cancelOrder(order.id);

          setHistory((prev) => {
            const copy = { ...prev };
            delete copy[order.id];
            return copy;
          });

          await reloadOrders();
        } catch (e) {
          notify("Could not cancel", e.message);
        }

        setBusyId(null);
      }
    );
  };

  const onReorder = async (order) => {
    const items = parseItemsJson(order);

    if (!items || items.length === 0) {
      notify(
        "Cannot reorder",
        "This order has no saved item details."
      );
      return;
    }

    setBusyId(order.id);

    try {
      const result = await addItemsToCart(items);

      setBusyId(null);

      notify(
        "Added to cart",
        `${result.added} item(s) added at today's prices.` +
          (result.skipped
            ? ` ${result.skipped} item(s) skipped (out of stock or no longer sold).`
            : "")
      );

      navigation.navigate("Cart");
    } catch (e) {
      setBusyId(null);
      notify("Could not reorder", e.message);
    }
  };

  const renderOrder = ({ item: order }) => {
    const status = getStatus(order.status);
    const config = STATUS_THEME[status];

    const currentStep = STEPS.findIndex((step) => step.key === status);

    const itemLines = (order.items || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const busy = busyId === order.id;

    return (
      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.surface,
            borderColor: cardBorder,
          },
        ]}
      >
        <View style={styles.cardTop}>
          <View>
            <Text style={[styles.orderCode, { color: colors.text }]}>
              {order.orderCode}
            </Text>
            <Text style={[styles.ref, { color: colors.textMuted }]}>
              Ref #{order.id}
            </Text>
          </View>

          <View style={[styles.badge, { backgroundColor: config.bg }]}>
            <Text style={[styles.badgeText, { color: config.color }]}>
              {config.label}
            </Text>
          </View>
        </View>

        <Text style={[styles.meta, { color: colors.textSecondary }]}>
          Placed on {formatDateTime(order.placedAt || order.orderDate)}
        </Text>

        {status === "cancelled" ? (
          <Text style={[styles.cancelledText, { color: colors.danger }]}>
            This order was cancelled.
          </Text>
        ) : (
          <View style={styles.stepsRow}>
            {STEPS.map((step, index) => {
              const done = index <= currentStep;

              return (
                <View key={step.key} style={styles.step}>
                  <View
                    style={[
                      styles.stepDot,
                      {
                        backgroundColor: done
                          ? colors.primary
                          : colors.border,
                      },
                    ]}
                  />
                  <Text
                    style={[
                      styles.stepLabel,
                      {
                        color: done ? colors.primary : colors.textMuted,
                        fontWeight: done ? "700" : "500",
                      },
                    ]}
                  >
                    {step.label}
                  </Text>
                </View>
              );
            })}
          </View>
        )}

        <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
          Items
        </Text>

        {itemLines.map((line, index) => (
          <Text
            key={index}
            style={[styles.itemLine, { color: colors.text }]}
          >
            • {line}
          </Text>
        ))}

        <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
          Delivery Address
        </Text>
        <Text style={[styles.body, { color: colors.textSecondary }]}>
          {order.address || "—"}
        </Text>

        <View
          style={[styles.totalRow, { borderTopColor: colors.border }]}
        >
          <Text style={[styles.totalLabel, { color: colors.textSecondary }]}>
            Total
          </Text>
          <Text style={[styles.total, { color: colors.primary }]}>
            ₹{order.total}
          </Text>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity
            style={[
              styles.trackBtn,
              {
                backgroundColor: colors.surfaceAlt,
                borderColor: cardBorder,
              },
            ]}
            onPress={() => toggleTimeline(order)}
          >
            <Text style={[styles.trackText, { color: colors.primary }]}>
              {expandedId === order.id
                ? "Hide tracking ▲"
                : "View tracking ▼"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            style={[
              styles.reorderBtn,
              { backgroundColor: colors.primary },
              busy && styles.disabled,
            ]}
            disabled={busy}
            onPress={() => onReorder(order)}
          >
            <Text style={[styles.reorderText, { color: activeBtnText }]}>
              {busy ? "Please wait..." : "Reorder"}
            </Text>
          </TouchableOpacity>
        </View>

        {status === "placed" && (
          <TouchableOpacity
            activeOpacity={0.85}
            style={[
              styles.cancelBtn,
              {
                backgroundColor: colors.dangerSoft,
                borderColor: colors.danger,
              },
              busy && styles.disabled,
            ]}
            disabled={busy}
            onPress={() => onCancel(order)}
          >
            <Text style={[styles.cancelText, { color: colors.danger }]}>
              Cancel this order
            </Text>
          </TouchableOpacity>
        )}

        {status === "delivered" && (
          <TouchableOpacity
            activeOpacity={0.85}
            style={[
              styles.returnBtn,
              {
                backgroundColor: colors.surfaceAlt,
                borderColor: colors.primary,
              },
            ]}
            onPress={() =>
              navigation.navigate("Return", {
                orderId: order.id,
                orderCode: order.orderCode,
              })
            }
          >
            <Text style={[styles.returnText, { color: colors.primary }]}>
              Request return / exchange
            </Text>
          </TouchableOpacity>
        )}

        {expandedId === order.id && (
          <View
            style={[styles.timeline, { borderTopColor: colors.border }]}
          >
            <Text style={[styles.timelineTitle, { color: colors.text }]}>
              Tracking History
            </Text>

            {historyLoading === order.id ? (
              <ActivityIndicator color={colors.primary} />
            ) : (history[order.id] || []).length === 0 ? (
              <Text style={[styles.muted, { color: colors.textSecondary }]}>
                No tracking entries yet.
              </Text>
            ) : (
              history[order.id].map((h) => (
                <View key={String(h.id)} style={styles.timelineRow}>
                  <View
                    style={[
                      styles.timelineDot,
                      { backgroundColor: colors.primary },
                    ]}
                  />

                  <View style={{ flex: 1 }}>
                    <Text
                      style={[
                        styles.timelineStatus,
                        { color: colors.text },
                      ]}
                    >
                      {STATUS_THEME[h.status]?.label || h.status}
                    </Text>

                    {h.note ? (
                      <Text
                        style={[
                          styles.timelineNote,
                          { color: colors.textSecondary },
                        ]}
                      >
                        {h.note}
                      </Text>
                    ) : null}

                    <Text
                      style={[
                        styles.timelineMeta,
                        { color: colors.textMuted },
                      ]}
                    >
                      {formatDateTime(h.changedAt)} · by{" "}
                      {h.changedBy === "admin" ? "shop" : "you"}
                    </Text>
                  </View>
                </View>
              ))
            )}
          </View>
        )}
      </View>
    );
  };

  if (!customer) {
    return (
      <SafeAreaView
        style={[styles.center, { backgroundColor: colors.background }]}
      >
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.muted, { color: colors.textSecondary }]}>
          Preparing your account...
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <View style={styles.box}>
        <View style={styles.header}>
          <View>
            <Text style={[styles.title, { color: colors.text }]}>
              My Orders
            </Text>
            <Text
              style={[
                styles.mutedLeft,
                { color: colors.textSecondary },
              ]}
            >
              {orders.length} {orders.length === 1 ? "order" : "orders"}
            </Text>
          </View>

          <TouchableOpacity
            style={[
              styles.refreshBtn,
              {
                backgroundColor: colors.surface,
                borderColor: cardBorder,
              },
            ]}
            onPress={load}
          >
            <Text style={[styles.refresh, { color: colors.primary }]}>
              Refresh
            </Text>
          </TouchableOpacity>
        </View>

        {error ? (
          <View
            style={[
              styles.errorBox,
              {
                backgroundColor: colors.dangerSoft,
                borderColor: colors.danger,
              },
            ]}
          >
            <Text style={[styles.errorTitle, { color: colors.danger }]}>
              Could not load orders
            </Text>

            <Text
              style={[styles.errorText, { color: colors.textSecondary }]}
            >
              {error}
            </Text>

            <TouchableOpacity
              style={[styles.retry, { backgroundColor: colors.primary }]}
              onPress={load}
            >
              <Text style={[styles.retryText, { color: activeBtnText }]}>
                Retry
              </Text>
            </TouchableOpacity>
          </View>
        ) : loading && orders.length === 0 ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[styles.muted, { color: colors.textSecondary }]}>
              Loading your orders...
            </Text>
          </View>
        ) : orders.length === 0 ? (
          <View style={styles.center}>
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
                <AppIcon name="box" size={28} color={colors.primary} />
              </View>
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                No Orders Yet
              </Text>
              <Text style={[styles.muted, { color: colors.textSecondary }]}>
                Orders you place will appear here with live tracking.
              </Text>
            </View>
          </View>
        ) : (
          <FlatList
            data={orders}
            keyExtractor={(order) => String(order.id)}
            renderItem={renderOrder}
            contentContainerStyle={{ paddingBottom: 24 }}
            refreshControl={
              <RefreshControl
                refreshing={loading}
                onRefresh={load}
                tintColor={colors.primary}
              />
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  box: {
    flex: 1,
    padding: 16,
    maxWidth: 680,
    width: "100%",
    alignSelf: "center",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  title: {
    fontSize: 23,
    fontWeight: "700",
  },
  mutedLeft: {
    marginTop: 4,
    fontSize: 14,
  },
  muted: {
    marginTop: 8,
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
  refreshBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1.2,
  },
  refresh: {
    fontWeight: "700",
    fontSize: 14,
  },
  errorBox: {
    borderRadius: 14,
    padding: 16,
    borderWidth: 1.5,
  },
  errorTitle: {
    fontSize: 17,
    fontWeight: "700",
  },
  errorText: {
    marginTop: 6,
    fontSize: 14,
  },
  retry: {
    marginTop: 12,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  retryText: {
    fontWeight: "700",
    fontSize: 15,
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
  emptyTitle: {
    marginTop: 14,
    fontSize: 20,
    fontWeight: "700",
  },
  card: {
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 18,
    marginBottom: 14,
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  orderCode: {
    fontSize: 18,
    fontWeight: "700",
  },
  ref: {
    fontSize: 12,
    marginTop: 2,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "700",
  },
  meta: {
    marginTop: 8,
    fontSize: 14,
  },
  cancelledText: {
    marginTop: 10,
    fontSize: 14,
    fontWeight: "700",
  },
  stepsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 14,
  },
  step: {
    flex: 1,
    alignItems: "center",
  },
  stepDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  stepLabel: {
    marginTop: 5,
    fontSize: 12,
    textAlign: "center",
  },
  sectionLabel: {
    marginTop: 14,
    marginBottom: 4,
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  itemLine: {
    fontSize: 15,
    lineHeight: 22,
  },
  body: {
    fontSize: 14,
    lineHeight: 21,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: "700",
  },
  total: {
    fontSize: 20,
    fontWeight: "700",
  },
  actions: {
    flexDirection: "row",
    marginTop: 14,
    gap: 10,
  },
  trackBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 10,
    borderWidth: 1.2,
    alignItems: "center",
  },
  trackText: {
    fontWeight: "700",
    fontSize: 14,
  },
  reorderBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: "center",
  },
  reorderText: {
    fontWeight: "700",
    fontSize: 14,
  },
  disabled: {
    opacity: 0.5,
  },
  cancelBtn: {
    marginTop: 10,
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: "center",
    borderWidth: 1.2,
  },
  cancelText: {
    fontWeight: "700",
    fontSize: 14,
  },
  returnBtn: {
    marginTop: 10,
    paddingVertical: 13,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: "center",
  },
  returnText: {
    fontWeight: "700",
    fontSize: 14,
  },
  timeline: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  timelineTitle: {
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 10,
  },
  timelineRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 5,
    marginRight: 10,
  },
  timelineStatus: {
    fontSize: 14,
    fontWeight: "700",
  },
  timelineNote: {
    fontSize: 13,
    marginTop: 2,
  },
  timelineMeta: {
    fontSize: 12,
    marginTop: 2,
  },
});