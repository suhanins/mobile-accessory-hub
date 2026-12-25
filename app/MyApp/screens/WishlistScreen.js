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
import { getHubTokens, HUB_THEME } from "../theme/hubTheme";

export default function WishlistScreen({ navigation }) {
  const { colors, isDark } = useAppTheme();
  const hub = getHubTokens(colors, isDark);

  const { wishlist, loadWishlist, removeFromWishlist } = useShop();

  useEffect(() => {
    loadWishlist();
    const unsub = navigation.addListener("focus", loadWishlist);
    return unsub;
  }, [navigation]);

  if (wishlist.length === 0) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: hub.pageBg }]}>
        <View
          style={[
            styles.emptyCard,
            {
              backgroundColor: hub.cardBg,
              borderColor: hub.borderColor,
            },
          ]}
        >
          <View
            style={[
              styles.emptyIconBox,
              {
                backgroundColor: hub.accentSoft,
                borderColor: hub.borderColor,
              },
            ]}
          >
            <AppIcon name="heart" size={30} color={hub.accent} />
          </View>
          <Text style={[styles.emptyTitle, { color: hub.textPrimary }]}>
            Your Wishlist is Empty
          </Text>
          <Text style={[styles.emptySub, { color: hub.textSecondary }]}>
            Tap the heart on any product to save it here
          </Text>
        </View>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: hub.pageBg }]}
      contentContainerStyle={styles.scrollContent}
    >
      <View style={styles.headerRow}>
        <View style={[styles.roseBar, { backgroundColor: hub.accent }]} />
        <Text style={[styles.header, { color: hub.accentText }]}>
          {wishlist.length} item(s) saved
        </Text>
      </View>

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
                backgroundColor: hub.cardBg,
                borderColor: hub.borderColor,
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
                  backgroundColor: hub.surfaceTint,
                  borderColor: hub.borderColor,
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
                    color={hub.textSecondary}
                  />
                </View>
              )}
            </View>

            <View style={styles.itemInfo}>
              <Text
                style={[styles.itemName, { color: hub.textPrimary }]}
                numberOfLines={2}
              >
                {item.name}
              </Text>
              <Text style={[styles.itemPrice, { color: hub.textPrimary }]}>
                ₹{item.mrp ?? item.price}
              </Text>
              <TouchableOpacity
                style={[
                  styles.removeBtn,
                  {
                    backgroundColor: hub.dangerBg,
                    borderColor: hub.dangerText,
                  },
                ]}
                onPress={() => removeFromWishlist(pid)}
              >
                <Text style={[styles.removeText, { color: hub.dangerText }]}>
                  Remove
                </Text>
              </TouchableOpacity>
            </View>

            <AppIcon
              name="chevron-right"
              size={20}
              color={hub.accentText}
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
    borderRadius: HUB_THEME.radii.card,
    borderWidth: 1,
    padding: 28,
    alignItems: "center",
  },
  emptyIconBox: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "800",
    marginTop: 14,
  },
  emptySub: {
    fontSize: 15,
    marginTop: 6,
    textAlign: "center",
    lineHeight: 22,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 10,
  },
  roseBar: {
    width: 4,
    height: 14,
    borderRadius: 2,
  },
  header: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  itemCard: {
    flexDirection: "row",
    marginHorizontal: 14,
    marginBottom: 12,
    borderRadius: HUB_THEME.radii.card,
    padding: 14,
    gap: 14,
    alignItems: "center",
    borderWidth: 1,
  },
  imageBox: {
    width: 74,
    height: 74,
    borderRadius: HUB_THEME.radii.input,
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
    fontWeight: "800",
    marginTop: 4,
  },
  removeBtn: {
    marginTop: 8,
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: HUB_THEME.radii.input,
    borderWidth: 1,
  },
  removeText: { fontSize: 12, fontWeight: "700" },
});