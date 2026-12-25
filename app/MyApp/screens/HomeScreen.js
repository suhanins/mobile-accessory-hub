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

const PALETTE = {
  charcoal: "#242224",
  surface: "#F7F3F5",
  border: "#E6DCE1",
  muted: "#6F686D",
  rose: "#C84B6B",
  roseSoft: "#F3DCE3",
  roseText: "#9E3B56",
};

export default function HomeScreen({ navigation }) {
  const { colors, isDark } = useAppTheme();
  const pageBg = isDark ? "#121113" : "#F6F2F4";
  const cardBg = isDark ? "#1C1A1D" : "#FFFFFF";
  const borderColor = isDark ? "#332E33" : PALETTE.border;
  const textPrimary = isDark ? "#F5F2F4" : PALETTE.charcoal;
  const textSecondary = isDark ? "#A9A1A7" : PALETTE.muted;

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [sortBy, setSortBy] = useState("newest");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const { wishlist, cart, addToWishlist, removeFromWishlist, loadWishlist } = useShop();

  const savedCount = Array.isArray(wishlist) ? wishlist.length : 0;
  const cartCount = Array.isArray(cart)
    ? cart.reduce((sum, entry) => sum + Number(entry.qty || entry.quantity || 1), 0)
    : 0;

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
        label: "Sold Out",
        bg: colors.dangerSoft,
        color: colors.danger,
      };
    }
    return {
      label: "In Stock",
      bg: PALETTE.roseSoft,
      color: PALETTE.roseText,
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
        activeOpacity={0.88}
        style={[
          styles.card,
          { backgroundColor: cardBg, borderColor },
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
            { backgroundColor: isDark ? "#151316" : "#EFE9EC" },
          ]}
        >
          {imgUri ? (
            <Image
              source={{ uri: imgUri }}
              style={styles.cardImage}
              resizeMode="contain"
            />
          ) : (
            <View style={styles.placeholderImg}>
              <AppIcon name="smartphone" size={30} color={textSecondary} />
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
              { backgroundColor: cardBg, borderColor },
            ]}
            onPress={() => toggleWishlist(item)}
          >
            <AppIcon
              name={liked ? "heart-filled" : "heart"}
              size={16}
              color={liked ? PALETTE.rose : textSecondary}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.cardBody}>
          <Text style={[styles.brandText, { color: textSecondary }]} numberOfLines={1}>
            {item.brand || item.category || "Accessory"}
          </Text>
          <Text style={[styles.productTitle, { color: textPrimary }]} numberOfLines={2}>
            {item.name}
          </Text>
          <View style={styles.priceRow}>
            <Text style={[styles.mrpText, { color: textPrimary }]}>
              ₹{displayMrp}
            </Text>
            <Text style={[styles.viewLink, { color: PALETTE.roseText }]}>
              View &gt;
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const bottomTabs = [
    { key: "home", icon: "home", label: "Home", route: "Home", active: true },
    { key: "orders", icon: "box", label: "Orders", route: "Orders", active: false },
    { key: "support", icon: "chat", label: "Support", route: "Chat", active: false },
    { key: "profile", icon: "user", label: "Account", route: "ProfileScreen", active: false },
  ];

  return (
    <View style={[styles.container, { backgroundColor: pageBg }]}>
      {/* TOP BAR: BRAND LEFT, SAVED + BAG TOP-RIGHT, SEARCH BELOW */}
      <View
        style={[
          styles.topBarWrap,
          { backgroundColor: pageBg, borderBottomColor: borderColor },
        ]}
      >
        <View style={styles.topBarInner}>
          <View style={styles.headerRow}>
            <View style={styles.brandRow}>
              <View style={styles.roseBar} />
              <Text style={[styles.brandTitle, { color: textPrimary }]}>
                MOBILE ACCESSORY HUB
              </Text>
            </View>

            <View style={styles.rightIcons}>
              <TouchableOpacity
                activeOpacity={0.85}
                style={styles.topIconBtn}
                onPress={() => navigation.navigate("WishlistScreen")}
              >
                <AppIcon name="heart" size={20} color={textPrimary} />
                {savedCount > 0 ? (
                  <View style={styles.countBadge}>
                    <Text style={styles.countBadgeText}>{savedCount}</Text>
                  </View>
                ) : null}
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.85}
                style={styles.topIconBtn}
                onPress={() => navigation.navigate("Cart")}
              >
                <AppIcon name="cart" size={20} color={textPrimary} />
                {cartCount > 0 ? (
                  <View style={styles.countBadge}>
                    <Text style={styles.countBadgeText}>{cartCount}</Text>
                  </View>
                ) : null}
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            activeOpacity={0.85}
            style={[
              styles.searchBarBtn,
              { backgroundColor: isDark ? "#232024" : "#EAE4E8", borderColor },
            ]}
            onPress={() => navigation.navigate("Search")}
          >
            <AppIcon name="search" size={16} color={textSecondary} />
            <Text style={[styles.searchPlaceholder, { color: textSecondary }]} numberOfLines={1}>
              Search cases, chargers, earbuds, cables...
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={PALETTE.charcoal} />
          <Text style={[styles.loadingText, { color: textSecondary }]}>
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
              tintColor={PALETTE.rose}
            />
          }
        >
          {/* HERO BANNER */}
          <View style={styles.heroBanner}>
            <View style={styles.heroLeft}>
              <View style={styles.heroBadge}>
                <Text style={styles.heroBadgeText}>NEW SEASON DROP</Text>
              </View>
              <Text style={styles.heroTitle}>Fresh Season Sale</Text>
              <TouchableOpacity
                onPress={() => navigation.navigate("Products", { category: "All" })}
              >
                <Text style={styles.heroLink}>SHOP COLLECTION &gt;</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.heroSignalBox}>
              <AppIcon name="wifi" size={24} color="#E6DCE1" />
            </View>
          </View>

          {errorMsg ? (
            <View
              style={[
                styles.errorBanner,
                { backgroundColor: colors.dangerSoft, borderColor: colors.danger },
              ]}
            >
              <Text style={[styles.errorText, { color: colors.danger }]}>
                {errorMsg}
              </Text>
              <TouchableOpacity
                style={styles.retryBtn}
                onPress={() => loadDashboard(true)}
              >
                <Text style={styles.retryText}>Retry</Text>
              </TouchableOpacity>
            </View>
          ) : null}

          {/* SHOP BY CATEGORY */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View>
                <Text style={[styles.sectionKicker, { color: PALETTE.roseText }]}>
                  BROWSE EDITS
                </Text>
                <Text style={[styles.sectionTitle, { color: textPrimary }]}>
                  Shop by Category
                </Text>
              </View>
              <TouchableOpacity
                style={styles.viewAllChip}
                onPress={() => navigation.navigate("Products", { category: "All" })}
              >
                <Text style={styles.viewAllText}>VIEW ALL &gt;</Text>
              </TouchableOpacity>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {categories.map((cat) => (
                <TouchableOpacity
                  key={String(cat.id)}
                  style={styles.categoryItem}
                  onPress={() =>
                    navigation.navigate("Products", { category: cat.name })
                  }
                >
                  <View
                    style={[
                      styles.catCircle,
                      {
                        backgroundColor: isDark ? "#262126" : "#EADFE4",
                        borderColor,
                      },
                    ]}
                  >
                    <CategoryIcon
                      category={cat.name}
                      icon={cat.icon}
                      size={22}
                      color={textPrimary}
                    />
                  </View>
                  <Text
                    style={[styles.categoryName, { color: textPrimary }]}
                    numberOfLines={1}
                  >
                    {cat.name}
                  </Text>
                  <Text style={[styles.categoryCount, { color: textSecondary }]}>
                    {cat.productCount || 0} items
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* ALL ACCESSORIES */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View>
                <Text style={[styles.sectionKicker, { color: PALETTE.roseText }]}>
                  TRENDING NOW
                </Text>
                <Text style={[styles.sectionTitle, { color: textPrimary }]}>
                  All Accessories ({products.length})
                </Text>
              </View>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
              {[
                { key: "newest", label: "Newest" },
                { key: "price-low", label: "MRP: Low to High" },
                { key: "price-high", label: "MRP: High to Low" },
              ].map((s) => {
                const active = sortBy === s.key;
                return (
                  <TouchableOpacity
                    key={s.key}
                    style={[
                      styles.sortPill,
                      {
                        backgroundColor: active ? PALETTE.charcoal : cardBg,
                        borderColor: active ? PALETTE.charcoal : borderColor,
                      },
                    ]}
                    onPress={() => setSortBy(s.key)}
                  >
                    <Text
                      style={[
                        styles.sortPillText,
                        { color: active ? "#FFFFFF" : textPrimary },
                      ]}
                    >
                      {s.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <View style={styles.grid}>
              {products.map((item) => renderProductCard(item, false))}
            </View>
          </View>
        </ScrollView>
      )}

      {/* FIXED BOTTOM BAR: HOME, ORDERS, SUPPORT, ACCOUNT */}
      <View
        style={[
          styles.bottomBar,
          { backgroundColor: pageBg, borderTopColor: borderColor },
        ]}
      >
        <View style={styles.bottomBarInner}>
          {bottomTabs.map((tab) => (
            <TouchableOpacity
              key={tab.key}
              style={styles.bottomTab}
              onPress={() => navigation.navigate(tab.route)}
            >
              <AppIcon
                name={tab.icon}
                size={19}
                color={tab.active ? textPrimary : textSecondary}
              />
              <Text
                style={[
                  styles.bottomLabel,
                  {
                    color: tab.active ? textPrimary : textSecondary,
                    fontWeight: tab.active ? "700" : "500",
                  },
                ]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBarWrap: {
    paddingTop: 14,
    paddingBottom: 12,
    paddingHorizontal: 18,
    borderBottomWidth: 1,
  },
  topBarInner: {
    maxWidth: 1240,
    width: "100%",
    alignSelf: "center",
    gap: 12,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  roseBar: { width: 4, height: 18, borderRadius: 2, backgroundColor: PALETTE.rose },
  brandTitle: { fontSize: 15, fontWeight: "800", letterSpacing: 1 },
  rightIcons: { flexDirection: "row", alignItems: "center", gap: 16 },
  topIconBtn: { position: "relative", padding: 4 },
  countBadge: {
    position: "absolute",
    top: -4,
    right: -6,
    minWidth: 17,
    height: 17,
    borderRadius: 8.5,
    backgroundColor: PALETTE.rose,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 4,
  },
  countBadgeText: { color: "#FFFFFF", fontSize: 10, fontWeight: "800" },
  searchBarBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 8,
    borderWidth: 1,
  },
  searchPlaceholder: { fontSize: 14, flex: 1 },
  centerBox: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24 },
  loadingText: { marginTop: 10, fontSize: 14 },
  scrollContent: {
    paddingBottom: 92,
    maxWidth: 1240,
    width: "100%",
    alignSelf: "center",
  },
  heroBanner: {
    marginTop: 16,
    marginHorizontal: 18,
    borderRadius: 8,
    paddingVertical: 26,
    paddingHorizontal: 28,
    backgroundColor: PALETTE.charcoal,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  heroLeft: { gap: 8 },
  heroBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#6E2333",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 4,
  },
  heroBadgeText: { color: "#F4B8C4", fontSize: 10, fontWeight: "800", letterSpacing: 0.7 },
  heroTitle: { color: "#FFFFFF", fontSize: 28, fontWeight: "700" },
  heroLink: { color: "#D6CFD4", fontSize: 12, fontWeight: "700", letterSpacing: 0.8 },
  heroSignalBox: {
    width: 48,
    height: 44,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#575257",
    justifyContent: "center",
    alignItems: "center",
  },
  errorBanner: {
    marginTop: 14,
    marginHorizontal: 18,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  errorText: { flex: 1, fontSize: 13, fontWeight: "700" },
  retryBtn: { backgroundColor: PALETTE.charcoal, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 6 },
  retryText: { color: "#FFFFFF", fontWeight: "700", fontSize: 12 },
  section: { marginTop: 22, paddingHorizontal: 18 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  sectionKicker: { fontSize: 10, fontWeight: "800", letterSpacing: 1 },
  sectionTitle: { fontSize: 20, fontWeight: "800" },
  viewAllChip: {
    backgroundColor: PALETTE.roseSoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  viewAllText: { color: PALETTE.roseText, fontSize: 11, fontWeight: "800", letterSpacing: 0.5 },
  categoryItem: { alignItems: "center", marginRight: 28, width: 76 },
  catCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  categoryName: { fontSize: 12, fontWeight: "700", marginTop: 8 },
  categoryCount: { fontSize: 11 },
  sortPill: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999, borderWidth: 1, marginRight: 8 },
  sortPillText: { fontSize: 13, fontWeight: "700" },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  card: { width: "48.5%", borderRadius: 10, borderWidth: 1, marginBottom: 14, overflow: "hidden" },
  horizontalCard: { width: 185, marginRight: 12 },
  imageBox: { width: "100%", height: 152, position: "relative" },
  cardImage: { width: "100%", height: "100%" },
  placeholderImg: { width: "100%", height: "100%", justifyContent: "center", alignItems: "center" },
  stockPill: { position: "absolute", top: 8, left: 8, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  stockPillText: { fontSize: 10, fontWeight: "800" },
  heartBtn: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  cardBody: { padding: 12 },
  brandText: { fontSize: 11, fontWeight: "700", textTransform: "uppercase" },
  productTitle: { fontSize: 14, fontWeight: "700", marginTop: 4 },
  priceRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 10 },
  mrpText: { fontSize: 15, fontWeight: "800" },
  viewLink: { fontSize: 12, fontWeight: "700" },
  bottomBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    borderTopWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 18,
  },
  bottomBarInner: {
    maxWidth: 1240,
    width: "100%",
    alignSelf: "center",
    flexDirection: "row",
    justifyContent: "space-around",
  },
  bottomTab: { alignItems: "center", gap: 4 },
  bottomLabel: { fontSize: 12 },
});