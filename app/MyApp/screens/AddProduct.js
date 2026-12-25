import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Switch,
  TouchableOpacity,
  ScrollView,
  Alert,
  Platform,
  StyleSheet,
} from "react-native";
import { productService } from "../services/productService";
import { useAppTheme } from "../src/context/ThemeContext";
import { getHubTokens, HUB_THEME } from "../theme/hubTheme";

const notify = (msg) =>
  Platform.OS === "web" ? window.alert(msg) : Alert.alert(msg);
const errMsg = (e) =>
  typeof e.response?.data === "string"
    ? e.response.data
    : e.response?.data
    ? JSON.stringify(e.response.data)
    : e.message;

function Field({
  label,
  value,
  onChange,
  keyboard = "default",
  multiline = false,
  placeholder = "",
  hub,
}) {
  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: hub.textSecondary }]}>{label}</Text>
      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: hub.inputBg,
            borderColor: hub.borderColor,
            color: hub.textPrimary,
          },
          multiline && { height: 90, textAlignVertical: "top" },
        ]}
        value={value}
        onChangeText={onChange}
        keyboardType={keyboard}
        multiline={multiline}
        placeholder={placeholder}
        placeholderTextColor={hub.textSecondary}
      />
    </View>
  );
}

function Toggle({ label, value, onChange, hub }) {
  return (
    <View
      style={[
        styles.toggleRow,
        {
          backgroundColor: hub.surfaceTint,
          borderColor: hub.borderColor,
        },
      ]}
    >
      <Text style={[styles.toggleLabel, { color: hub.textPrimary }]}>{label}</Text>
      <Switch
        value={!!value}
        onValueChange={onChange}
        trackColor={{ false: hub.borderColor, true: hub.accent }}
        thumbColor="#FFFFFF"
      />
    </View>
  );
}

