import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  TextInput,
  Share,
  Modal,
  FlatList,
  Dimensions,
  Platform,
} from "react-native";
import { productService } from "../services/productService";
import { getImageUrl } from "../constants/api";
import { useShop } from "../src/context/ShopContext";
import AppIcon from "../src/components/AppIcon";
import { useAppTheme } from "../src/context/ThemeContext";
import { getHubTokens, HUB_THEME } from "../theme/hubTheme";

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get("window");

export default function ProductDetailScreen({ route, navigation }) {
  const { colors, isDark } = useAppTheme();
  const hub = getHubTokens(colors, isDark);

  const { productId } = route.params;
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState("10");
  const [customQuantity, setCustomQuantity] = useState("");
  const [qtyError, setQtyError] = useState("");
  const [cartLoading, setCartLoading] = useState(false);
  const [viewerVisible, setViewerVisible] = useState(false);
  const [viewerIndex, setViewerIndex] = useState(0);
  const flatListRef = useRef(null);

  const {
    addToCart: shopAddToCart,
    wishlist,
    addToWishlist,
    removeFromWishlist,
    loadWishlist,
  } = useShop();

  useEffect(() => {
    fetchProduct();
    loadWishlist();
  }, [productId]);

  const fetchProduct = async () => {
    try {
      const data = await productService.getProductById(productId);
      setProduct(data);
      setLoading(false);
    } catch (err) {
      console.log(err);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View
        style={[styles.centerContainer, { backgroundColor: hub.pageBg }]}
      >
        <ActivityIndicator size="large" color={hub.ctaBg} />
      </View>
    );
  }

  if (!product) {
    return (
      <View
        style={[styles.centerContainer, { backgroundColor: hub.pageBg }]}
      >
        <Text style={{ color: hub.textPrimary, fontSize: 16 }}>
          Product not found
        </Text>
      </View>
    );
  }

  const isInWishlist = wishlist.some(
    (w) => (w.productId || w.id) === product.id
  );

  const productImages = [product.image1, product.image2]
    .filter(Boolean)
    .map((img) => getImageUrl(img));

  const stockQty = Number(product.stockQty ?? 0);
  const isOutOfStock = stockQty <= 0;

  const handleQuantitySelect = (qty) => {
    const numQty = parseInt(qty);
    if (numQty > stockQty) {
      setQtyError(
        `Only ${stockQty} pieces are available. Please choose ${stockQty} or less.`
      );
      return;
    }
    setQuantity(qty.toString());
    setCustomQuantity("");
    setQtyError("");
  };

  const handleCustomQuantity = (text) => {
    const cleanText = text.replace(/[^0-9]/g, "");
    setCustomQuantity(cleanText);
    setQuantity("");
    if (text !== cleanText) {
      setQtyError("Only numbers can be entered here");
      return;
    }
    const numQty = parseInt(cleanText);
    if (!isNaN(numQty) && numQty > stockQty) {
      setQtyError(
        `Only ${stockQty} pieces are available. Please enter ${stockQty} or less.`
      );
    } else {
      setQtyError("");
    }
  };

  const finalQuantity = customQuantity || quantity;

  // ===== ADD TO CART =====
  const handleAddToCart = () => {
    const numQty = parseInt(finalQuantity);
    if (!finalQuantity || numQty <= 0) {
      setQtyError("Please enter a valid quantity");
      return;
    }
    if (numQty > stockQty) {
      setQtyError(`Only ${stockQty} pieces are available.`);
      return;
    }
    setQtyError("");
    setCartLoading(true);
    shopAddToCart(product, numQty);
    setCartLoading(false);
    navigation.navigate("Cart");
  };

  // ===== BUY NOW =====
  const handleBuyNow = () => {
    const numQty = parseInt(finalQuantity);
    if (!finalQuantity || numQty <= 0) {
      setQtyError("Please enter a valid quantity");
      return;
    }
    if (numQty > stockQty) {
      setQtyError(`Only ${stockQty} pieces are available.`);
      return;
    }
    setQtyError("");
    navigation.navigate("BuyScreen", {
      product,
      quantity: numQty,
    });
  };

  // ===== WISHLIST =====
  const handleWishlist = async () => {
    try {
      if (isInWishlist) {
        await removeFromWishlist(product.id);
        if (Platform.OS === "web") window.alert("Removed from wishlist");
        else Alert.alert("Removed", "Removed from wishlist");
      } else {
        await addToWishlist(product);
        if (Platform.OS === "web") window.alert("Added to wishlist");
        else Alert.alert("Added", "Added to wishlist");
      }
    } catch (err) {
      if (Platform.OS === "web") window.alert("Failed to update wishlist");
      else Alert.alert("Error", "Failed to update wishlist");
    }
  };

  // ===== SHARE =====
  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out ${product.name} - ₹${product.price}. ${product.description}`,
        title: "Share Product",
      });
    } catch (err) {
      if (Platform.OS === "web") window.alert("Failed to share");
      else Alert.alert("Error", "Failed to share");
    }
  };

  const openViewer = (index) => {
    setViewerIndex(index);
    setViewerVisible(true);
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: hub.pageBg }]}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {/* IMAGE */}
      <View
        style={[
          styles.imageSection,
          {
            backgroundColor: hub.cardBg,
            borderBottomColor: hub.borderColor,
          },
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => openViewer(selectedImage)}
        >
          {productImages[selectedImage] ? (
            <Image
              source={{ uri: productImages[selectedImage] }}
              style={styles.mainImage}
              resizeMode="contain"
            />
          ) : (
            <View style={styles.noImagePlaceholder}>
              <AppIcon
                name="smartphone"
                size={48}
                color={hub.textSecondary}
              />
            </View>
          )}
        </TouchableOpacity>

        {productImages.length > 1 && (
          <View style={styles.imageIndicators}>
            {productImages.map((img, idx) => (
              <TouchableOpacity
                key={idx}
                style={[
                  styles.indicator,
                  {
                    backgroundColor: hub.surfaceTint,
                    borderColor:
                      selectedImage === idx ? hub.accent : hub.borderColor,
                    borderWidth: selectedImage === idx ? 2 : 1,
                  },
                ]}
                onPress={() => setSelectedImage(idx)}
              >
                <Image source={{ uri: img }} style={styles.indicatorImage} />
              </TouchableOpacity>
            ))}
          </View>
        )}

        {productImages.length > 1 && (
          <View
            style={[
              styles.imageCounter,
              {
                backgroundColor: hub.surfaceTint,
                borderColor: hub.borderColor,
              },
            ]}
          >
            <Text style={[styles.imageCounterText, { color: hub.textPrimary }]}>
              {selectedImage + 1} / {productImages.length}
            </Text>
          </View>
        )}
      </View>

      {/* PRODUCT INFO */}
      <View style={styles.infoSection}>
        <Text style={[styles.productName, { color: hub.textPrimary }]}>
          {product.name}
        </Text>

        <View
          style={[
            styles.priceContainer,
            {
              backgroundColor: hub.cardBg,
              borderColor: hub.borderColor,
              borderLeftColor: hub.accent,
            },
          ]}
        >
          <Text style={[styles.sellingPrice, { color: hub.textPrimary }]}>
            ₹{product.price}
          </Text>
          {product.mrp > product.price && (
            <Text style={[styles.mrp, { color: hub.textSecondary }]}>
              MRP: ₹{product.mrp}
            </Text>
          )}
        </View>

        <View
          style={[
            styles.statusContainer,
            {
              backgroundColor: isOutOfStock ? hub.dangerBg : hub.accentSoft,
              borderColor: isOutOfStock ? hub.dangerText : hub.borderColor,
            },
          ]}
        >
          <Text
            style={[
              styles.statusLabel,
              { color: isOutOfStock ? hub.dangerText : hub.accentText },
            ]}
          >
            {isOutOfStock ? "Out of Stock" : "In Stock"}
          </Text>
          <Text style={[styles.stockCount, { color: hub.textSecondary }]}>
            {stockQty > 0 ? `${stockQty} units available` : "No stock"}
          </Text>
        </View>

        <View
          style={[
            styles.descriptionSection,
            {
              backgroundColor: hub.cardBg,
              borderColor: hub.borderColor,
            },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: hub.textPrimary }]}>
            Description
          </Text>
          <Text
            style={[styles.descriptionText, { color: hub.textSecondary }]}
          >
            {product.description}
          </Text>
        </View>

        {/* QUANTITY */}
        {!isOutOfStock && (
          <View
            style={[
              styles.quantitySection,
              {
                backgroundColor: hub.cardBg,
                borderColor: hub.borderColor,
              },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: hub.textPrimary }]}>
              Select Quantity (Bulk Pricing)
            </Text>

            <View style={styles.quickSelectContainer}>
              {["10", "15", "20", "30", "40"].map((qty) => {
                const active = quantity === qty;
                return (
                  <TouchableOpacity
                    key={qty}
                    style={[
                      styles.quickSelectButton,
                      {
                        backgroundColor: active ? hub.ctaBg : hub.surfaceTint,
                        borderColor: active ? hub.ctaBg : hub.borderColor,
                      },
                    ]}
                    onPress={() => handleQuantitySelect(qty)}
                  >
                    <Text
                      style={[
                        styles.quickSelectText,
                        { color: active ? hub.ctaText : hub.textPrimary },
                      ]}
                    >
                      {qty}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.customQuantityContainer}>
              <Text
                style={[
                  styles.customQuantityLabel,
                  { color: hub.textSecondary },
                ]}
              >
                Or enter custom quantity:
              </Text>
              <TextInput
                style={[
                  styles.customQuantityInput,
                  {
                    backgroundColor: hub.inputBg,
                    borderColor: qtyError ? hub.dangerText : hub.borderColor,
                    color: hub.textPrimary,
                  },
                ]}
                placeholder="Enter the quantity you want"
                keyboardType="number-pad"
                value={customQuantity}
                onChangeText={handleCustomQuantity}
                placeholderTextColor={hub.textSecondary}
              />
              {qtyError ? (
                <Text style={[styles.qtyErrorText, { color: hub.dangerText }]}>
                  {qtyError}
                </Text>
              ) : null}
            </View>

            <View
              style={[
                styles.selectedQuantityContainer,
                {
                  backgroundColor: hub.surfaceTint,
                  borderColor: hub.borderColor,
                },
              ]}
            >
              <View>
                <Text
                  style={[
                    styles.selectedQuantityLabel,
                    { color: hub.textSecondary },
                  ]}
                >
                  Selected Quantity:
                </Text>
                <Text
                  style={[
                    styles.selectedQuantityValue,
                    { color: hub.textPrimary },
                  ]}
                >
                  {finalQuantity} units
                </Text>
              </View>
              <View style={styles.totalPriceBox}>
                <Text
                  style={[
                    styles.totalPriceLabel,
                    { color: hub.textSecondary },
                  ]}
                >
                  Total:
                </Text>
                <Text style={[styles.totalPrice, { color: hub.accentText }]}>
                  ₹{(parseInt(finalQuantity) || 0) * product.price}
                </Text>
              </View>
            </View>
          </View>
        )}
      </View>

      {/* ===== 4 BUTTONS ===== */}
      <View
        style={[
          styles.buttonSection,
          {
            backgroundColor: hub.cardBg,
            borderColor: hub.borderColor,
          },
        ]}
      >
        <View style={styles.mainButtonsRow}>
          <TouchableOpacity
            activeOpacity={0.85}
            style={[
              styles.addToCartButton,
              {
                backgroundColor: hub.accentSoft,
                borderColor: isOutOfStock ? hub.borderColor : hub.accent,
              },
              cartLoading && { opacity: 0.6 },
            ]}
            onPress={handleAddToCart}
            disabled={isOutOfStock || cartLoading}
          >
            {!isOutOfStock && (
              <AppIcon
                name="cart"
                size={18}
                color={hub.accentText}
                style={{ marginRight: 6 }}
              />
            )}
            <Text
              style={[
                styles.addToCartButtonText,
                { color: isOutOfStock ? hub.textSecondary : hub.accentText },
              ]}
            >
              {isOutOfStock ? "Out of Stock" : "Add to Cart"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            style={[
              styles.buyNowButton,
              {
                backgroundColor: isOutOfStock ? hub.surfaceTint : hub.ctaBg,
              },
            ]}
            onPress={handleBuyNow}
            disabled={isOutOfStock}
          >
            <Text
              style={[
                styles.buyNowButtonText,
                { color: isOutOfStock ? hub.textSecondary : hub.ctaText },
              ]}
            >
              Buy Now
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.secondaryButtons}>
          <TouchableOpacity
            activeOpacity={0.85}
            style={[
              styles.wishlistButton,
              {
                backgroundColor: isInWishlist ? hub.accentSoft : hub.surfaceTint,
                borderColor: isInWishlist ? hub.accent : hub.borderColor,
              },
            ]}
            onPress={handleWishlist}
          >
            <AppIcon
              name="heart"
              size={18}
              color={isInWishlist ? hub.accent : hub.textSecondary}
              style={{ marginRight: 8 }}
            />
            <Text
              style={[
                styles.secondaryBtnLabel,
                { color: isInWishlist ? hub.accentText : hub.textPrimary },
              ]}
            >
              {isInWishlist ? "Saved" : "Wishlist"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            style={[
              styles.shareButton,
              {
                backgroundColor: hub.surfaceTint,
                borderColor: hub.borderColor,
              },
            ]}
            onPress={handleShare}
          >
            <AppIcon
              name="send"
              size={18}
              color={hub.textSecondary}
              style={{ marginRight: 8 }}
            />
            <Text style={[styles.secondaryBtnLabel, { color: hub.textPrimary }]}>
              Share
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.spacer} />

      {/* FULL-SCREEN VIEWER */}
      <Modal
        visible={viewerVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setViewerVisible(false)}
        statusBarTranslucent
      >
        <View style={styles.viewerContainer}>
          <TouchableOpacity
            style={styles.viewerClose}
            onPress={() => setViewerVisible(false)}
          >
            <Text style={styles.viewerCloseText}>✕</Text>
          </TouchableOpacity>
          <View style={styles.viewerCounter}>
            <Text style={styles.viewerCounterText}>
              {viewerIndex + 1} / {productImages.length}
            </Text>
          </View>
          <FlatList
            ref={flatListRef}
            data={productImages}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            initialScrollIndex={viewerIndex}
            getItemLayout={(data, index) => ({
              length: SCREEN_W,
              offset: SCREEN_W * index,
              index,
            })}
            onMomentumScrollEnd={(e) => {
              const idx = Math.round(e.nativeEvent.contentOffset.x / SCREEN_W);
              setViewerIndex(idx);
            }}
            keyExtractor={(item, idx) => idx.toString()}
            renderItem={({ item }) => (
              <View style={[styles.viewerImageWrapper, { width: SCREEN_W }]}>
                <Image
                  source={{ uri: item }}
                  style={styles.viewerImage}
                  resizeMode="contain"
                />
              </View>
            )}
          />
          {productImages.length > 1 && (
            <View style={styles.viewerDots}>
              {productImages.map((_, idx) => (
                <View
                  key={idx}
                  style={[
                    styles.viewerDot,
                    viewerIndex === idx && styles.viewerDotActive,
                  ]}
                />
              ))}
            </View>
          )}
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: {
    maxWidth: 680,
    width: "100%",
    alignSelf: "center",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  imageSection: {
    paddingVertical: 20,
    position: "relative",
    borderBottomWidth: 1,
  },
  mainImage: { width: "100%", height: 300 },
  noImagePlaceholder: {
    width: "100%",
    height: 260,
    justifyContent: "center",
    alignItems: "center",
  },
  imageIndicators: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
    marginTop: 14,
    paddingHorizontal: 15,
  },
  indicator: {
    width: 72,
    height: 72,
    borderRadius: HUB_THEME.radii.card,
    overflow: "hidden",
  },
  indicatorImage: { width: "100%", height: "100%", resizeMode: "cover" },
  imageCounter: {
    position: "absolute",
    top: 16,
    left: 16,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  imageCounterText: { fontSize: 12, fontWeight: "700" },
  infoSection: { paddingHorizontal: 16, paddingVertical: 18 },
  productName: {
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 14,
    lineHeight: 28,
  },
  priceContainer: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: HUB_THEME.radii.card,
    marginBottom: 14,
    borderWidth: 1,
    borderLeftWidth: 4,
  },
  sellingPrice: {
    fontSize: 26,
    fontWeight: "800",
    marginBottom: 4,
  },
  mrp: { fontSize: 14 },
  statusContainer: {
    borderWidth: 1,
    borderRadius: HUB_THEME.radii.card,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 16,
  },
  statusLabel: { fontSize: 16, fontWeight: "700", marginBottom: 2 },
  stockCount: { fontSize: 13 },
  descriptionSection: {
    padding: 16,
    borderRadius: HUB_THEME.radii.card,
    borderWidth: 1,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    marginBottom: 10,
  },
  descriptionText: { fontSize: 15, lineHeight: 22 },
  quantitySection: {
    padding: 16,
    borderRadius: HUB_THEME.radii.card,
    borderWidth: 1,
    marginBottom: 16,
  },
  quickSelectContainer: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
    flexWrap: "wrap",
  },
  quickSelectButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: HUB_THEME.radii.input,
    borderWidth: 1,
  },
  quickSelectText: { fontSize: 15, fontWeight: "700" },
  customQuantityContainer: { marginBottom: 16 },
  customQuantityLabel: { fontSize: 14, marginBottom: 8 },
  customQuantityInput: {
    borderWidth: 1,
    borderRadius: HUB_THEME.radii.input,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    outlineStyle: "none",
  },
  qtyErrorText: {
    fontSize: 13,
    fontWeight: "600",
    marginTop: 6,
    lineHeight: 18,
  },
  selectedQuantityContainer: {
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderRadius: HUB_THEME.radii.card,
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  selectedQuantityLabel: { fontSize: 13, marginBottom: 4 },
  selectedQuantityValue: { fontSize: 18, fontWeight: "800" },
  totalPriceBox: { alignItems: "flex-end" },
  totalPriceLabel: { fontSize: 13, marginBottom: 2 },
  totalPrice: { fontSize: 21, fontWeight: "800" },

  /* ===== 4 BUTTONS ===== */
  buttonSection: {
    marginHorizontal: 16,
    padding: 16,
    gap: 12,
    borderRadius: HUB_THEME.radii.card,
    borderWidth: 1,
  },
  mainButtonsRow: {
    flexDirection: "row",
    gap: 10,
  },
  addToCartButton: {
    flex: 1,
    flexDirection: "row",
    paddingVertical: 15,
    borderRadius: HUB_THEME.radii.input,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  buyNowButton: {
    flex: 1,
    paddingVertical: 15,
    borderRadius: HUB_THEME.radii.input,
    alignItems: "center",
    justifyContent: "center",
  },
  addToCartButtonText: { fontSize: 16, fontWeight: "700" },
  buyNowButtonText: { fontSize: 16, fontWeight: "700" },
  secondaryButtons: { flexDirection: "row", gap: 10 },
  wishlistButton: {
    flex: 1,
    flexDirection: "row",
    paddingVertical: 13,
    borderRadius: HUB_THEME.radii.input,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  shareButton: {
    flex: 1,
    flexDirection: "row",
    paddingVertical: 13,
    borderRadius: HUB_THEME.radii.input,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  secondaryBtnLabel: {
    fontSize: 15,
    fontWeight: "700",
  },
  spacer: { height: 24 },

  /* VIEWER */
  viewerContainer: {
    flex: 1,
    backgroundColor: "#000000",
    justifyContent: "center",
    alignItems: "center",
  },
  viewerClose: {
    position: "absolute",
    top: 50,
    right: 20,
    zIndex: 100,
    backgroundColor: "rgba(255,255,255,0.18)",
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  viewerCloseText: { color: "#fff", fontSize: 18, fontWeight: "700" },
  viewerCounter: {
    position: "absolute",
    top: 55,
    left: 20,
    zIndex: 100,
    backgroundColor: "rgba(255,255,255,0.18)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  viewerCounterText: { color: "#fff", fontSize: 13, fontWeight: "600" },
  viewerImageWrapper: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    width: SCREEN_W,
  },
  viewerImage: { width: SCREEN_W, height: SCREEN_H, backgroundColor: "#000" },
  viewerDots: {
    position: "absolute",
    bottom: 50,
    flexDirection: "row",
    gap: 8,
    zIndex: 100,
  },
  viewerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(255,255,255,0.35)",
  },
  viewerDotActive: { backgroundColor: "#fff", width: 20 },
});