import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { useShop } from "../context/ShopContext";
import { getImageUrl } from "../../constants/api";
import AppIcon from "../components/AppIcon";
import { useAppTheme } from "../context/ThemeContext";

export default function CartScreen({ navigation }) {
  const { colors, isDark } = useAppTheme();
  const cardBorder = isDark ? "#0284C7" : colors.border;
  const activeBtnText = isDark ? "#0B1120" : "#FFFFFF";

  const {
    cart,
    loadCart,
    changeQuantity,
    removeFromCart,
    getCartTotal,
    addToWishlist,
  } = useShop();
  const [itemToRemove, setItemToRemove] = useState(null);
  const [toast, setToast] = useState("");
  const total = getCartTotal();

  useEffect(() => {
    loadCart();
    const unsub = navigation.addListener("focus", loadCart);
    return unsub;
  }, [navigation]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  };

  const confirmRemove = () => {
    if (!itemToRemove) return;
    removeFromCart(itemToRemove.id);
    setItemToRemove(null);
    showToast("Removed from cart");
  };

  const handleWishlist = async (item) => {
    const added = await addToWishlist(item);
    showToast(added ? "Added to Wishlist" : "Already in Wishlist");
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
            Add accessories from the catalog to place a bulk order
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
        <Text style={[styles.header, { color: colors.textSecondary }]}>
          {cart.length} item(s) in cart
        </Text>

        {cart.map((item, index) => {
          const id = item.productId || item.id;
          const rawImg = item.image1 || item.image || item.imageUrl || null;
          const imgUri = rawImg
            ? rawImg.startsWith("http")
              ? rawImg
              : getImageUrl(rawImg)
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
                  {
                    backgroundColor: colors.surfaceAlt,
                    borderColor: cardBorder,
                  },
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
                        ? setItemToRemove({ id, name: item.name })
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
                      styles.iconActionBtn,
                      {
                        marginLeft: "auto",
                        backgroundColor: colors.surfaceAlt,
                        borderColor: cardBorder,
                      },
                    ]}
                    onPress={() => handleWishlist(item)}
                  >
                    <AppIcon
                      name="heart"
                      size={17}
                      color={colors.textSecondary}
                    />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.iconActionBtn,
                      {
                        backgroundColor: colors.dangerSoft,
                        borderColor: colors.danger,
                      },
                    ]}
                    onPress={() => setItemToRemove({ id, name: item.name })}
                  >
                    <Text
                      style={{
                        color: colors.danger,
                        fontSize: 12,
                        fontWeight: "700",
                      }}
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
            <Text style={[styles.rowLabel, { color: colors.textSecondary }]}>
              Total MRP
            </Text>
            <Text style={[styles.rowVal, { color: colors.text }]}>₹{total}</Text>
          </View>
          <View style={styles.row}>
            <Text style={[styles.rowLabel, { color: colors.textSecondary }]}>
              Delivery
            </Text>
            <Text
              style={{
                color: colors.badgeText,
                fontWeight: "700",
                fontSize: 15,
              }}
            >
              FREE
            </Text>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.row}>
            <Text
              style={{ fontWeight: "700", fontSize: 16, color: colors.text }}
            >
              Total Amount
            </Text>
            <Text
              style={{
                fontWeight: "700",
                color: colors.primary,
                fontSize: 19,
              }}
            >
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
        <View style={styles.bottomBarInner}>
          <View>
            <Text style={{ fontSize: 13, color: colors.textSecondary }}>
              Total
            </Text>
            <Text
              style={{
                fontSize: 21,
                fontWeight: "700",
                color: colors.primary,
              }}
            >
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
            <Text
              style={{
                color: activeBtnText,
                fontWeight: "700",
                fontSize: 16,
              }}
            >
              Buy Now ({cart.length})
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {toast ? (
        <View
          style={[
            styles.toast,
            {
              backgroundColor: colors.surface,
              borderColor: colors.primary,
            },
          ]}
        >
          <Text
            style={{ color: colors.text, fontWeight: "700", fontSize: 14 }}
          >
            {toast}
          </Text>
        </View>
      ) : null}

      {itemToRemove && (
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
                  backgroundColor: colors.dangerSoft,
                  borderColor: colors.danger,
                },
              ]}
            >
              <AppIcon name="box" size={28} color={colors.danger} />
            </View>
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              Remove Item?
            </Text>
            <Text style={[styles.modalText, { color: colors.textSecondary }]}>
              Remove "{itemToRemove.name}" from your cart?
            </Text>
            <TouchableOpacity
              activeOpacity={0.85}
              style={[styles.removeBtn, { backgroundColor: colors.danger }]}
              onPress={confirmRemove}
            >
              <Text
                style={{ color: "#FFFFFF", fontWeight: "700", fontSize: 16 }}
              >
                Yes, Remove
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.85}
              style={[
                styles.cancelBtn,
                {
                  backgroundColor: colors.surfaceAlt,
                  borderColor: cardBorder,
                },
              ]}
              onPress={() => setItemToRemove(null)}
            >
              <Text
                style={{ color: colors.text, fontWeight: "700", fontSize: 15 }}
              >
                Cancel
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
    paddingBottom: 120,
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
    fontSize: 15,
    textAlign: "center",
    marginTop: 6,
    lineHeight: 22,
  },
  shopBtn: {
    paddingHorizontal: 26,
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 18,
  },
  shopBtnText: { fontWeight: "700", fontSize: 16 },
  header: { fontSize: 15, fontWeight: "700", padding: 16 },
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
    borderWidth: 1,
    overflow: "hidden",
  },
  image: { width: "100%", height: "100%" },
  noImage: { flex: 1, justifyContent: "center", alignItems: "center" },
  itemName: { fontSize: 16, fontWeight: "700", lineHeight: 22 },
  itemPrice: { fontSize: 13, marginTop: 3 },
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
    minWidth: 32,
    textAlign: "center",
  },
  iconActionBtn: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  summaryCard: {
    margin: 14,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1.5,
  },
  summaryTitle: { fontSize: 17, fontWeight: "700", marginBottom: 12 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  rowLabel: { fontSize: 15 },
  rowVal: { fontSize: 15, fontWeight: "700" },
  divider: { height: 1, marginVertical: 10 },
  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 14,
    borderTopWidth: 1.5,
  },
  bottomBarInner: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    maxWidth: 680,
    width: "100%",
    alignSelf: "center",
  },
  buyBtn: {
    paddingHorizontal: 26,
    paddingVertical: 14,
    borderRadius: 12,
  },
  toast: {
    position: "absolute",
    bottom: 92,
    left: 20,
    right: 20,
    maxWidth: 420,
    alignSelf: "center",
    padding: 13,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: "center",
    zIndex: 999,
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
  removeBtn: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 20,
    width: "100%",
  },
  cancelBtn: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
    width: "100%",
    borderWidth: 1.2,
  },
});