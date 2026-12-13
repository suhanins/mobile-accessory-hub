import React from "react";
import {
  Alert,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useShop } from "../context/ShopContext";
import { useAppTheme } from "../context/ThemeContext";

const steps = [
  { key: "placed", label: "Order Placed" },
  { key: "packed", label: "Packed" },
  { key: "delivered", label: "Delivered" },
];

export default function OrderDetailScreen({ route, navigation }) {
  const { colors, isDark } = useAppTheme();
  const cardBorder = isDark ? "#0284C7" : colors.border;
  const activeBtnText = isDark ? "#0B1120" : "#FFFFFF";

  const { orderId } = route.params;
  const { orders, cancelOrder } = useShop();

  const order = orders.find((item) => item.id === orderId);

  if (!order) {
    return (
      <SafeAreaView
        style={[styles.safeArea, { backgroundColor: colors.background }]}
      >
        <View style={styles.container}>
          <Text style={[styles.heading, { color: colors.text }]}>
            Order not found
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const isCancelled = order.status === "cancelled";
  const currentStep = isCancelled
    ? -1
    : steps.findIndex((step) => step.key === order.status);

  const handleCancel = () => {
    if (Platform.OS === "web") {
      if (window.confirm(`Cancel this order? Order ${order.id} will be cancelled.`)) {
        cancelOrder(order.id);
      }
      return;
    }
    Alert.alert("Cancel this order?", `Order ${order.id} will be cancelled.`, [
      { text: "Keep Order", style: "cancel" },
      {
        text: "Yes, Cancel",
        style: "destructive",
        onPress: () => cancelOrder(order.id),
      },
    ]);
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: cardBorder,
            },
          ]}
        >
          <Text style={[styles.heading, { color: colors.text }]}>
            {order.id}
          </Text>
          <Text style={[styles.subText, { color: colors.textSecondary }]}>
            Date: {order.date}
          </Text>
          <Text style={[styles.subText, { color: colors.textSecondary }]}>
            Payment: {order.paymentMethod}
          </Text>
          <Text style={[styles.subText, { color: colors.textSecondary }]}>
            Address: {order.address}
          </Text>
          {isCancelled && (
            <View
              style={[
                styles.cancelledBadge,
                {
                  backgroundColor: colors.dangerSoft,
                  borderColor: colors.danger,
                },
              ]}
            >
              <Text style={[styles.cancelledText, { color: colors.danger }]}>
                This order was cancelled
              </Text>
            </View>
          )}
        </View>

        {!isCancelled && (
          <View
            style={[
              styles.card,
              {
                backgroundColor: colors.surface,
                borderColor: cardBorder,
              },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Tracking
            </Text>
            {steps.map((step, index) => {
              const done = index <= currentStep;
              return (
                <View key={step.key} style={styles.stepRow}>
                  <View
                    style={[
                      styles.dot,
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

        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: cardBorder,
            },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Items
          </Text>
          {order.items.map((item, idx) => (
            <Text
              key={`${item}-${idx}`}
              style={[styles.itemText, { color: colors.text }]}
            >
              • {item}
            </Text>
          ))}
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <Text style={[styles.total, { color: colors.primary }]}>
            Total: ₹{order.total}
          </Text>
        </View>

        {order.status === "placed" && (
          <TouchableOpacity
            activeOpacity={0.85}
            style={[
              styles.cancelButton,
              {
                backgroundColor: colors.dangerSoft,
                borderColor: colors.danger,
              },
            ]}
            onPress={handleCancel}
          >
            <Text style={[styles.cancelButtonText, { color: colors.danger }]}>
              Cancel Order
            </Text>
          </TouchableOpacity>
        )}

        {order.status === "delivered" && (
          <TouchableOpacity
            activeOpacity={0.85}
            style={[
              styles.returnButton,
              { backgroundColor: colors.primary },
            ]}
            onPress={() =>
              navigation.navigate("Return", { orderId: order.id })
            }
          >
            <Text
              style={[styles.returnButtonText, { color: activeBtnText }]}
            >
              Request Return / Exchange
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: {
    padding: 16,
    paddingBottom: 32,
    maxWidth: 680,
    width: "100%",
    alignSelf: "center",
  },
  card: {
    marginBottom: 14,
    padding: 18,
    borderRadius: 16,
    borderWidth: 1.5,
  },
  heading: { fontSize: 22, fontWeight: "700" },
  subText: { marginTop: 8, fontSize: 15, lineHeight: 22 },
  cancelledBadge: {
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    alignSelf: "flex-start",
  },
  cancelledText: { fontSize: 14, fontWeight: "700" },
  sectionTitle: { fontSize: 17, fontWeight: "700", marginBottom: 12 },
  stepRow: { flexDirection: "row", alignItems: "center", marginVertical: 8 },
  dot: { width: 14, height: 14, borderRadius: 7, marginRight: 12 },
  stepLabel: { fontSize: 15 },
  itemText: { fontSize: 15, marginBottom: 8, lineHeight: 21 },
  divider: { height: 1, marginVertical: 10 },
  total: { fontSize: 18, fontWeight: "700" },
  cancelButton: {
    marginTop: 4,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1.5,
  },
  cancelButtonText: { fontSize: 16, fontWeight: "700" },
  returnButton: {
    marginTop: 4,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  returnButtonText: { fontSize: 16, fontWeight: "700" },
});