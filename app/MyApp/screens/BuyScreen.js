import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { getImageUrl } from "../constants/api";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createOrder } from "../src/api/ordersApi";
import { useShop } from "../src/context/ShopContext";
import AppIcon from "../src/components/AppIcon";
import { useAppTheme } from "../src/context/ThemeContext";

export default function BuyScreen({ route, navigation }) {
  const { colors, isDark } = useAppTheme();
  const cardBorder = isDark ? "#0284C7" : colors.border;
  const activeBtnText = isDark ? "#0B1120" : "#FFFFFF";

  const raw =
    route.params?.items ||
    route.params?.cartItems ||
    (route.params?.product
      ? [{ ...route.params.product, quantity: route.params.quantity || 10 }]
      : []);
  const normalized = raw.map((i) => ({
    id: i.productId || i.id,
    name: i.name,
    price: i.price || 0,
    mrp: i.mrp || i.price || 0,
    image1: i.image1 || i.image || i.imageUrl || null,
    brand: i.brand,
    category: i.category,
    stockQty: i.stockQty || 999,
    quantity: i.quantity || 10,
  }));

  const [items, setItems] = useState(normalized);
  const [user, setUser] = useState(null);
  const [placing, setPlacing] = useState(false);
  const [placed, setPlaced] = useState(null);
  const [errorMsg] = useState("");
  useShop();

  useEffect(() => {
    (async () => {
      const s = await AsyncStorage.getItem("user");
      if (s) {
        const p = JSON.parse(s);
        setUser(p.user ? p.user : p);
      }
    })();
  }, []);

  const totalQty = items.reduce((s, i) => s + i.quantity, 0);
  const totalAmount = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const deliveryDate = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);
  const fmt = (d) =>
    d.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  const addressText = user?.address
    ? `${user.shopName ? user.shopName + ", " : ""}${user.address.line1 || ""}${
        user.address.line2 ? ", " + user.address.line2 : ""
      }, ${user.address.city || ""}, ${user.address.state || ""} - ${
        user.address.pincode || ""
      }`
    : user?.shopName || "Address on file";

  const changeQty = (id, q) => {
    if (q < 1) return;
    setItems(items.map((i) => (i.id === id ? { ...i, quantity: q } : i)));
  };

  const placeOrder = async () => {
    setPlacing(true);
    try {
      const saved = await createOrder({
        userId: user?.id || user?.userId,
        address: addressText,
        items,
      });
      setPlaced(saved);
    } catch (e) {
      alert(e.message);
    }
    setPlacing(false);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={[styles.header, { color: colors.text }]}>
          Your Items ({items.length})
        </Text>

        {errorMsg ? (
          <Text
            style={{
              color: colors.danger,
              paddingHorizontal: 14,
              fontWeight: "600",
              marginBottom: 8,
            }}
          >
            {errorMsg}
          </Text>
        ) : null}

        {items.map((item, idx) => {
          const img = item.image1
            ? item.image1.startsWith("http")
              ? item.image1
              : getImageUrl(item.image1)
            : null;
          return (
            <View
              key={idx}
              style={[
                styles.itemCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: cardBorder,
                },
              ]}
            >
              <View
                style={[styles.imgBox, { backgroundColor: colors.surfaceAlt }]}
              >
                {img ? (
                  <Image
                    source={{ uri: img }}
                    style={{ width: "100%", height: "100%" }}
                    resizeMode="contain"
                  />
                ) : (
                  <AppIcon
                    name="smartphone"
                    size={26}
                    color={colors.textMuted}
                  />
                )}
              </View>

              <View style={{ flex: 1 }}>
                <Text
                  style={[styles.itemTitle, { color: colors.text }]}
                  numberOfLines={2}
                >
                  {item.name}
                </Text>
                <Text
                  style={[styles.itemUnitPrice, { color: colors.textSecondary }]}
                >
                  ₹{item.price} each
                </Text>
                <Text style={[styles.itemSubtotal, { color: colors.primary }]}>
                  ₹{item.price * item.quantity}
                </Text>

                <View style={styles.qtyRow}>
                  <TouchableOpacity
                    style={[
                      styles.qtyBtn,
                      {
                        backgroundColor: colors.surfaceAlt,
                        borderColor: cardBorder,
                      },
                    ]}
                    onPress={() => changeQty(item.id, item.quantity - 1)}
                  >
                    <Text style={[styles.qtyBtnText, { color: colors.text }]}>
                      −
                    </Text>
                  </TouchableOpacity>
                  <Text style={[styles.qtyValue, { color: colors.primary }]}>
                    {item.quantity}
                  </Text>
                  <TouchableOpacity
                    style={[
                      styles.qtyBtn,
                      {
                        backgroundColor: colors.surfaceAlt,
                        borderColor: cardBorder,
                      },
                    ]}
                    onPress={() => changeQty(item.id, item.quantity + 1)}
                  >
                    <Text style={[styles.qtyBtnText, { color: colors.text }]}>
                      +
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          );
        })}

        {/* DELIVERY DETAILS */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: cardBorder,
            },
          ]}
        >
          <Text style={[styles.title, { color: colors.text }]}>
            Delivery Details
          </Text>

          <Text style={[styles.label, { color: colors.textSecondary }]}>
            Customer
          </Text>
          <Text style={[styles.value, { color: colors.text }]}>
            {user?.name || "-"}
          </Text>

          <Text style={[styles.label, { color: colors.textSecondary }]}>
            Shop Name
          </Text>
          <Text style={[styles.value, { color: colors.text }]}>
            {user?.shopName || "-"}
          </Text>

          <Text style={[styles.label, { color: colors.textSecondary }]}>
            Phone
          </Text>
          <Text style={[styles.value, { color: colors.text }]}>
            {user?.phone || "-"}
          </Text>

          <Text style={[styles.label, { color: colors.textSecondary }]}>
            Address
          </Text>
          <Text style={[styles.value, { color: colors.text }]}>
            {addressText}
          </Text>

          <Text style={[styles.label, { color: colors.textSecondary }]}>
            Delivery By
          </Text>
          <Text style={[styles.value, { color: colors.primary }]}>
            {fmt(deliveryDate)}
          </Text>
        </View>

        {/* PRICE DETAILS */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: cardBorder,
            },
          ]}
        >
          <Text style={[styles.title, { color: colors.text }]}>
            Price Details
          </Text>
          {items.map((i, idx) => (
            <View key={idx} style={styles.row}>
              <Text style={[styles.rowText, { color: colors.textSecondary }]}>
                {i.name} × {i.quantity}
              </Text>
              <Text style={[styles.rowText, { color: colors.text }]}>
                ₹{i.price * i.quantity}
              </Text>
            </View>
          ))}
          <View style={styles.row}>
            <Text style={[styles.rowText, { color: colors.textSecondary }]}>
              Delivery
            </Text>
            <Text style={[styles.freeText, { color: colors.badgeText }]}>
              FREE
            </Text>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.row}>
            <Text style={[styles.totalLabel, { color: colors.text }]}>
              Total ({totalQty} items)
            </Text>
            <Text style={[styles.totalValue, { color: colors.primary }]}>
              ₹{totalAmount}
            </Text>
          </View>
        </View>

        <View style={{ padding: 14 }}>
          <TouchableOpacity
            activeOpacity={0.85}
            style={[styles.placeBtn, { backgroundColor: colors.primary }]}
            onPress={placeOrder}
            disabled={placing}
          >
            {placing ? (
              <ActivityIndicator color={activeBtnText} />
            ) : (
              <Text style={[styles.placeBtnText, { color: activeBtnText }]}>
                Place Order · ₹{totalAmount}
              </Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>

      {/* ORDER PLACED MODAL */}
      {placed && (
        <View style={styles.overlay}>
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
                styles.successBadge,
                {
                  backgroundColor: colors.badgeBg,
                  borderColor: colors.primary,
                },
              ]}
            >
              <AppIcon name="box" size={28} color={colors.primary} />
            </View>

            <Text style={[styles.successTitle, { color: colors.text }]}>
              Order Placed Successfully
            </Text>

            <Text
              style={[styles.successDetails, { color: colors.textSecondary }]}
            >
              Order ID: {placed.id}
              {"\n"}Delivery By: {fmt(new Date(placed.deliveryDate))}
              {"\n"}Total: ₹{placed.total} ({placed.totalQuantity} items)
            </Text>

            <TouchableOpacity
              activeOpacity={0.85}
              style={[styles.successBtn, { backgroundColor: colors.primary }]}
              onPress={() =>
                navigation.reset({
                  index: 1,
                  routes: [{ name: "Home" }, { name: "Orders" }],
                })
              }
            >
              <Text style={[styles.successBtnText, { color: activeBtnText }]}>
                View Orders
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              style={[
                styles.successBtn2,
                {
                  backgroundColor: colors.surfaceAlt,
                  borderColor: cardBorder,
                },
              ]}
              onPress={() => navigation.navigate("Home")}
            >
              <Text style={[styles.successBtn2Text, { color: colors.text }]}>
                Continue Shopping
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
  header: {
    padding: 16,
    fontSize: 18,
    fontWeight: "700",
  },
  itemCard: {
    flexDirection: "row",
    marginHorizontal: 14,
    marginBottom: 12,
    borderRadius: 14,
    padding: 14,
    gap: 14,
    borderWidth: 1.5,
  },
  imgBox: {
    width: 74,
    height: 74,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  itemUnitPrice: {
    fontSize: 13,
    marginTop: 2,
  },
  itemSubtotal: {
    fontSize: 15,
    fontWeight: "700",
    marginTop: 2,
  },
  qtyRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginTop: 8,
  },
  qtyBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1.2,
  },
  qtyBtnText: {
    fontSize: 18,
    fontWeight: "700",
  },
  qtyValue: {
    fontSize: 16,
    fontWeight: "700",
  },
  card: {
    padding: 18,
    marginHorizontal: 14,
    marginTop: 12,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  title: {
    fontSize: 17,
    fontWeight: "700",
    marginBottom: 8,
  },
  label: {
    fontSize: 13,
    marginTop: 10,
  },
  value: {
    fontSize: 15,
    fontWeight: "600",
    marginTop: 2,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  rowText: {
    fontSize: 15,
  },
  freeText: {
    fontSize: 15,
    fontWeight: "700",
  },
  divider: {
    height: 1,
    marginVertical: 10,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: "700",
  },
  totalValue: {
    fontSize: 19,
    fontWeight: "700",
  },
  placeBtn: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  placeBtnText: {
    fontWeight: "700",
    fontSize: 16,
  },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.65)",
    justifyContent: "center",
    alignItems: "center",
  },
  successCard: {
    borderRadius: 18,
    borderWidth: 1.5,
    padding: 26,
    margin: 20,
    alignItems: "center",
    width: "90%",
    maxWidth: 420,
  },
  successBadge: {
    width: 60,
    height: 60,
    borderRadius: 16,
    borderWidth: 1.5,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 14,
  },
  successTitle: {
    fontSize: 20,
    fontWeight: "700",
    textAlign: "center",
  },
  successDetails: {
    textAlign: "center",
    marginTop: 10,
    fontSize: 15,
    lineHeight: 22,
  },
  successBtn: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 18,
    width: "100%",
  },
  successBtnText: {
    fontWeight: "700",
    fontSize: 16,
  },
  successBtn2: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
    width: "100%",
    borderWidth: 1.2,
  },
  successBtn2Text: {
    fontWeight: "700",
    fontSize: 15,
  },
});