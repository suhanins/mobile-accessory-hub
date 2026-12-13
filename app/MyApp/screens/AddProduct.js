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
  colors,
  borderColor,
}) {
  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>
      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: colors.inputBg,
            borderColor,
            color: colors.text,
          },
          multiline && { height: 90, textAlignVertical: "top" },
        ]}
        value={value}
        onChangeText={onChange}
        keyboardType={keyboard}
        multiline={multiline}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
      />
    </View>
  );
}

function Toggle({ label, value, onChange, colors, borderColor }) {
  return (
    <View
      style={[
        styles.toggleRow,
        {
          backgroundColor: colors.inputBg,
          borderColor,
        },
      ]}
    >
      <Text style={[styles.toggleLabel, { color: colors.text }]}>{label}</Text>
      <Switch
        value={!!value}
        onValueChange={onChange}
        trackColor={{ false: colors.border, true: colors.primary }}
        thumbColor="#FFFFFF"
      />
    </View>
  );
}

export default function AddProduct({ navigation, route }) {
  const { colors, isDark } = useAppTheme();
  const cardBorder = isDark ? "#0284C7" : colors.border;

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
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled"
    >
      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.surface,
            borderColor: cardBorder,
            shadowColor: colors.shadow,
          },
        ]}
      >
        <Text style={[styles.title, { color: colors.text }]}>
          {editing ? `Edit Product #${editing.id}` : "Add Product"}
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Fill in the product details below
        </Text>

        <Field
          label="Name *"
          value={form.name}
          onChange={(v) => set("name", v)}
          placeholder="e.g. MagSafe Clear Shockproof Case"
          colors={colors}
          borderColor={cardBorder}
        />
        <Field
          label="Category"
          value={form.category}
          onChange={(v) => set("category", v)}
          placeholder="e.g. Covers, Chargers, Cables"
          colors={colors}
          borderColor={cardBorder}
        />
        <Field
          label="Brand"
          value={form.brand}
          onChange={(v) => set("brand", v)}
          placeholder="e.g. Spigen / Anker"
          colors={colors}
          borderColor={cardBorder}
        />
        <Field
          label="Price *"
          value={form.price}
          onChange={(v) => set("price", v)}
          keyboard="numeric"
          placeholder="Enter selling price (e.g. 499)"
          colors={colors}
          borderColor={cardBorder}
        />
        <Field
          label="MRP"
          value={form.mrp}
          onChange={(v) => set("mrp", v)}
          keyboard="numeric"
          placeholder="Enter MRP (e.g. 799)"
          colors={colors}
          borderColor={cardBorder}
        />
        <Field
          label="Discount % (blank = auto)"
          value={form.discount}
          onChange={(v) => set("discount", v)}
          keyboard="numeric"
          placeholder="Enter discount % (e.g. 20)"
          colors={colors}
          borderColor={cardBorder}
        />
        <Field
          label="Stock Quantity"
          value={form.stockQty}
          onChange={(v) => set("stockQty", v)}
          keyboard="numeric"
          placeholder="Enter stock quantity (e.g. 50)"
          colors={colors}
          borderColor={cardBorder}
        />
        <Field
          label="Image URL"
          value={form.image1}
          onChange={(v) => set("image1", v)}
          placeholder="Paste product image link"
          colors={colors}
          borderColor={cardBorder}
        />
        <Field
          label="Description"
          value={form.description}
          onChange={(v) => set("description", v)}
          multiline
          placeholder="Enter product details (material, features, warranty)"
          colors={colors}
          borderColor={cardBorder}
        />

        <Toggle
          label="In Stock"
          value={form.inStock}
          onChange={(v) => set("inStock", v)}
          colors={colors}
          borderColor={cardBorder}
        />

        <TouchableOpacity
          activeOpacity={0.85}
          style={[
            styles.saveBtn,
            { backgroundColor: colors.primary },
            saving && { opacity: 0.6 },
          ]}
          onPress={save}
          disabled={saving}
        >
          <Text
            style={[
              styles.saveText,
              { color: isDark ? "#0B1120" : "#FFFFFF" },
            ]}
          >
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
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 22,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },
  title: {
    fontSize: 23,
    fontWeight: "700",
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
    borderWidth: 1.5,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    outlineStyle: "none",
  },
  toggleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 10,
    marginBottom: 16,
    marginTop: 4,
  },
  toggleLabel: {
    fontSize: 16,
    fontWeight: "600",
  },
  saveBtn: {
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 6,
  },
  saveText: {
    fontWeight: "700",
    fontSize: 16,
  },
});