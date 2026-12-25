import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { productService } from "../services/productService";
import { getImageUrl } from "../constants/api";
import AppIcon from "../src/components/AppIcon";
import { useAppTheme } from "../src/context/ThemeContext";
import { getHubTokens, HUB_THEME } from "../theme/hubTheme";

export default function ProductsScreen({ route, navigation }) {
  const { colors, isDark } = useAppTheme();
  const hub = getHubTokens(colors, isDark);

  const { category } = route.params || {};
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState("newest");

  useEffect(() => {
    fetchProducts();
  }, [category, sortBy]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const data = await productService.getAllProducts({
        category: category,
        sort: sortBy,
      });
      setProducts(Array.isArray(data) ? data : []);
      setLoading(false);
    } catch (err) {
      console.log(err);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: hub.pageBg }]}>
        <ActivityIndicator size="large" color={hub.ctaBg} />
      </View>
    );
  }

  const getStockBadge = (qty) => {
    const n = Number(qty ?? 0);
    if (n <= 0) {
      return {
        label: "Sold Out",
        bg: hub.dangerBg,
        color: hub.dangerText,
      };
    }
    return {
      label: "In Stock",
      bg: hub.accentSoft,
      color: hub.accentText,
    };
  };

  const ProductCard = ({ item }) => {
    const imgUri = item.image1 ? getImageUrl(item.image1) : null;
    const stock = getStockBadge(item.stockQty);
    const displayMrp = item.mrp ?? item.price ?? 0;

    return (
      <TouchableOpacity
        activeOpacity={0.85}
        style={[
          styles.productCard,
          {
            backgroundColor: hub.cardBg,
            borderColor: hub.borderColor,
          },
        ]}
        onPress={() =>
          navigation.navigate("ProductDetail", { productId: item.id })
        }
      >
        <View
          style={[styles.imageWrapper, { backgroundColor: hub.surfaceTint }]}
        >
          {imgUri ? (
            <Image
              source={{ uri: imgUri }}
              style={styles.productImage}
              resizeMode="contain"
            />
          ) : (
            <View style={styles.noImage}>
              <AppIcon
                name="smartphone"
                size={32}
                color={hub.textSecondary}
              />
            </View>
          )}
          <View style={[styles.stockPill, { backgroundColor: stock.bg }]}>
            <Text style={[styles.stockPillText, { color: stock.color }]}>
              {stock.label}
            </Text>
          </View>
        </View>

        <Text
          style={[styles.productName, { color: hub.textPrimary }]}
          numberOfLines={2}
        >
          {item.name}
        </Text>

        <View style={styles.priceRow}>
          <Text style={[styles.currentPrice, { color: hub.textPrimary }]}>
            ₹{displayMrp}
          </Text>
          <Text style={[styles.viewLink, { color: hub.accentText }]}>
            View &gt;
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: hub.pageBg }]}>
      {/* Header */}
      <View
        style={[
          styles.header,
          {
            backgroundColor: hub.pageBg,
            borderBottomColor: hub.borderColor,
          },
        ]}
      >
        <View style={styles.headerAccentRow}>
          <View style={[styles.roseBar, { backgroundColor: hub.accent }]} />
          <Text style={[styles.headerKicker, { color: hub.accentText }]}>
            CATALOG
          </Text>
        </View>
        <Text style={[styles.headerTitle, { color: hub.textPrimary }]}>
          {category || "All Products"}
        </Text>
        <Text style={[styles.headerSubtitle, { color: hub.textSecondary }]}>
          {products.length} products
        </Text>
      </View>

      {/* Sort Buttons */}
      <View
        style={[
          styles.sortContainer,
          {
            backgroundColor: hub.cardBg,
            borderBottomColor: hub.borderColor,
          },
        ]}
      >
        {[
          { key: "newest", label: "Newest" },
          { key: "price-low", label: "MRP: Low to High" },
          { key: "price-high", label: "MRP: High to Low" },
        ].map((option) => {
          const active = sortBy === option.key;
          return (
            <TouchableOpacity
              key={option.key}
              style={[
                styles.sortButton,
                {
                  backgroundColor: active ? hub.ctaBg : hub.surfaceTint,
                  borderColor: active ? hub.ctaBg : hub.borderColor,
                },
              ]}
              onPress={() => setSortBy(option.key)}
            >
              <Text
                style={[
                  styles.sortButtonText,
                  {
                    color: active ? hub.ctaText : hub.textPrimary,
                  },
                ]}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Products Grid */}
      {products.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View
            style={[
              styles.emptyCard,
              {
                backgroundColor: hub.cardBg,
                borderColor: hub.borderColor,
              },
            ]}
          >
            <AppIcon name="box" size={30} color={hub.accentText} />
            <Text style={[styles.emptyText, { color: hub.textPrimary }]}>
              No products found
            </Text>
          </View>
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => <ProductCard item={item} />}
          numColumns={2}
          columnWrapperStyle={styles.columnWrapper}
          contentContainerStyle={styles.contentContainer}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  headerAccentRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  roseBar: {
    width: 4,
    height: 14,
    borderRadius: 2,
  },
  headerKicker: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
  },
  headerTitle: { fontSize: 21, fontWeight: "800" },
  headerSubtitle: {
    fontSize: 13,
    marginTop: 3,
  },
  sortContainer: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
    borderBottomWidth: 1,
  },
  sortButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: HUB_THEME.radii.pill,
    borderWidth: 1,
  },
  sortButtonText: { fontSize: 13, fontWeight: "700" },
  productCard: {
    flex: 1,
    margin: 8,
    borderRadius: HUB_THEME.radii.card,
    overflow: "hidden",
    borderWidth: 1,
  },
  imageWrapper: {
    width: "100%",
    height: 155,
    position: "relative",
  },
  productImage: {
    width: "100%",
    height: "100%",
  },
  noImage: {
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
    paddingVertical: 3,
    borderRadius: HUB_THEME.radii.pill,
  },
  stockPillText: { fontSize: 10, fontWeight: "800" },
  productName: {
    fontSize: 14,
    fontWeight: "700",
    padding: 12,
    paddingBottom: 6,
    lineHeight: 19,
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
  currentPrice: { fontSize: 15, fontWeight: "800" },
  viewLink: { fontSize: 12, fontWeight: "700" },
  columnWrapper: {
    paddingHorizontal: 8,
    maxWidth: 1240,
    width: "100%",
    alignSelf: "center",
  },
  contentContainer: { paddingTop: 8, paddingBottom: 24 },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  emptyCard: {
    padding: 28,
    borderRadius: HUB_THEME.radii.card,
    borderWidth: 1,
    alignItems: "center",
    gap: 12,
  },
  emptyText: { fontSize: 17, fontWeight: "700" },
});