export default function AddProduct({ navigation, route }) {
  const { colors, isDark } = useAppTheme();
  const hub = getHubTokens(colors, isDark);

  const editing = route?.params?.edit || null;

  const [form, setForm] = useState({
    name: editing?.name ?? "",
    category: editing?.category ?? "",
    brand: editing?.brand ?? "",
    description: editing?.description ?? "",
    price: editing?.price != null ? String(editing.price) : "",
    mrp: editing?.mrp != null ? String(editing.mrp) : "",
    discount: editing?.discount != null ? String(editing.discount) : "",
    stockQty: editing?.stockQty != null ? String(editing.stockQty) : "",
    image1: editing?.image1 ?? "",
    inStock: editing?.inStock ?? true,
  });
  const [saving, setSaving] = useState(false);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const save = async () => {
    if (!form.name.trim() || !form.price.trim()) {
      notify("Name and Price are required");
      return;
    }
    const price = Number(form.price);
    const mrp = form.mrp.trim() ? Number(form.mrp) : price;
    const discount = form.discount.trim()
      ? Number(form.discount)
      : mrp > price
      ? Math.round(((mrp - price) / mrp) * 100)
      : 0;

    const payload = {
      ...(editing || {}),
      name: form.name.trim(),
      category: form.category.trim(),
      brand: form.brand.trim(),
      description: form.description.trim(),
      price,
      mrp,
      discount,
      stockQty: form.stockQty.trim() ? Number(form.stockQty) : 0,
      image1: form.image1.trim() || null,
      inStock: form.inStock,
    };

    try {
      setSaving(true);
      if (editing) await productService.updateProduct(editing.id, payload);
      else await productService.createProduct(payload);
      navigation.goBack();
    } catch (e) {
      notify("Save failed: " + errMsg(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: hub.pageBg }]}
      contentContainerStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled"
    >
      <View
        style={[
          styles.card,
          {
            backgroundColor: hub.cardBg,
            borderColor: hub.borderColor,
            borderLeftColor: hub.accent,
            borderLeftWidth: 4,
            shadowColor: colors.shadow,
          },
        ]}
      >
        <View style={styles.kickerRow}>
          <View style={[styles.roseBar, { backgroundColor: hub.accent }]} />
          <Text style={[styles.kicker, { color: hub.accentText }]}>
            INVENTORY FORM
          </Text>
        </View>
        <Text style={[styles.title, { color: hub.textPrimary }]}>
          {editing ? `Edit Product #${editing.id}` : "Add Product"}
        </Text>
        <Text style={[styles.subtitle, { color: hub.textSecondary }]}>
          Fill in the product details below
        </Text>

        <Field
          label="Name *"
          value={form.name}
          onChange={(v) => set("name", v)}
          placeholder="e.g. MagSafe Clear Shockproof Case"
          hub={hub}
        />
        <Field
          label="Category"
          value={form.category}
          onChange={(v) => set("category", v)}
          placeholder="e.g. Covers, Chargers, Cables"
          hub={hub}
        />
        <Field
          label="Brand"
          value={form.brand}
          onChange={(v) => set("brand", v)}
          placeholder="e.g. Spigen / Anker"
          hub={hub}
        />
        <Field
          label="Price *"
          value={form.price}
          onChange={(v) => set("price", v)}
          keyboard="numeric"
          placeholder="Enter selling price (e.g. 499)"
          hub={hub}
        />
        <Field
          label="MRP"
          value={form.mrp}
          onChange={(v) => set("mrp", v)}
          keyboard="numeric"
          placeholder="Enter MRP (e.g. 799)"
          hub={hub}
        />
        <Field
          label="Discount % (blank = auto)"
          value={form.discount}
          onChange={(v) => set("discount", v)}
          keyboard="numeric"
          placeholder="Enter discount % (e.g. 20)"
          hub={hub}
        />
        <Field
          label="Stock Quantity"
          value={form.stockQty}
          onChange={(v) => set("stockQty", v)}
          keyboard="numeric"
          placeholder="Enter stock quantity (e.g. 50)"
          hub={hub}
        />
        <Field
          label="Image URL"
          value={form.image1}
          onChange={(v) => set("image1", v)}
          placeholder="Paste product image link"
          hub={hub}
        />
        <Field
          label="Description"
          value={form.description}
          onChange={(v) => set("description", v)}
          multiline
          placeholder="Enter product details (material, features, warranty)"
          hub={hub}
        />

        <Toggle
          label="In Stock"
          value={form.inStock}
          onChange={(v) => set("inStock", v)}
          hub={hub}
        />

        <TouchableOpacity
          activeOpacity={0.85}
          style={[
            styles.saveBtn,
            { backgroundColor: hub.ctaBg },
            saving && { opacity: 0.6 },
          ]}
          onPress={save}
          disabled={saving}
        >
          <Text style={[styles.saveText, { color: hub.ctaText }]}>
            {saving ? "Saving..." : editing ? "Update Product" : "Save Product"}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: {
    padding: 18,
    paddingBottom: 44,
    maxWidth: 600,
    width: "100%",
    alignSelf: "center",
  },
  card: {
    borderRadius: HUB_THEME.radii.card + 2,
    borderWidth: 1,
    padding: 22,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  kickerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  roseBar: {
    width: 4,
    height: 12,
    borderRadius: 2,
  },
  kicker: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
  },
  title: {
    fontSize: 23,
    fontWeight: "800",
  },
  subtitle: {
    fontSize: 14,
    marginTop: 4,
    marginBottom: 20,
  },
  field: {
    marginBottom: 14,
  },
  label: {
    fontSize: 14,
    marginBottom: 6,
    fontWeight: "600",
  },
  input: {
    borderWidth: 1,
    borderRadius: HUB_THEME.radii.input,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    outlineStyle: "none",
  },
  toggleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: HUB_THEME.radii.input,
    marginBottom: 16,
    marginTop: 4,
  },
  toggleLabel: {
    fontSize: 16,
    fontWeight: "700",
  },
  saveBtn: {
    paddingVertical: 15,
    borderRadius: HUB_THEME.radii.input,
    alignItems: "center",
    marginTop: 6,
  },
  saveText: {
    fontWeight: "700",
    fontSize: 16,
  },
});