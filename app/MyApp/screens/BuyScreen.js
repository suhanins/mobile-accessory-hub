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
import { getHubTokens, HUB_THEME } from "../theme/hubTheme";

export default function BuyScreen({ route, navigation }) {
  const { colors, isDark } = useAppTheme();
  const hub = getHubTokens(colors, isDark);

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
    <View style={[styles.container, { backgroundColor: hub.pageBg }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.headerRow}>
          <View style={[styles.roseBar, { backgroundColor: hub.accent }]} />
          <Text style={[styles.header, { color: hub.textPrimary }]}>
            Your Items ({items.length})
          </Text>
        </View>

        {errorMsg ? (
          <Text
            style={{
              color: hub.dangerText,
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
                  backgroundColor: hub.cardBg,
                  borderColor: hub.borderColor,
                },
              ]}
            >
              <View
                style={[
                  styles.imgBox,
                  {
                    backgroundColor: hub.surfaceTint,
                    borderColor: hub.borderColor,
                  },
                ]}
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
                    color={hub.textSecondary}
                  />
                )}
              </View>

              <View style={{ flex: 1 }}>
                <Text
                  style={[styles.itemTitle, { color: hub.textPrimary }]}
                  numberOfLines={2}
                >
                  {item.name}
                </Text>
                <Text
                  style={[styles.itemUnitPrice, { color: hub.textSecondary }]}
                >
                  ₹{item.price} each
                </Text>
                <Text style={[styles.itemSubtotal, { color: hub.accentText }]}>
                  ₹{item.price * item.quantity}
                </Text>

                <View style={styles.qtyRow}>
                  <TouchableOpacity
                    style={[
                      styles.qtyBtn,
                      {
                        backgroundColor: hub.surfaceTint,
                        borderColor: hub.borderColor,
                      },
                    ]}
                    onPress={() => changeQty(item.id, item.quantity - 1)}
                  >
                    <Text style={[styles.qtyBtnText, { color: hub.textPrimary }]}>
                      −
                    </Text>
                  </TouchableOpacity>
                  <Text style={[styles.qtyValue, { color: hub.textPrimary }]}>
                    {item.quantity}
                  </Text>
                  <TouchableOpacity
                    style={[
                      styles.qtyBtn,
                      {
                        backgroundColor: hub.surfaceTint,
                        borderColor: hub.borderColor,
                      },
                    ]}
                    onPress={() => changeQty(item.id, item.quantity + 1)}
                  >
                    <Text style={[styles.qtyBtnText, { color: hub.textPrimary }]}>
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
              backgroundColor: hub.cardBg,
              borderColor: hub.borderColor,
              borderLeftColor: hub.accent,
              borderLeftWidth: 4,
            },
          ]}
        >
          <Text style={[styles.title, { color: hub.textPrimary }]}>
            Delivery Details
          </Text>

          <Text style={[styles.label, { color: hub.textSecondary }]}>
            Customer
          </Text>
          <Text style={[styles.value, { color: hub.textPrimary }]}>
            {user?.name || "-"}
          </Text>

          <Text style={[styles.label, { color: hub.textSecondary }]}>
            Shop Name
          </Text>
          <Text style={[styles.value, { color: hub.textPrimary }]}>
            {user?.shopName || "-"}
          </Text>

          <Text style={[styles.label, { color: hub.textSecondary }]}>
            Phone
          </Text>
          <Text style={[styles.value, { color: hub.textPrimary }]}>
            {user?.phone || "-"}
          </Text>

          <Text style={[styles.label, { color: hub.textSecondary }]}>
            Address
          </Text>
          <Text style={[styles.value, { color: hub.textPrimary }]}>
            {addressText}
          </Text>

          <Text style={[styles.label, { color: hub.textSecondary }]}>
            Delivery By
          </Text>
          <Text style={[styles.value, { color: hub.accentText }]}>
            {fmt(deliveryDate)}
          </Text>
        </View>

        {/* PRICE DETAILS */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: hub.cardBg,
              borderColor: hub.borderColor,
              borderLeftColor: hub.accent,
              borderLeftWidth: 4,
            },
          ]}
        >
          <Text style={[styles.title, { color: hub.textPrimary }]}>
            Price Details
          </Text>
          {items.map((i, idx) => (
            <View key={idx} style={styles.row}>
              <Text style={[styles.rowText, { color: hub.textSecondary }]}>
                {i.name} × {i.quantity}
              </Text>
              <Text style={[styles.rowText, { color: hub.textPrimary }]}>
                ₹{i.price * i.quantity}
              </Text>
            </View>
          ))}
          <View style={styles.row}>
            <Text style={[styles.rowText, { color: hub.textSecondary }]}>
              Delivery
            </Text>
            <Text style={[styles.freeText, { color: hub.accentText }]}>
              FREE
            </Text>
          </View>
          <View style={[styles.divider, { backgroundColor: hub.borderColor }]} />
          <View style={styles.row}>
            <Text style={[styles.totalLabel, { color: hub.textPrimary }]}>
              Total ({totalQty} items)
            </Text>
            <Text style={[styles.totalValue, { color: hub.textPrimary }]}>
              ₹{totalAmount}
            </Text>
          </View>
        </View>

        <View style={{ padding: 14 }}>
          <TouchableOpacity
            activeOpacity={0.85}
            style={[styles.placeBtn, { backgroundColor: hub.ctaBg }]}
            onPress={placeOrder}
            disabled={placing}
          >
            {placing ? (
              <ActivityIndicator color={hub.ctaText} />
            ) : (
              <Text style={[styles.placeBtnText, { color: hub.ctaText }]}>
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
                backgroundColor: hub.cardBg,
                borderColor: hub.borderColor,
              },
            ]}
          >
            <View
              style={[
                styles.successBadge,
                {
                  backgroundColor: hub.accentSoft,
                  borderColor: hub.borderColor,
                },
              ]}
            >
              <AppIcon name="box" size={28} color={hub.accentText} />
            </View>

            <Text style={[styles.successTitle, { color: hub.textPrimary }]}>
              Order Placed Successfully
            </Text>

            <Text
              style={[styles.successDetails, { color: hub.textSecondary }]}
            >
              Order ID: {placed.id}
              {"\n"}Delivery By: {fmt(new Date(placed.deliveryDate))}
              {"\n"}Total: ₹{placed.total} ({placed.totalQuantity} items)
            </Text>

            <TouchableOpacity
              activeOpacity={0.85}
              style={[styles.successBtn, { backgroundColor: hub.ctaBg }]}
              onPress={() =>
                navigation.reset({
                  index: 1,
                  routes: [{ name: "Home" }, { name: "Orders" }],
                })
              }
            >
              <Text style={[styles.successBtnText, { color: hub.ctaText }]}>
                View Orders
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              style={[
                styles.successBtn2,
                {
                  backgroundColor: hub.surfaceTint,
                  borderColor: hub.borderColor,
                },
              ]}
              onPress={() => navigation.navigate("Home")}
            >
              <Text style={[styles.successBtn2Text, { color: hub.textPrimary }]}>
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
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 10,
  },
  roseBar: {
    width: 4,
    height: 15,
    borderRadius: 2,
  },
  header: {
    fontSize: 18,
    fontWeight: "800",
  },
  itemCard: {
    flexDirection: "row",
    marginHorizontal: 14,
    marginBottom: 12,
    borderRadius: HUB_THEME.radii.card,
    padding: 14,
    gap: 14,
    borderWidth: 1,
  },
  imgBox: {
    width: 74,
    height: 74,
    borderRadius: HUB_THEME.radii.input,
    borderWidth: 1,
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
    fontWeight: "800",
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
    borderRadius: HUB_THEME.radii.input,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
  },
  qtyBtnText: {
    fontSize: 18,
    fontWeight: "700",
  },
  qtyValue: {
    fontSize: 16,
    fontWeight: "800",
  },
  card: {
    padding: 18,
    marginHorizontal: 14,
    marginTop: 12,
    borderRadius: HUB_THEME.radii.card,
    borderWidth: 1,
  },
  title: {
    fontSize: 17,
    fontWeight: "800",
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
    fontWeight: "800",
  },
  divider: {
    height: 1,
    marginVertical: 10,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: "800",
  },
  totalValue: {
    fontSize: 19,
    fontWeight: "800",
  },
  placeBtn: {
    paddingVertical: 16,
    borderRadius: HUB_THEME.radii.input,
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
    backgroundColor: "rgba(36, 34, 36, 0.65)",
    justifyContent: "center",
    alignItems: "center",
  },
  successCard: {
    borderRadius: HUB_THEME.radii.card + 4,
    borderWidth: 1,
    padding: 26,
    margin: 20,
    alignItems: "center",
    width: "90%",
    maxWidth: 420,
  },
  successBadge: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 14,
  },
  successTitle: {
    fontSize: 20,
    fontWeight: "800",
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
    borderRadius: HUB_THEME.radii.input,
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
    borderRadius: HUB_THEME.radii.input,
    alignItems: "center",
    marginTop: 10,
    width: "100%",
    borderWidth: 1,
  },
  successBtn2Text: {
    fontWeight: "700",
    fontSize: 15,
  },
});