import CategoryIcon from "../src/components/CategoryIcon";
import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  StyleSheet,
  RefreshControl,
} from "react-native";
import { useShop } from "../src/context/ShopContext";
import { registerPushToken } from "../src/services/pushNotificationService";
import { productService } from "../services/productService";
import { getImageUrl } from "../constants/api";
import AppIcon from "../src/components/AppIcon";
import { useAppTheme } from "../src/context/ThemeContext";

export default function HomeScreen({ navigation }) {
  const { colors, isDark } = useAppTheme();
  const cardBorder = isDark ? "#0284C7" : colors.border;
  const activeBtnText = isDark ? "#0B1120" : "#FFFFFF";

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [sortBy, setSortBy] = useState("newest");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const { wishlist, addToWishlist, removeFromWishlist, loadWishlist } = useShop();

  const loadDashboard = useCallback(
    async (showSpinner = false) => {
      try {
        if (showSpinner) setLoading(true);
        setErrorMsg("");

        const [prodData, catData] = await Promise.all([
          productService.getAllProducts({ sort: sortBy }),
          productService.getCategories(),
        ]);

        setProducts(Array.isArray(prodData) ? prodData : []);
        setCategories(Array.isArray(catData) ? catData : []);
      } catch (err) {
        console.log("Error loading home:", err?.message || err);
        setErrorMsg("Could not load catalog. Check backend connection.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [sortBy]
  );

  useEffect(() => {
    loadDashboard(true);
    loadWishlist();
    registerPushToken("customer");
  }, [loadDashboard, loadWishlist]);

  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", () => {
      loadDashboard(false);
      loadWishlist();
    });
    return unsubscribe;
  }, [navigation, loadDashboard, loadWishlist]);

  const isWishlisted = (productId) =>
    (wishlist || []).some((w) => (w.productId || w.id) === productId);

  const toggleWishlist = async (product) => {
    const pid = product.productId || product.id;
    if (isWishlisted(pid)) {
      await removeFromWishlist(pid);
    } else {
      await addToWishlist(product);
    }
  };

  const getStockBadge = (qty) => {
    const n = Number(qty ?? 0);
    if (n <= 0) {
      return {
        label: "Out of Stock",
        bg: colors.dangerSoft,
        color: colors.danger,
      };
    }
    return {
      label: "In Stock",
      bg: colors.badgeBg,
      color: colors.badgeText,
    };
  };

  const renderProductCard = (item, horizontal = false) => {
    const rawImg = item.image1 || item.image || item.imageUrl || null;
    const imgUri = rawImg
      ? rawImg.startsWith("http")
        ? rawImg
        : getImageUrl(rawImg)
      : null;
    const stock = getStockBadge(item.stockQty);
    const displayMrp = item.mrp ?? item.price ?? 0;
    const liked = isWishlisted(item.id);

    return (
      <TouchableOpacity
        key={String(item.id)}
        activeOpacity={0.85}
        style={[
          styles.card,
          {
            backgroundColor: colors.surface,
            borderColor: cardBorder,
          },
          horizontal && styles.horizontalCard,
        ]}
        onPress={() =>
          navigation.navigate("ProductDetail", {
            productId: item.id,
            product: item,
          })
        }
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
              style={[
                styles.cardImage,
                { backgroundColor: colors.surfaceAlt },
              ]}
              resizeMode="contain"
            />
          ) : (
            <View style={styles.placeholderImg}>
              <AppIcon
                name="smartphone"
                size={30}
                color={colors.textMuted}
              />
            </View>
          )}

          <View style={[styles.stockPill, { backgroundColor: stock.bg }]}>
            <Text style={[styles.stockPillText, { color: stock.color }]}>
              {stock.label}
            </Text>
          </View>

          <TouchableOpacity
            style={[
              styles.heartBtn,
              {
                backgroundColor: colors.surface,
                borderColor: cardBorder,
              },
            ]}
            onPress={() => toggleWishlist(item)}
          >
            <AppIcon
              name={liked ? "heart-filled" : "heart"}
              size={16}
              color={liked ? colors.danger : colors.textSecondary}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.cardBody}>
          <Text
            style={[styles.brandText, { color: colors.textSecondary }]}
            numberOfLines={1}
          >
            {item.brand || item.category || "Accessory"}
          </Text>
          <Text
            style={[styles.productTitle, { color: colors.text }]}
            numberOfLines={2}
          >
            {item.name}
          </Text>
          <View style={styles.priceRow}>
            <Text style={[styles.mrpText, { color: colors.primary }]}>
              MRP: ₹{displayMrp}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const navShortcuts = [
    { key: "home", icon: "home", label: "Home", route: "Home" },
    { key: "wishlist", icon: "heart", label: "Saved", route: "WishlistScreen" },
    { key: "cart", icon: "cart", label: "Cart", route: "Cart" },
    { key: "orders", icon: "box", label: "Orders", route: "Orders" },
    { key: "chat", icon: "chat", label: "Chat", route: "Chat" },
    { key: "profile", icon: "user", label: "Profile", route: "ProfileScreen" },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* TOP BAR: SEARCH + QUICK NAV */}
      <View
        style={[
          styles.topBarWrap,
          {
            backgroundColor: colors.surface,
            borderBottomColor: cardBorder,
          },
        ]}
      >
        <View style={styles.topBarInner}>
          <TouchableOpacity
            activeOpacity={0.85}
            style={[
              styles.searchBarBtn,
              {
                backgroundColor: colors.inputBg,
                borderColor: cardBorder,
              },
            ]}
            onPress={() => navigation.navigate("Search")}
          >
            <AppIcon name="search" size={16} color={colors.textSecondary} />
            <Text
              style={[styles.searchPlaceholder, { color: colors.textMuted }]}
              numberOfLines={1}
            >
              Search products, chargers, cases...
            </Text>
          </TouchableOpacity>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.shortcutRow}
          >
            {navShortcuts.map((nav) => (
              <TouchableOpacity
                key={nav.key}
                activeOpacity={0.8}
                style={[
                  styles.shortcutBtn,
                  {
                    backgroundColor: colors.surfaceAlt,
                    borderColor: cardBorder,
                  },
                ]}
                onPress={() => navigation.navigate(nav.route)}
              >
                <AppIcon name={nav.icon} size={16} color={colors.primary} />
                <Text
                  style={[styles.shortcutLabel, { color: colors.text }]}
                >
                  {nav.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>

      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Loading store catalog...
          </Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                loadDashboard(false);
              }}
              tintColor={colors.primary}
            />
          }
        >
          {errorMsg ? (
            <View
              style={[
                styles.errorBanner,
                {
                  backgroundColor: colors.dangerSoft,
                  borderColor: colors.danger,
                },
              ]}
            >
              <Text style={[styles.errorText, { color: colors.danger }]}>
                {errorMsg}
              </Text>
              <TouchableOpacity
                style={[styles.retryBtn, { backgroundColor: colors.primary }]}
                onPress={() => loadDashboard(true)}
              >
                <Text style={{ color: activeBtnText, fontWeight: "700" }}>
                  Retry
                </Text>
              </TouchableOpacity>
            </View>
          ) : null}

          {/* CATEGORIES */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Shop by Category
              </Text>
              <TouchableOpacity
                onPress={() =>
                  navigation.navigate("Products", { category: "All" })
                }
              >
                <Text style={[styles.seeAll, { color: colors.primary }]}>
                  View All →
                </Text>
              </TouchableOpacity>
            </View>

            {categories.length === 0 ? (
              <Text
                style={[styles.emptyHint, { color: colors.textSecondary }]}
              >
                No categories available yet.
              </Text>
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {categories.map((cat) => (
                  <TouchableOpacity
                    key={String(cat.id)}
                    activeOpacity={0.85}
                    style={[
                      styles.categoryCard,
                      {
                        backgroundColor: colors.surface,
                        borderColor: cardBorder,
                      },
                    ]}
                    onPress={() =>
                      navigation.navigate("Products", { category: cat.name })
                    }
                  >
                    <View
                      style={[
                        styles.catIconBox,
                        {
                          backgroundColor: colors.surfaceAlt,
                          borderColor: cardBorder,
                        },
                      ]}
                    >
                      <CategoryIcon
                        category={cat.name}
                        icon={cat.icon}
                        size={22}
                        color={colors.primary}
                      />
                    </View>
                    <Text
                      style={[styles.categoryName, { color: colors.text }]}
                      numberOfLines={1}
                    >
                      {cat.name}
                    </Text>
                    <Text
                      style={[
                        styles.categoryCount,
                        { color: colors.textSecondary },
                      ]}
                    >
                      {cat.productCount || 0} items
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
          </View>

          {/* ALL PRODUCTS */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                All Accessories ({products.length})
              </Text>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginBottom: 14 }}
            >
              {[
                { key: "newest", label: "Newest" },
                { key: "price-low", label: "MRP: Low to High" },
                { key: "price-high", label: "MRP: High to Low" },
              ].map((s) => {
                const active = sortBy === s.key;
                return (
                  <TouchableOpacity
                    key={s.key}
                    activeOpacity={0.85}
                    style={[
                      styles.sortPill,
                      {
                        backgroundColor: active
                          ? colors.primary
                          : colors.surface,
                        borderColor: active ? colors.primary : cardBorder,
                      },
                    ]}
                    onPress={() => setSortBy(s.key)}
                  >
                    <Text
                      style={[
                        styles.sortPillText,
                        {
                          color: active ? activeBtnText : colors.text,
                        },
                      ]}
                    >
                      {s.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {products.length === 0 ? (
              <View
                style={[
                  styles.emptyStoreBox,
                  {
                    backgroundColor: colors.surface,
                    borderColor: cardBorder,
                  },
                ]}
              >
                <View
                  style={[
                    styles.emptyIconBadge,
                    {
                      backgroundColor: colors.surfaceAlt,
                      borderColor: cardBorder,
                    },
                  ]}
                >
                  <AppIcon name="box" size={28} color={colors.primary} />
                </View>
                <Text
                  style={[styles.emptyStoreTitle, { color: colors.text }]}
                >
                  No products found
                </Text>
                <Text
                  style={[styles.emptyStoreSub, { color: colors.textSecondary }]}
                >
                  Pull down or tap retry once your catalog items are added.
                </Text>
              </View>
            ) : (
              <View style={styles.grid}>
                {products.map((item) => renderProductCard(item, false))}
              </View>
            )}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBarWrap: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderBottomWidth: 1.5,
  },
  topBarInner: {
    maxWidth: 960,
    width: "100%",
    alignSelf: "center",
    gap: 10,
  },
  searchBarBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  searchPlaceholder: { fontSize: 15, flex: 1 },
  shortcutRow: {
    flexDirection: "row",
    gap: 8,
    paddingRight: 6,
  },
  shortcutBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1.2,
  },
  shortcutLabel: { fontSize: 13, fontWeight: "700" },
  centerBox: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  loadingText: { marginTop: 12, fontSize: 15, fontWeight: "600" },
  scrollContent: {
    paddingBottom: 36,
    maxWidth: 960,
    width: "100%",
    alignSelf: "center",
  },
  errorBanner: {
    marginTop: 14,
    marginHorizontal: 14,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  errorText: { flex: 1, fontSize: 14, fontWeight: "700" },
  retryBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  section: { marginTop: 18, paddingHorizontal: 14 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 18, fontWeight: "700" },
  seeAll: { fontSize: 15, fontWeight: "700" },
  emptyHint: { fontSize: 15, fontStyle: "italic" },
  categoryCard: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 14,
    marginRight: 10,
    alignItems: "center",
    minWidth: 108,
    borderWidth: 1.5,
  },
  catIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  categoryName: {
    fontWeight: "700",
    fontSize: 14,
    marginTop: 8,
    maxWidth: 96,
  },
  categoryCount: { fontSize: 12, marginTop: 2 },
  sortPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1.2,
    marginRight: 8,
  },
  sortPillText: { fontSize: 14, fontWeight: "700" },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  card: {
    width: "48.5%",
    borderRadius: 14,
    marginBottom: 14,
    overflow: "hidden",
    borderWidth: 1.5,
  },
  horizontalCard: { width: 185, marginRight: 12 },
  imageBox: { width: "100%", height: 150, position: "relative" },
  cardImage: { width: "100%", height: "100%" },
  placeholderImg: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  stockPill: {
    position: "absolute",
    top: 8,
    left: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  stockPillText: { fontSize: 11, fontWeight: "700" },
  heartBtn: {
    position: "absolute",
    top: 8,
    right: 8,
    borderRadius: 16,
    borderWidth: 1,
    width: 32,
    height: 32,
    justifyContent: "center",
    alignItems: "center",
  },
  cardBody: { padding: 12 },
  brandText: {
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  productTitle: { fontSize: 15, fontWeight: "700", marginTop: 4, lineHeight: 20 },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
  },
  mrpText: { fontSize: 16, fontWeight: "700" },
  emptyStoreBox: {
    padding: 28,
    borderRadius: 16,
    borderWidth: 1.5,
    alignItems: "center",
    marginTop: 6,
  },
  emptyIconBadge: {
    width: 58,
    height: 58,
    borderRadius: 16,
    borderWidth: 1.2,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyStoreTitle: { fontSize: 18, fontWeight: "700", marginTop: 12 },
  emptyStoreSub: { fontSize: 14, marginTop: 4, textAlign: "center" },
});