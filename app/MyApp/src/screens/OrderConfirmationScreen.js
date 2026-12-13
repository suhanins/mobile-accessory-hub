import React from "react";
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useAppTheme } from "../context/ThemeContext";

export default function OrderConfirmationScreen({ route, navigation }) {
  const { colors, isDark } = useAppTheme();
  const cardBorder = isDark ? "#0284C7" : colors.border;
  const activeBtnText = isDark ? "#0B1120" : "#FFFFFF";

  const orderId = route.params?.orderId || "Not available";
  const total = route.params?.total ?? 0;

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.inner}>
          <View
            style={[
              styles.circle,
              {
                backgroundColor: colors.badgeBg,
                borderColor: colors.primary,
              },
            ]}
          >
            <Text style={[styles.tick, { color: colors.primary }]}>✓</Text>
          </View>

          <Text style={[styles.heading, { color: colors.text }]}>
            Order Placed Successfully
          </Text>

          <Text style={[styles.subheading, { color: colors.textSecondary }]}>
            Thank you for shopping with us. Your order has been placed and sent
            to the shop owner.
          </Text>

          <View
            style={[
              styles.box,
              {
                backgroundColor: colors.surface,
                borderColor: cardBorder,
              },
            ]}
          >
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              Order ID
            </Text>
            <Text style={[styles.value, { color: colors.text }]}>
              {orderId}
            </Text>

            <View
              style={[styles.divider, { backgroundColor: colors.border }]}
            />

            <Text style={[styles.label, { color: colors.textSecondary }]}>
              Total Amount
            </Text>
            <Text style={[styles.amount, { color: colors.primary }]}>
              ₹{total}
            </Text>

            <View
              style={[styles.divider, { backgroundColor: colors.border }]}
            />

            <Text style={[styles.label, { color: colors.textSecondary }]}>
              Order Status
            </Text>
            <View
              style={[
                styles.statusBox,
                { backgroundColor: colors.badgeBg },
              ]}
            >
              <Text style={[styles.status, { color: colors.badgeText }]}>
                Order Placed
              </Text>
            </View>
          </View>

          <Text style={[styles.note, { color: colors.textSecondary }]}>
            Your order is now with the shop owner. You can check its status
            anytime in My Orders.
          </Text>

          <TouchableOpacity
            activeOpacity={0.85}
            style={[
              styles.primaryButton,
              { backgroundColor: colors.primary },
            ]}
            onPress={() => navigation.navigate("Orders")}
          >
            <Text
              style={[styles.primaryButtonText, { color: activeBtnText }]}
            >
              View My Orders
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            style={[
              styles.secondaryButton,
              {
                backgroundColor: colors.surface,
                borderColor: cardBorder,
              },
            ]}
            onPress={() => navigation.navigate("Home")}
          >
            <Text
              style={[styles.secondaryButtonText, { color: colors.primary }]}
            >
              Continue Shopping
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flexGrow: 1,
    padding: 22,
    justifyContent: "center",
  },
  inner: {
    width: "100%",
    maxWidth: 460,
    alignSelf: "center",
  },
  circle: {
    alignSelf: "center",
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3.5,
    alignItems: "center",
    justifyContent: "center",
  },
  tick: {
    fontSize: 56,
    fontWeight: "700",
    lineHeight: 64,
  },
  heading: {
    marginTop: 22,
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
  },
  subheading: {
    marginTop: 10,
    fontSize: 15,
    textAlign: "center",
    lineHeight: 22,
  },
  box: {
    marginTop: 24,
    padding: 20,
    borderRadius: 16,
    borderWidth: 1.5,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 4,
  },
  value: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 8,
  },
  amount: {
    fontSize: 26,
    fontWeight: "700",
    marginBottom: 8,
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  statusBox: {
    alignSelf: "flex-start",
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    marginTop: 4,
  },
  status: {
    fontWeight: "700",
    fontSize: 14,
  },
  note: {
    marginTop: 18,
    fontSize: 14,
    textAlign: "center",
    lineHeight: 22,
  },
  primaryButton: {
    marginTop: 24,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: "700",
  },
  secondaryButton: {
    marginTop: 12,
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1.5,
  },
  secondaryButtonText: {
    fontSize: 15,
    fontWeight: "700",
  },
});