import React, { useEffect } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { useShop } from "../src/context/ShopContext";
import { getImageUrl } from "../constants/api";
import AppIcon from "../src/components/AppIcon";
import { useAppTheme } from "../src/context/ThemeContext";

export default function WishlistScreen({ navigation }) {
  const { colors, isDark } = useAppTheme();
  const cardBorder = isDark ? "#0284C7" : colors.border;

  const { wishlist, loadWishlist, removeFromWishlist } = useShop();

  useEffect(() => {
    loadWishlist();
    const unsub = navigation.addListener("focus", loadWishlist);
    return unsub;
  }, [navigation]);

  if (wishlist.length === 0) {
    return (
      <View
        style={[styles.centerContainer, { backgroundColor: colors.background }]}
      >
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
            <AppIcon name="heart" size={30} color={colors.primary} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.text }]}>
            Your Wishlist is Empty
          </Text>
          <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
            Tap the heart on any product to save it here
          </Text>
        </View>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.scrollContent}
    >
      <Text style={[styles.header, { color: colors.textSecondary }]}>
        {wishlist.length} item(s) saved
      </Text>

      {wishlist.map((item) => {
        const pid = item.productId || item.id;
        const imgUri = item.image1 ? getImageUrl(item.image1) : null;
        return (
          <TouchableOpacity
            key={pid}
            activeOpacity={0.85}
            style={[
              styles.itemCard,
              {
                backgroundColor: colors.surface,
                borderColor: cardBorder,
              },
            ]}
            onPress={() =>
              navigation.navigate("ProductDetail", {
                productId: pid,
                product: item,
              })
            }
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

            <View style={styles.itemInfo}>
              <Text
                style={[styles.itemName, { color: colors.text }]}
                numberOfLines={2}
              >
                {item.name}
              </Text>
              <Text style={[styles.itemPrice, { color: colors.primary }]}>
                MRP: ₹{item.mrp ?? item.price}
              </Text>
              <TouchableOpacity
                style={[
                  styles.removeBtn,
                  {
                    backgroundColor: colors.dangerSoft,
                    borderColor: colors.danger,
                  },
                ]}
                onPress={() => removeFromWishlist(pid)}
              >
                <Text style={[styles.removeText, { color: colors.danger }]}>
                  Remove
                </Text>
              </TouchableOpacity>
            </View>

            <AppIcon
              name="chevron-right"
              size={20}
              color={colors.textMuted}
            />
          </TouchableOpacity>
        );
      })}

      <View style={{ height: 30 }} />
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
  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginTop: 14,
  },
  emptySub: {
    fontSize: 15,
    marginTop: 6,
    textAlign: "center",
    lineHeight: 22,
  },
  header: {
    fontSize: 15,
    fontWeight: "700",
    padding: 16,
  },
  itemCard: {
    flexDirection: "row",
    marginHorizontal: 14,
    marginBottom: 12,
    borderRadius: 14,
    padding: 14,
    gap: 14,
    alignItems: "center",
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
  noImage: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  itemInfo: { flex: 1 },
  itemName: { fontSize: 16, fontWeight: "700", lineHeight: 22 },
  itemPrice: {
    fontSize: 15,
    fontWeight: "700",
    marginTop: 4,
  },
  removeBtn: {
    marginTop: 8,
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  removeText: { fontSize: 12, fontWeight: "700" },
});