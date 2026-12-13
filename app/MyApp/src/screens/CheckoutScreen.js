import React, { useState } from "react";
import {
  Alert,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { useShop } from "../context/ShopContext";
import { BACKEND_URL } from "../api/config";
import AppIcon from "../components/AppIcon";
import { useAppTheme } from "../context/ThemeContext";

const CHARS =
  "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789@#$%&*";

const makeCaptcha = () =>
  Array.from(
    { length: 7 },
    () => CHARS[Math.floor(Math.random() * CHARS.length)]
  ).join("");

function notify(title, message) {
  if (Platform.OS === "web") {
    window.alert(`${title}\n\n${message}`);
  } else {
    Alert.alert(title, message);
  }
}

export default function CheckoutScreen({ navigation, route }) {
  const { colors, isDark } = useAppTheme();
  const cardBorder = isDark ? "#0284C7" : colors.border;
  const activeBtnText = isDark ? "#0B1120" : "#FFFFFF";

  const { customer, cart, placeOrder } = useShop();

  const buyNowId = route.params?.buyNowId || null;

  const items = buyNowId ? cart.filter((i) => i.id === buyNowId) : cart;

  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const [captcha, setCaptcha] = useState(makeCaptcha);
  const [typed, setTyped] = useState("");
  const [wrong, setWrong] = useState(false);
  const [verified, setVerified] = useState(false);
  const [sending, setSending] = useState(false);

  const hasAddress = !!customer?.addressSavedByAdmin;

  const addressText = hasAddress
    ? `${customer.addressLine}, ${customer.city}${
        customer.state ? ", " + customer.state : ""
      } - ${customer.pincode}`
    : "";

  const newCaptcha = () => {
    setCaptcha(makeCaptcha());
    setTyped("");
    setWrong(false);
  };

  // Step 1: Verify the CAPTCHA
  const verifyCaptcha = () => {
    if (typed.trim() !== captcha) {
      setCaptcha(makeCaptcha());
      setTyped("");
      setWrong(true);
      return;
    }

    setWrong(false);
    setVerified(true);
  };

  // Step 2: Place the order after verification
  const placeFinalOrder = async () => {
    if (sending) return;

    if (items.length === 0) {
      notify("Empty cart", "There are no items to order.");
      return;
    }

    if (!customer?.token) {
      notify("Login required", "Please log in again.");
      return;
    }

    if (!hasAddress) {
      notify(
        "Address missing",
        "Please contact the shop to save your delivery address."
      );
      return;
    }

    if (!verified) {
      notify("Verification required", "Please verify the CAPTCHA first.");
      return;
    }

    const payload = {
      items: items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
      })),
    };

    setSending(true);

    try {
      const response = await fetch(`${BACKEND_URL}/api/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Customer-Token": customer.token,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorMessage = await response.text();
        throw new Error(
          errorMessage || `Server replied with status ${response.status}`
        );
      }

      const saved = await response.json();

      await placeOrder({ onlyItemId: buyNowId });

      navigation.replace("OrderConfirmation", {
        orderId: saved.orderCode,
        total: saved.total,
      });
    } catch (error) {
      notify("Order not saved", error.message);
    } finally {
      setSending(false);
    }
  };

  if (!customer) {
    return (
      <SafeAreaView
        style={[styles.safe, { backgroundColor: colors.background }]}
      >
        <View style={styles.center}>
          <Text style={[styles.title, { color: colors.text }]}>
            Preparing your account...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!hasAddress) {
    return (
      <SafeAreaView
        style={[styles.safe, { backgroundColor: colors.background }]}
      >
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
                styles.iconBadge,
                {
                  backgroundColor: colors.surfaceAlt,
                  borderColor: cardBorder,
                },
              ]}
            >
              <AppIcon name="user" size={28} color={colors.primary} />
            </View>
            <Text style={[styles.title, { color: colors.text }]}>
              Delivery address not saved
            </Text>
            <Text style={[styles.muted, { color: colors.textSecondary }]}>
              Please contact the shop owner to save your delivery address.
            </Text>
            {customer.customerCode ? (
              <Text style={[styles.code, { color: colors.primary }]}>
                {customer.customerCode}
              </Text>
            ) : null}

            <TouchableOpacity
              activeOpacity={0.85}
              style={[styles.button, { backgroundColor: colors.primary }]}
              onPress={() => navigation.navigate("ProfileScreen")}
            >
              <Text style={[styles.buttonText, { color: activeBtnText }]}>
                Open My Profile
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  if (items.length === 0) {
    return (
      <SafeAreaView
        style={[styles.safe, { backgroundColor: colors.background }]}
      >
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
                styles.iconBadge,
                {
                  backgroundColor: colors.surfaceAlt,
                  borderColor: cardBorder,
                },
              ]}
            >
              <AppIcon name="cart" size={28} color={colors.primary} />
            </View>
            <Text style={[styles.title, { color: colors.text }]}>
              Nothing to checkout
            </Text>

            <TouchableOpacity
              activeOpacity={0.85}
              style={[styles.button, { backgroundColor: colors.primary }]}
              onPress={() => navigation.navigate("Home")}
            >
              <Text style={[styles.buttonText, { color: activeBtnText }]}>
                Go to Home
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // GREEN TICK SCREEN AFTER CAPTCHA VERIFICATION
  if (verified) {
    return (
      <SafeAreaView
        style={[styles.safe, { backgroundColor: colors.background }]}
      >
        <View style={styles.successContainer}>
          <View style={styles.successInner}>
            <View
              style={[
                styles.tickCircle,
                {
                  backgroundColor: colors.badgeBg,
                  borderColor: colors.primary,
                },
              ]}
            >
              <Text style={[styles.tick, { color: colors.primary }]}>✓</Text>
            </View>

            <Text style={[styles.successTitle, { color: colors.primary }]}>
              Verification Successful
            </Text>

            <Text
              style={[styles.successMessage, { color: colors.textSecondary }]}
            >
              Your security check is complete. You can now proceed with your
              order.
            </Text>

            <View
              style={[
                styles.verifiedCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: cardBorder,
                },
              ]}
            >
              <Text
                style={[styles.verifiedLabel, { color: colors.textSecondary }]}
              >
                Order Total
              </Text>
              <Text style={[styles.verifiedAmount, { color: colors.text }]}>
                ₹{total}
              </Text>
              <Text
                style={[styles.verifiedStatus, { color: colors.badgeText }]}
              >
                CAPTCHA Verified
              </Text>
            </View>

            <TouchableOpacity
              activeOpacity={0.85}
              style={[
                styles.button,
                styles.finalButton,
                {
                  backgroundColor: sending
                    ? colors.surfaceAlt
                    : colors.primary,
                },
              ]}
              onPress={placeFinalOrder}
              disabled={sending}
            >
              <Text
                style={[
                  styles.buttonText,
                  { color: sending ? colors.textMuted : activeBtnText },
                ]}
              >
                {sending
                  ? "Placing Your Order..."
                  : `Yes, Place My Order · ₹${total}`}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                setVerified(false);
                newCaptcha();
              }}
              disabled={sending}
            >
              <Text style={[styles.back, { color: colors.primary }]}>
                ← Back to checkout
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={[styles.heading, { color: colors.text }]}>
          Confirm Your Order
        </Text>

        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: cardBorder,
            },
          ]}
        >
          <Text style={[styles.cardTitle, { color: colors.text }]}>
            Delivery Address
          </Text>

          <Text style={[styles.name, { color: colors.text }]}>
            {customer.name || "Customer"}
          </Text>

          {customer.phone ? (
            <Text style={[styles.muted, { color: colors.textSecondary }]}>
              {customer.phone}
            </Text>
          ) : null}

          <Text style={[styles.address, { color: colors.textSecondary }]}>
            {addressText}
          </Text>

          <Text style={[styles.note, { color: colors.badgeText }]}>
            Address saved by the shop
          </Text>
        </View>

        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: cardBorder,
            },
          ]}
        >
          <Text style={[styles.cardTitle, { color: colors.text }]}>
            Order Summary ({items.length} products)
          </Text>

          {items.map((item) => (
            <View key={item.id} style={styles.itemRow}>
              <Text style={[styles.itemName, { color: colors.text }]}>
                {item.name} × {item.quantity}
              </Text>

              <Text style={[styles.price, { color: colors.text }]}>
                ₹{item.price * item.quantity}
              </Text>
            </View>
          ))}

          <View
            style={[styles.totalRow, { borderTopColor: colors.border }]}
          >
            <Text style={[styles.totalLabel, { color: colors.text }]}>
              Total Amount
            </Text>
            <Text style={[styles.total, { color: colors.primary }]}>
              ₹{total}
            </Text>
          </View>
        </View>

        {/* MIXED CAPTCHA SECTION */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: cardBorder,
            },
          ]}
        >
          <Text style={[styles.cardTitle, { color: colors.text }]}>
            Security Verification
          </Text>

          <Text style={[styles.muted, { color: colors.textSecondary }]}>
            Enter the mixed characters shown below to verify your checkout.
          </Text>

          <View
            style={[
              styles.captchaBox,
              {
                backgroundColor: colors.surfaceAlt,
                borderColor: cardBorder,
              },
            ]}
          >
            <Text style={[styles.captcha, { color: colors.primary }]}>
              {captcha}
            </Text>
          </View>

          <TouchableOpacity onPress={newCaptcha}>
            <Text style={[styles.refresh, { color: colors.primary }]}>
              Generate a new CAPTCHA
            </Text>
          </TouchableOpacity>

          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.inputBg,
                borderColor: wrong ? colors.danger : cardBorder,
                color: colors.text,
              },
            ]}
            value={typed}
            onChangeText={(value) => {
              setTyped(value);
              setWrong(false);
            }}
            autoCapitalize="none"
            autoCorrect={false}
            maxLength={7}
            placeholder="Enter all 7 characters"
            placeholderTextColor={colors.textMuted}
          />

          {wrong && (
            <Text style={[styles.error, { color: colors.danger }]}>
              Incorrect CAPTCHA. A new code has been generated. Please try
              again.
            </Text>
          )}

          <TouchableOpacity
            activeOpacity={0.85}
            style={[styles.button, { backgroundColor: colors.primary }]}
            onPress={verifyCaptcha}
          >
            <Text style={[styles.buttonText, { color: activeBtnText }]}>
              Verify CAPTCHA
            </Text>
          </TouchableOpacity>

          <Text style={[styles.note, { color: colors.textSecondary }]}>
            Your order will be placed only after successful verification and
            your final confirmation.
          </Text>
        </View>

        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={[styles.back, { color: colors.primary }]}>← Back</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  container: {
    padding: 16,
    paddingBottom: 34,
    maxWidth: 680,
    width: "100%",
    alignSelf: "center",
  },
  heading: {
    fontSize: 23,
    fontWeight: "700",
    marginBottom: 16,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 18,
    marginBottom: 14,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
  },
  name: {
    fontSize: 16,
    fontWeight: "700",
  },
  address: {
    marginTop: 6,
    fontSize: 15,
    lineHeight: 22,
  },
  muted: {
    fontSize: 14,
    marginTop: 5,
    lineHeight: 21,
  },
  note: {
    fontSize: 13,
    marginTop: 12,
    textAlign: "center",
    lineHeight: 19,
    fontWeight: "600",
  },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 7,
    gap: 12,
  },
  itemName: {
    flex: 1,
    fontSize: 15,
  },
  price: {
    fontWeight: "700",
    fontSize: 15,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    marginTop: 12,
    paddingTop: 12,
  },
  totalLabel: {
    fontSize: 17,
    fontWeight: "700",
  },
  total: {
    fontSize: 20,
    fontWeight: "700",
  },
  captchaBox: {
    borderWidth: 1.5,
    borderRadius: 12,
    paddingVertical: 18,
    paddingHorizontal: 8,
    marginTop: 16,
    marginBottom: 10,
    alignItems: "center",
  },
  captcha: {
    fontSize: 28,
    fontWeight: "700",
    letterSpacing: 5,
    fontStyle: "italic",
  },
  refresh: {
    textAlign: "center",
    fontWeight: "700",
    fontSize: 14,
    marginVertical: 12,
  },
  input: {
    borderWidth: 1.5,
    borderRadius: 10,
    padding: 13,
    fontSize: 18,
    textAlign: "center",
    outlineStyle: "none",
  },
  error: {
    textAlign: "center",
    marginTop: 10,
    fontSize: 14,
    fontWeight: "600",
  },
  button: {
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 16,
  },
  buttonText: {
    fontWeight: "700",
    fontSize: 16,
    textAlign: "center",
  },
  back: {
    textAlign: "center",
    fontWeight: "700",
    fontSize: 15,
    padding: 14,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  emptyCard: {
    width: "100%",
    maxWidth: 400,
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 28,
    alignItems: "center",
  },
  iconBadge: {
    width: 60,
    height: 60,
    borderRadius: 16,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    textAlign: "center",
    marginTop: 14,
  },
  code: {
    fontSize: 18,
    fontWeight: "700",
    marginTop: 12,
  },

  // GREEN TICK SCREEN
  successContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  successInner: {
    width: "100%",
    maxWidth: 420,
    alignItems: "center",
  },
  tickCircle: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 4,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 22,
  },
  tick: {
    fontSize: 64,
    fontWeight: "700",
    lineHeight: 74,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
  },
  successMessage: {
    fontSize: 15,
    textAlign: "center",
    lineHeight: 22,
    marginTop: 10,
    marginBottom: 22,
  },
  verifiedCard: {
    width: "100%",
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 20,
    alignItems: "center",
  },
  verifiedLabel: {
    fontSize: 14,
  },
  verifiedAmount: {
    fontSize: 30,
    fontWeight: "700",
    marginVertical: 8,
  },
  verifiedStatus: {
    fontWeight: "700",
    fontSize: 14,
    marginTop: 4,
  },
  finalButton: {
    width: "100%",
    paddingVertical: 16,
  },
});