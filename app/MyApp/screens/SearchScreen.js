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
import { getHubTokens, HUB_THEME } from "../theme/hubTheme";

export default function SearchScreen({ navigation }) {
  const { colors, isDark } = useAppTheme();
  const hub = getHubTokens(colors, isDark);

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
    <View style={[styles.container, { backgroundColor: hub.pageBg }]}>
      <View
        style={[
          styles.searchBox,
          {
            backgroundColor: hub.pageBg,
            borderBottomColor: hub.borderColor,
          },
        ]}
      >
        <View
          style={[
            styles.inputWrap,
            {
              backgroundColor: hub.inputBg,
              borderColor: hub.borderColor,
            },
          ]}
        >
          <AppIcon
            name="search"
            size={18}
            color={hub.accentText}
            style={{ marginRight: 10 }}
          />
          <TextInput
            style={[styles.input, { color: hub.textPrimary }]}
            autoFocus
            placeholder="Search product, brand, category, or phone model..."
            placeholderTextColor={hub.textSecondary}
            value={query}
            onChangeText={handleSearch}
          />
          {query.length > 0 && (
            <TouchableOpacity
              onPress={() => handleSearch("")}
              style={styles.clearBtn}
            >
              <Text
                style={{
                  fontWeight: "700",
                  color: hub.textSecondary,
                  fontSize: 15,
                }}
              >
                ✕
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={hub.ctaBg} />
        </View>
      ) : !searched ? (
        <View style={styles.center}>
          <View
            style={[
              styles.hintCard,
              {
                backgroundColor: hub.cardBg,
                borderColor: hub.borderColor,
              },
            ]}
          >
            <View
              style={[
                styles.iconBadge,
                {
                  backgroundColor: hub.accentSoft,
                  borderColor: hub.borderColor,
                },
              ]}
            >
              <AppIcon name="search" size={28} color={hub.accentText} />
            </View>
            <Text style={[styles.hintTitle, { color: hub.textPrimary }]}>
              Search Catalog
            </Text>
            <Text style={[styles.hint, { color: hub.textSecondary }]}>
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
                backgroundColor: hub.cardBg,
                borderColor: hub.borderColor,
              },
            ]}
          >
            <View
              style={[
                styles.iconBadge,
                {
                  backgroundColor: hub.surfaceTint,
                  borderColor: hub.borderColor,
                },
              ]}
            >
              <AppIcon name="box" size={28} color={hub.textSecondary} />
            </View>
            <Text style={[styles.hintTitle, { color: hub.textPrimary }]}>
              No Results
            </Text>
            <Text style={[styles.hint, { color: hub.textSecondary }]}>
              No matching accessories found for "{query}"
            </Text>
          </View>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Text style={[styles.countText, { color: hub.accentText }]}>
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
                    backgroundColor: hub.cardBg,
                    borderColor: hub.borderColor,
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
                      { backgroundColor: hub.surfaceTint },
                    ]}
                    resizeMode="contain"
                  />
                ) : (
                  <View
                    style={[
                      styles.thumb,
                      styles.noThumb,
                      {
                        backgroundColor: hub.surfaceTint,
                        borderColor: hub.borderColor,
                      },
                    ]}
                  >
                    <AppIcon
                      name="smartphone"
                      size={24}
                      color={hub.textSecondary}
                    />
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <Text
                    style={[styles.name, { color: hub.textPrimary }]}
                    numberOfLines={2}
                  >
                    {item.name}
                  </Text>
                  <Text style={[styles.meta, { color: hub.textSecondary }]}>
                    {item.category}
                  </Text>
                  <Text style={[styles.mrp, { color: hub.textPrimary }]}>
                    ₹{item.mrp ?? item.price}
                  </Text>
                </View>
                <AppIcon
                  name="chevron-right"
                  size={20}
                  color={hub.accentText}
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
    padding: 14,
    borderBottomWidth: 1,
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    maxWidth: 680,
    width: "100%",
    alignSelf: "center",
    paddingHorizontal: 14,
    borderRadius: HUB_THEME.radii.input,
    borderWidth: 1,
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
    borderRadius: HUB_THEME.radii.card,
    borderWidth: 1,
    padding: 28,
    alignItems: "center",
  },
  iconBadge: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 14,
  },
  hintTitle: {
    fontSize: 19,
    fontWeight: "800",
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
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.6,
    textTransform: "uppercase",
    marginBottom: 12,
  },
  resultRow: {
    flexDirection: "row",
    padding: 14,
    borderRadius: HUB_THEME.radii.card,
    borderWidth: 1,
    marginBottom: 12,
    gap: 14,
    alignItems: "center",
  },
  thumb: {
    width: 68,
    height: 68,
    borderRadius: HUB_THEME.radii.input,
  },
  noThumb: {
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
  },
  name: { fontSize: 16, fontWeight: "700", lineHeight: 22 },
  meta: { fontSize: 13, marginTop: 3 },
  mrp: { fontSize: 16, fontWeight: "800", marginTop: 4 },
});