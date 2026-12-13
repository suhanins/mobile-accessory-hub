import React, { useEffect } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Platform,
} from "react-native";
import { useShop } from "../context/ShopContext";
import { getImageUrl } from "../../constants/api";
import AsyncStorage from "@react-native-async-storage/async-storage";
import AppIcon from "../components/AppIcon";
import { useAppTheme } from "../context/ThemeContext";

export default function CartScreen({ navigation }) {
  const { colors, isDark } = useAppTheme();
  const cardBorder = isDark ? "#0284C7" : colors.border;
  const activeBtnText = isDark ? "#0B1120" : "#FFFFFF";

  const { cart, changeQuantity, removeFromCart, getCartTotal, loadCart } =
    useShop();

  useEffect(() => {
    loadCart();
    const unsub = navigation.addListener("focus", loadCart);
    return unsub;
  }, [navigation]);

  const total = getCartTotal();

  const confirmRemove = (id, name) => {
    if (Platform.OS === "web") {
      if (window.confirm(`Remove ${name} from cart?`)) removeFromCart(id);
    } else {
      Alert.alert("Remove", `Remove ${name}?`, [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: () => removeFromCart(id),
        },
      ]);
    }
  };

  const addWishlist = async (item) => {
    const _s = await AsyncStorage.getItem("user");
    const _u = _s ? JSON.parse(_s) : null;
    const _key = `wishlist_${
      _u ? _u.id || _u.userId || _u.phone || "guest" : "guest"
    }`;
    const stored = await AsyncStorage.getItem(_key);
    const list = stored ? JSON.parse(stored) : [];
    const id = item.productId || item.id;
    if (list.find((w) => w.id === id)) {
      if (Platform.OS === "web") window.alert("Already in Wishlist");
      else Alert.alert("Already in Wishlist");
      return;
    }
    list.push({
      id,
      name: item.name,
      price: item.price,
      mrp: item.mrp,
      image1: item.image1,
      brand: item.brand,
      category: item.category,
    });
    await AsyncStorage.setItem(_key, JSON.stringify(list));
    if (Platform.OS === "web") window.alert(`Added to Wishlist: ${item.name}`);
    else Alert.alert("Added to Wishlist", item.name);
  };

  if (cart.length === 0) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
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
            <AppIcon name="cart" size={30} color={colors.primary} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.text }]}>
            Your Cart is Empty
          </Text>
          <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
            Browse products and add items to place an order
          </Text>
          <TouchableOpacity
            activeOpacity={0.85}
            style={[styles.shopBtn, { backgroundColor: colors.primary }]}
            onPress={() => navigation.navigate("Home")}
          >
            <Text style={[styles.shopBtnText, { color: activeBtnText }]}>
              Start Shopping
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={[styles.header, { color: colors.text }]}>
          {cart.length} item(s) in cart
        </Text>

        {cart.map((item, index) => {
          const id = item.productId || item.id;
          const imgUri = item.image1
            ? item.image1.startsWith("http")
              ? item.image1
              : getImageUrl(item.image1)
            : null;
          return (
            <View
              key={index}
              style={[
                styles.itemCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: cardBorder,
                },
              ]}
            >
              <View
                style={[
                  styles.imageBox,
                  { backgroundColor: colors.surfaceAlt },
                ]}
              >
                {imgUri ? (
                  <Image
                    source={{ uri: imgUri }}
                    style={styles.image}
                    resizeMode="contain"
                  />
                ) : (
                  <View style={styles.noImage}>
                    <AppIcon
                      name="smartphone"
                      size={26}
                      color={colors.textMuted}
                    />
                  </View>
                )}
              </View>

              <View style={{ flex: 1 }}>
                <Text
                  style={[styles.itemName, { color: colors.text }]}
                  numberOfLines={2}
                >
                  {item.name}
                </Text>
                <Text
                  style={[styles.itemPrice, { color: colors.textSecondary }]}
                >
                  ₹{item.price} each
                </Text>
                <Text style={[styles.itemTotal, { color: colors.primary }]}>
                  Total: ₹{(item.price || 0) * item.quantity}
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
                    onPress={() =>
                      item.quantity <= 1
                        ? confirmRemove(id, item.name)
                        : changeQuantity(id, item.quantity - 1)
                    }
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
                    onPress={() => changeQuantity(id, item.quantity + 1)}
                  >
                    <Text style={[styles.qtyBtnText, { color: colors.text }]}>
                      +
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.actionPill,
                      {
                        marginLeft: "auto",
                        backgroundColor: colors.surfaceAlt,
                        borderColor: cardBorder,
                      },
                    ]}
                    onPress={() => addWishlist(item)}
                  >
                    <AppIcon
                      name="heart"
                      size={16}
                      color={colors.textSecondary}
                    />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.actionPill,
                      {
                        backgroundColor: colors.dangerSoft,
                        borderColor: colors.danger,
                      },
                    ]}
                    onPress={() => confirmRemove(id, item.name)}
                  >
                    <Text
                      style={[
                        styles.removeLabel,
                        { color: colors.danger },
                      ]}
                    >
                      Remove
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          );
        })}

        <View
          style={[
            styles.summaryCard,
            {
              backgroundColor: colors.surface,
              borderColor: cardBorder,
            },
          ]}
        >
          <Text style={[styles.summaryTitle, { color: colors.text }]}>
            Price Details
          </Text>
          <View style={styles.row}>
            <Text style={[styles.rowText, { color: colors.textSecondary }]}>
              Total MRP
            </Text>
            <Text style={[styles.rowVal, { color: colors.text }]}>
              ₹{total}
            </Text>
          </View>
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
              Total Amount
            </Text>
            <Text style={[styles.totalValue, { color: colors.primary }]}>
              ₹{total}
            </Text>
          </View>
        </View>
      </ScrollView>

      <View
        style={[
          styles.bottomBar,
          {
            backgroundColor: colors.surface,
            borderTopColor: cardBorder,
          },
        ]}
      >
        <View style={styles.bottomInner}>
          <View>
            <Text style={[styles.bottomSub, { color: colors.textSecondary }]}>
              Total
            </Text>
            <Text style={[styles.bottomTotal, { color: colors.primary }]}>
              ₹{total}
            </Text>
          </View>
          <TouchableOpacity
            activeOpacity={0.85}
            style={[styles.buyBtn, { backgroundColor: colors.primary }]}
            onPress={() =>
              navigation.navigate("BuyScreen", { items: cart, source: "cart" })
            }
          >
            <Text style={[styles.buyBtnText, { color: activeBtnText }]}>
              Buy Now ({cart.length})
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: {
    paddingBottom: 120,
    maxWidth: 680,
    width: "100%",
    alignSelf: "center",
  },
  center: {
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
  emptyTitle: { fontSize: 20, fontWeight: "700", marginTop: 14 },
  emptySub: {
    fontSize: 14,
    textAlign: "center",
    marginTop: 6,
    lineHeight: 20,
  },
  shopBtn: {
    paddingHorizontal: 26,
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 20,
  },
  shopBtnText: { fontWeight: "700", fontSize: 16 },
  header: { fontSize: 17, fontWeight: "700", padding: 16 },
  itemCard: {
    flexDirection: "row",
    marginHorizontal: 14,
    marginBottom: 12,
    borderRadius: 14,
    padding: 14,
    gap: 14,
    borderWidth: 1.5,
  },
  imageBox: {
    width: 74,
    height: 74,
    borderRadius: 10,
    overflow: "hidden",
  },
  image: { width: "100%", height: "100%" },
  noImage: { flex: 1, justifyContent: "center", alignItems: "center" },
  itemName: { fontSize: 16, fontWeight: "700" },
  itemPrice: { fontSize: 13, marginTop: 2 },
  itemTotal: { fontSize: 15, fontWeight: "700", marginTop: 3 },
  qtyRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    gap: 8,
  },
  qtyBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1.2,
  },
  qtyBtnText: { fontSize: 18, fontWeight: "700" },
  qtyValue: {
    fontSize: 16,
    fontWeight: "700",
    minWidth: 28,
    textAlign: "center",
  },
  actionPill: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  removeLabel: {
    fontSize: 12,
    fontWeight: "700",
  },
  summaryCard: {
    marginHorizontal: 14,
    marginTop: 6,
    borderRadius: 14,
    padding: 18,
    borderWidth: 1.5,
  },
  summaryTitle: { fontSize: 17, fontWeight: "700", marginBottom: 12 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  rowText: { fontSize: 15 },
  rowVal: { fontSize: 15, fontWeight: "700" },
  freeText: { fontSize: 15, fontWeight: "700" },
  divider: { height: 1, marginVertical: 10 },
  totalLabel: { fontSize: 16, fontWeight: "700" },
  totalValue: { fontSize: 19, fontWeight: "700" },
  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 14,
    borderTopWidth: 1.5,
  },
  bottomInner: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    maxWidth: 680,
    width: "100%",
    alignSelf: "center",
  },
  bottomSub: { fontSize: 13 },
  bottomTotal: { fontSize: 21, fontWeight: "700" },
  buyBtn: {
    paddingHorizontal: 26,
    paddingVertical: 14,
    borderRadius: 12,
  },
  buyBtnText: { fontWeight: "700", fontSize: 16 },
});