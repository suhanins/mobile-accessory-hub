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

export default function ProductsScreen({ route, navigation }) {
  const { colors, isDark } = useAppTheme();
  const cardBorder = isDark ? "#0284C7" : colors.border;
  const activeBtnText = isDark ? "#0B1120" : "#FFFFFF";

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
      <View
        style={[styles.centerContainer, { backgroundColor: colors.background }]}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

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
            backgroundColor: colors.surface,
            borderColor: cardBorder,
          },
        ]}
        onPress={() =>
          navigation.navigate("ProductDetail", { productId: item.id })
        }
      >
        <View
          style={[styles.imageWrapper, { backgroundColor: colors.surfaceAlt }]}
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
                color={colors.textMuted}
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
          style={[styles.productName, { color: colors.text }]}
          numberOfLines={2}
        >
          {item.name}
        </Text>

        <View style={styles.priceRow}>
          <Text style={[styles.currentPrice, { color: colors.primary }]}>
            MRP: ₹{displayMrp}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.surface,
            borderBottomColor: cardBorder,
          },
        ]}
      >
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          {category || "All Products"}
        </Text>
        <Text
          style={[styles.headerSubtitle, { color: colors.textSecondary }]}
        >
          {products.length} products
        </Text>
      </View>

      {/* Sort Buttons */}
      <View
        style={[
          styles.sortContainer,
          {
            backgroundColor: colors.surface,
            borderBottomColor: cardBorder,
          },
        ]}
      >
        {[
          { key: "newest", label: "Newest" },
          { key: "price-low", label: "Low Price" },
          { key: "price-high", label: "High Price" },
        ].map((option) => {
          const active = sortBy === option.key;
          return (
            <TouchableOpacity
              key={option.key}
              style={[
                styles.sortButton,
                {
                  backgroundColor: active
                    ? colors.primary
                    : colors.surfaceAlt,
                  borderColor: active ? colors.primary : cardBorder,
                },
              ]}
              onPress={() => setSortBy(option.key)}
            >
              <Text
                style={[
                  styles.sortButtonText,
                  {
                    color: active ? activeBtnText : colors.text,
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
                backgroundColor: colors.surface,
                borderColor: cardBorder,
              },
            ]}
          >
            <AppIcon name="box" size={30} color={colors.primary} />
            <Text style={[styles.emptyText, { color: colors.text }]}>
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
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1.5,
  },
  headerTitle: { fontSize: 21, fontWeight: "700" },
  headerSubtitle: {
    fontSize: 13,
    marginTop: 4,
  },
  sortContainer: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
    borderBottomWidth: 1.5,
  },
  sortButton: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1.2,
  },
  sortButtonText: { fontSize: 14, fontWeight: "700" },
  productCard: {
    flex: 1,
    margin: 8,
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 1.5,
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
    borderRadius: 6,
  },
  stockPillText: { fontSize: 10, fontWeight: "700" },
  productName: {
    fontSize: 15,
    fontWeight: "700",
    padding: 12,
    paddingBottom: 6,
    lineHeight: 20,
  },
  priceRow: {
    flexDirection: "row",
    paddingHorizontal: 12,
    paddingBottom: 12,
    alignItems: "center",
  },
  currentPrice: { fontSize: 15, fontWeight: "700" },
  columnWrapper: {
    paddingHorizontal: 8,
    maxWidth: 680,
    width: "100%",
    alignSelf: "center",
  },
  contentContainer: { paddingTop: 6, paddingBottom: 24 },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  emptyCard: {
    padding: 28,
    borderRadius: 16,
    borderWidth: 1.5,
    alignItems: "center",
    gap: 12,
  },
  emptyText: { fontSize: 17, fontWeight: "700" },
});