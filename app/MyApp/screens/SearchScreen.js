import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { productService } from "../services/productService";
import { getImageUrl } from "../constants/api";
import AppIcon from "../src/components/AppIcon";
import { useAppTheme } from "../src/context/ThemeContext";

export default function SearchScreen({ navigation }) {
  const { colors, isDark } = useAppTheme();
  const cardBorder = isDark ? "#0284C7" : colors.border;

  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (text) => {
    setQuery(text);
    if (!text.trim()) {
      setResults([]);
      setSearched(false);
      return;
    }
    try {
      setLoading(true);
      setSearched(true);
      const data = await productService.searchProducts(text.trim());
      setResults(Array.isArray(data) ? data : []);
    } catch (e) {
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.searchBox,
          {
            backgroundColor: colors.surface,
            borderBottomColor: cardBorder,
          },
        ]}
      >
        <View
          style={[
            styles.inputWrap,
            {
              backgroundColor: colors.inputBg,
              borderColor: cardBorder,
            },
          ]}
        >
          <AppIcon
            name="search"
            size={18}
            color={colors.textMuted}
            style={{ marginRight: 10 }}
          />
          <TextInput
            style={[styles.input, { color: colors.text }]}
            autoFocus
            placeholder="Search product, brand, category, or phone model..."
            placeholderTextColor={colors.textMuted}
            value={query}
            onChangeText={handleSearch}
          />
          {query.length > 0 && (
            <TouchableOpacity
              onPress={() => handleSearch("")}
              style={styles.clearBtn}
            >
              <Text style={{ fontWeight: "700", color: colors.textSecondary, fontSize: 15 }}>
                ✕
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : !searched ? (
        <View style={styles.center}>
          <View
            style={[
              styles.hintCard,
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
              <AppIcon name="search" size={28} color={colors.primary} />
            </View>
            <Text style={[styles.hintTitle, { color: colors.text }]}>
              Search Catalog
            </Text>
            <Text style={[styles.hint, { color: colors.textSecondary }]}>
              Type a product name, category, or phone model (e.g. iPhone 15)
            </Text>
          </View>
        </View>
      ) : results.length === 0 ? (
        <View style={styles.center}>
          <View
            style={[
              styles.hintCard,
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
              <AppIcon name="box" size={28} color={colors.textMuted} />
            </View>
            <Text style={[styles.hintTitle, { color: colors.text }]}>
              No Results
            </Text>
            <Text style={[styles.hint, { color: colors.textSecondary }]}>
              No matching accessories found for "{query}"
            </Text>
          </View>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Text style={[styles.countText, { color: colors.textSecondary }]}>
            Found {results.length} result(s)
          </Text>
          {results.map((item) => {
            const imgUri = item.image1 ? getImageUrl(item.image1) : null;
            return (
              <TouchableOpacity
                key={item.id}
                activeOpacity={0.85}
                style={[
                  styles.resultRow,
                  {
                    backgroundColor: colors.surface,
                    borderColor: cardBorder,
                  },
                ]}
                onPress={() =>
                  navigation.navigate("ProductDetail", {
                    productId: item.id,
                    product: item,
                  })
                }
              >
                {imgUri ? (
                  <Image
                    source={{ uri: imgUri }}
                    style={[
                      styles.thumb,
                      { backgroundColor: colors.surfaceAlt },
                    ]}
                    resizeMode="contain"
                  />
                ) : (
                  <View
                    style={[
                      styles.thumb,
                      styles.noThumb,
                      {
                        backgroundColor: colors.surfaceAlt,
                        borderColor: cardBorder,
                      },
                    ]}
                  >
                    <AppIcon
                      name="smartphone"
                      size={24}
                      color={colors.textMuted}
                    />
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <Text
                    style={[styles.name, { color: colors.text }]}
                    numberOfLines={2}
                  >
                    {item.name}
                  </Text>
                  <Text style={[styles.meta, { color: colors.textSecondary }]}>
                    {item.category}
                  </Text>
                  <Text style={[styles.mrp, { color: colors.primary }]}>
                    MRP: ₹{item.mrp ?? item.price}
                  </Text>
                </View>
                <AppIcon
                  name="chevron-right"
                  size={20}
                  color={colors.textMuted}
                />
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  searchBox: {
    padding: 12,
    borderBottomWidth: 1.5,
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    maxWidth: 680,
    width: "100%",
    alignSelf: "center",
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
    outlineStyle: "none",
  },
  clearBtn: { paddingHorizontal: 8, paddingVertical: 6 },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  hintCard: {
    width: "100%",
    maxWidth: 400,
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 28,
    alignItems: "center",
  },
  iconBadge: {
    width: 58,
    height: 58,
    borderRadius: 16,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 14,
  },
  hintTitle: {
    fontSize: 19,
    fontWeight: "700",
    marginBottom: 6,
  },
  hint: {
    fontSize: 15,
    textAlign: "center",
    lineHeight: 22,
  },
  scrollContent: {
    padding: 16,
    maxWidth: 680,
    width: "100%",
    alignSelf: "center",
  },
  countText: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 12,
  },
  resultRow: {
    flexDirection: "row",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    marginBottom: 12,
    gap: 14,
    alignItems: "center",
  },
  thumb: {
    width: 68,
    height: 68,
    borderRadius: 10,
  },
  noThumb: {
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
  },
  name: { fontSize: 16, fontWeight: "700", lineHeight: 22 },
  meta: { fontSize: 13, marginTop: 3 },
  mrp: { fontSize: 16, fontWeight: "700", marginTop: 4 },
});