import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  Modal,
  ActivityIndicator,
  StyleSheet,
  Platform,
  Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { productService } from "../services/productService";
import { getImageUrl } from "../constants/api";
import AppIcon from "../src/components/AppIcon";
import CategoryIcon, {
  CATEGORY_PRESETS,
  normalizeCategoryKey,
} from "../src/components/CategoryIcon";
import { useAppTheme } from "../src/context/ThemeContext";

const PRESET_PHONES = [
  "iPhone 15",
  "iPhone 14",
  "Samsung S24",
  "Samsung A55",
  "OnePlus 12",
  "Redmi Note 13",
  "Pixel 8",
];

const CATEGORY_ICON_KEYS = CATEGORY_PRESETS;

export default function AdminProducts() {
  const { colors, isDark } = useAppTheme();
  const cardBorder = isDark ? "#0284C7" : colors.border;
  const activeBtnText = isDark ? "#0B1120" : "#FFFFFF";

  // Tabs: 'add' | 'edit' | 'categories'
  const [activeTab, setActiveTab] = useState("add");

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploadingSlot, setUploadingSlot] = useState(null); // 1 or 2
  const [statusMsg, setStatusMsg] = useState(null);

  // Selected product in Edit Tab
  const [editingProduct, setEditingProduct] = useState(null);

  // Scroll-up Category Picker Modal
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);

  // Product Form State
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [mrp, setMrp] = useState("");
  const [brand, setBrand] = useState("");
  const [stockQty, setStockQty] = useState("10");
  const [image1, setImage1] = useState("");
  const [image2, setImage2] = useState("");
  const [selectedPhones, setSelectedPhones] = useState(["Universal"]);
  const [customPhone, setCustomPhone] = useState("");
  const [description, setDescription] = useState("");

  // Category Tab Form State
  const [newCatName, setNewCatName] = useState("");
  const [newCatIcon, setNewCatIcon] = useState("headphones");

  const showBanner = (type, text) => {
    setStatusMsg({ type, text });
    setTimeout(() => setStatusMsg(null), 4000);
  };

  const loadAll = async () => {
    try {
      setLoading(true);
      const [prodData, catData] = await Promise.all([
        productService.getAllProducts(),
        productService.getCategories(),
      ]);
      setProducts(prodData);
      setCategories(catData);
    } catch (e) {
      showBanner(
        "err",
        "Could not reach backend (Check IntelliJ is running on 8080)"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const resetForm = () => {
    setName("");
    setCategory("");
    setMrp("");
    setBrand("");
    setStockQty("10");
    setImage1("");
    setImage2("");
    setSelectedPhones(["Universal"]);
    setCustomPhone("");
    setDescription("");
  };

  const handleTabSwitch = (tab) => {
    setStatusMsg(null);
    setActiveTab(tab);
    if (tab === "add") {
      setEditingProduct(null);
      resetForm();
    } else if (tab === "edit") {
      setEditingProduct(null);
      loadAll();
    } else if (tab === "categories") {
      loadAll();
    }
  };

  const startEditingProduct = (item) => {
    setEditingProduct(item);
    setName(item.name || "");
    setCategory(item.category || "");
    setMrp((item.mrp ?? item.price ?? "").toString());
    setBrand(item.brand || "");
    setStockQty((item.stockQty ?? 0).toString());
    setImage1(item.image1 || "");
    setImage2(item.image2 || "");
    const phones = item.compatiblePhones
      ? item.compatiblePhones
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];
    setSelectedPhones(phones);
    setDescription(item.description || "");
  };

  const pickAndUploadImage = async (slot) => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        base64: true,
        quality: 0.75,
      });

      if (result.canceled || !result.assets || result.assets.length === 0)
        return;

      setUploadingSlot(slot);
      const uploadedPath = await productService.uploadImage(result.assets[0]);

      if (slot === 1) setImage1(uploadedPath);
      else setImage2(uploadedPath);

      showBanner("ok", `Photo ${slot} uploaded.`);
    } catch (e) {
      showBanner("err", "Image upload failed: " + (e.message || "Check backend"));
    } finally {
      setUploadingSlot(null);
    }
  };

  const togglePhoneModel = (model) => {
    if (selectedPhones.includes(model)) {
      setSelectedPhones(selectedPhones.filter((m) => m !== model));
    } else {
      setSelectedPhones([...selectedPhones, model]);
    }
  };

  const addCustomPhoneModel = () => {
    const clean = customPhone.trim();
    if (!clean) return;
    if (!selectedPhones.includes(clean)) {
      setSelectedPhones([...selectedPhones, clean]);
    }
    setCustomPhone("");
  };

  const handleSaveProduct = async () => {
    if (!name.trim()) return showBanner("err", "Please enter Product Name");
    if (!category.trim()) return showBanner("err", "Please select a Category");
    if (!mrp || isNaN(Number(mrp)) || Number(mrp) <= 0) {
      return showBanner("err", "Please enter a valid MRP amount");
    }

    const numericMrp = Number(mrp);
    const numericStock = Math.max(0, parseInt(stockQty || "0", 10) || 0);

    const payload = {
      name: name.trim(),
      category: category.trim(),
      mrp: numericMrp,
      price: numericMrp,
      discount: 0,
      brand: brand.trim() || "Generic",
      stockQty: numericStock,
      inStock: numericStock > 0,
      image1: image1 || null,
      image2: image2 || null,
      compatiblePhones: selectedPhones.join(", "),
      description: description.trim(),
    };

    try {
      setLoading(true);
      if (activeTab === "edit" && editingProduct) {
        await productService.updateProduct(editingProduct.id, payload);
        showBanner("ok", `"${payload.name}" updated.`);
        setEditingProduct(null);
      } else {
        await productService.createProduct(payload);
        showBanner("ok", `"${payload.name}" added to store.`);
        resetForm();
      }
      await loadAll();
    } catch (e) {
      showBanner("err", "Save failed: " + (e.response?.data || e.message));
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProduct = async (item) => {
    const confirmDelete =
      Platform.OS === "web"
        ? window.confirm(`Delete "${item.name}" permanently?`)
        : await new Promise((resolve) =>
            Alert.alert("Delete Product", `Delete "${item.name}"?`, [
              { text: "Cancel", onPress: () => resolve(false), style: "cancel" },
              {
                text: "Delete",
                onPress: () => resolve(true),
                style: "destructive",
              },
            ])
          );

    if (!confirmDelete) return;

    try {
      setLoading(true);
      await productService.deleteProduct(item.id);
      showBanner("ok", `"${item.name}" deleted.`);
      setEditingProduct(null);
      await loadAll();
    } catch (e) {
      showBanner("err", "Delete failed");
    } finally {
      setLoading(false);
    }
  };

  const handleAddCategory = async () => {
    if (!newCatName.trim())
      return showBanner("err", "Enter a category name first");
    try {
      setLoading(true);
      await productService.createCategory(newCatName.trim(), newCatIcon);
      showBanner("ok", `Category "${newCatName.trim()}" added.`);
      setNewCatName("");
      await loadAll();
    } catch (e) {
      showBanner("err", "Could not add category");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCategory = async (cat) => {
    try {
      setLoading(true);
      await productService.deleteCategory(cat.id);
      showBanner("ok", `Category "${cat.name}" removed.`);
      await loadAll();
    } catch (e) {
      showBanner("err", "Could not delete category");
    } finally {
      setLoading(false);
    }
  };

  const getStockBadge = (qty) => {
    const n = parseInt(qty || "0", 10) || 0;
    if (n <= 0)
      return {
        label: "Out of Stock",
        bg: colors.dangerSoft,
        color: colors.danger,
      };
    if (n <= 5)
      return {
        label: `Only ${n} left`,
        bg: colors.warningSoft,
        color: colors.warning,
      };
    return {
      label: `In Stock (${n})`,
      bg: colors.badgeBg,
      color: colors.badgeText,
    };
  };

  const renderProductForm = (isEditMode) => {
    const stockBadge = getStockBadge(stockQty);
    const allPhoneChips = Array.from(
      new Set([...PRESET_PHONES, ...selectedPhones])
    );

    return (
      <View
        style={[
          styles.formCard,
          {
            backgroundColor: colors.surface,
            borderColor: cardBorder,
            shadowColor: colors.shadow,
          },
        ]}
      >
        {isEditMode && (
          <TouchableOpacity
            style={[
              styles.backToListBtn,
              {
                backgroundColor: colors.surfaceAlt,
                borderColor: cardBorder,
              },
            ]}
            onPress={() => setEditingProduct(null)}
          >
            <AppIcon
              name="arrow-left"
              size={15}
              color={colors.text}
              style={{ marginRight: 6 }}
            />
            <Text style={[styles.backToListText, { color: colors.text }]}>
              Back to Product List
            </Text>
          </TouchableOpacity>
        )}

        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          {isEditMode ? `Edit: ${editingProduct?.name}` : "Add New Product"}
        </Text>

        {/* 1. PRODUCT NAME */}
        <Text style={[styles.label, { color: colors.textSecondary }]}>
          Product Name *
        </Text>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: colors.inputBg,
              borderColor: cardBorder,
              color: colors.text,
            },
          ]}
          placeholder="e.g. MagSafe Clear Shockproof Case"
          placeholderTextColor={colors.textMuted}
          value={name}
          onChangeText={setName}
        />

        {/* 2. CATEGORY SELECTOR */}
        <Text style={[styles.label, { color: colors.textSecondary }]}>
          Category * (Tap to choose)
        </Text>
        <TouchableOpacity
          style={[
            styles.selectorBox,
            {
              backgroundColor: colors.inputBg,
              borderColor: colors.primary,
            },
          ]}
          onPress={() => setCategoryModalVisible(true)}
        >
          <Text
            style={[
              category ? styles.selectorValue : styles.selectorPlaceholder,
              { color: category ? colors.text : colors.textMuted },
            ]}
          >
            {category || "Tap here to select a category"}
          </Text>
          <Text style={[styles.selectorArrow, { color: colors.primary }]}>
            Select
          </Text>
        </TouchableOpacity>

        {/* 3. MRP & BRAND */}
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              MRP (₹) *
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.inputBg,
                  borderColor: cardBorder,
                  color: colors.text,
                },
              ]}
              placeholder="e.g. 499"
              placeholderTextColor={colors.textMuted}
              keyboardType="numeric"
              value={mrp}
              onChangeText={setMrp}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              Brand
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.inputBg,
                  borderColor: cardBorder,
                  color: colors.text,
                },
              ]}
              placeholder="e.g. Spigen / Anker"
              placeholderTextColor={colors.textMuted}
              value={brand}
              onChangeText={setBrand}
            />
          </View>
        </View>

        {/* 4. STOCK QUANTITY */}
        <Text style={[styles.label, { color: colors.textSecondary }]}>
          Stock Quantity
        </Text>
        <View style={styles.stockRow}>
          <TextInput
            style={[
              styles.input,
              {
                flex: 1,
                marginBottom: 0,
                backgroundColor: colors.inputBg,
                borderColor: cardBorder,
                color: colors.text,
              },
            ]}
            placeholder="e.g. 50"
            placeholderTextColor={colors.textMuted}
            keyboardType="numeric"
            value={stockQty}
            onChangeText={setStockQty}
          />
          <View style={[styles.badge, { backgroundColor: stockBadge.bg }]}>
            <Text style={[styles.badgeText, { color: stockBadge.color }]}>
              {stockBadge.label}
            </Text>
          </View>
        </View>

        {/* 5. PRODUCT PHOTOS */}
        <Text style={[styles.label, { color: colors.textSecondary }]}>
          Product Photos (Upload from Device)
        </Text>
        <View style={styles.photoRow}>
          <View style={styles.photoBoxWrapper}>
            <TouchableOpacity
              style={[
                styles.photoUploadBox,
                {
                  backgroundColor: colors.inputBg,
                  borderColor: cardBorder,
                },
              ]}
              onPress={() => pickAndUploadImage(1)}
            >
              {uploadingSlot === 1 ? (
                <ActivityIndicator color={colors.primary} />
              ) : image1 ? (
                <Image
                  source={{ uri: getImageUrl(image1) }}
                  style={styles.uploadedImg}
                />
              ) : (
                <View style={{ alignItems: "center", paddingHorizontal: 8 }}>
                  <AppIcon name="smartphone" size={24} color={colors.primary} />
                  <Text style={[styles.uploadHint, { color: colors.primary }]}>
                    Main Photo
                  </Text>
                </View>
              )}
            </TouchableOpacity>
            {image1 ? (
              <TouchableOpacity onPress={() => setImage1("")}>
                <Text style={[styles.removePhotoText, { color: colors.danger }]}>
                  Remove
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>

          <View style={styles.photoBoxWrapper}>
            <TouchableOpacity
              style={[
                styles.photoUploadBox,
                {
                  backgroundColor: colors.inputBg,
                  borderColor: cardBorder,
                },
              ]}
              onPress={() => pickAndUploadImage(2)}
            >
              {uploadingSlot === 2 ? (
                <ActivityIndicator color={colors.primary} />
              ) : image2 ? (
                <Image
                  source={{ uri: getImageUrl(image2) }}
                  style={styles.uploadedImg}
                />
              ) : (
                <View style={{ alignItems: "center", paddingHorizontal: 8 }}>
                  <AppIcon name="box" size={24} color={colors.textSecondary} />
                  <Text
                    style={[styles.uploadHint, { color: colors.textSecondary }]}
                  >
                    2nd Photo (Optional)
                  </Text>
                </View>
              )}
            </TouchableOpacity>
            {image2 ? (
              <TouchableOpacity onPress={() => setImage2("")}>
                <Text style={[styles.removePhotoText, { color: colors.danger }]}>
                  Remove
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>

        {/* 6. COMPATIBLE PHONE MODELS */}
        <Text style={[styles.label, { color: colors.textSecondary }]}>
          Compatible Phone Models (Tap to select)
        </Text>
        <View style={styles.chipWrap}>
          {allPhoneChips.map((model) => {
            const active = selectedPhones.includes(model);
            return (
              <TouchableOpacity
                key={model}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active
                      ? colors.primarySoft
                      : colors.surfaceAlt,
                    borderColor: active ? colors.primary : cardBorder,
                  },
                ]}
                onPress={() => togglePhoneModel(model)}
              >
                <Text
                  style={[
                    styles.chipText,
                    {
                      color: active ? colors.primary : colors.text,
                      fontWeight: active ? "700" : "500",
                    },
                  ]}
                >
                  {active ? "✓ " : "+ "}
                  {model}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
        <View style={styles.customPhoneRow}>
          <TextInput
            style={[
              styles.input,
              {
                flex: 1,
                marginBottom: 0,
                backgroundColor: colors.inputBg,
                borderColor: cardBorder,
                color: colors.text,
              },
            ]}
            placeholder="Add other phone (e.g. Vivo V30)"
            placeholderTextColor={colors.textMuted}
            value={customPhone}
            onChangeText={setCustomPhone}
          />
          <TouchableOpacity
            style={[
              styles.addSmallBtn,
              {
                backgroundColor: colors.surfaceAlt,
                borderColor: cardBorder,
              },
            ]}
            onPress={addCustomPhoneModel}
          >
            <Text style={{ color: colors.text, fontWeight: "700", fontSize: 14 }}>
              + Add
            </Text>
          </TouchableOpacity>
        </View>

        {/* 7. DESCRIPTION */}
        <Text style={[styles.label, { color: colors.textSecondary }]}>
          Product Description
        </Text>
        <TextInput
          style={[
            styles.input,
            {
              height: 86,
              textAlignVertical: "top",
              backgroundColor: colors.inputBg,
              borderColor: cardBorder,
              color: colors.text,
            },
          ]}
          multiline
          placeholder="Write key features, material, warranty..."
          placeholderTextColor={colors.textMuted}
          value={description}
          onChangeText={setDescription}
        />

        {/* SAVE / DELETE BUTTONS */}
        <TouchableOpacity
          activeOpacity={0.85}
          style={[styles.saveBtn, { backgroundColor: colors.primary }]}
          onPress={handleSaveProduct}
          disabled={loading}
        >
          <Text style={[styles.saveBtnText, { color: activeBtnText }]}>
            {loading
              ? "Saving..."
              : isEditMode
              ? "Save Changes"
              : "Add Product to Store"}
          </Text>
        </TouchableOpacity>

        {isEditMode && (
          <TouchableOpacity
            activeOpacity={0.85}
            style={[
              styles.deleteFullBtn,
              {
                backgroundColor: colors.dangerSoft,
                borderColor: colors.danger,
              },
            ]}
            onPress={() => handleDeleteProduct(editingProduct)}
          >
            <Text style={[styles.deleteFullBtnText, { color: colors.danger }]}>
              Delete This Product
            </Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* TOP 3-TAB BAR */}
      <View
        style={[
          styles.tabBar,
          {
            backgroundColor: colors.surface,
            borderBottomColor: cardBorder,
          },
        ]}
      >
        {[
          { key: "add", label: "Add" },
          { key: "edit", label: `Edit (${products.length})` },
          { key: "categories", label: `Categories (${categories.length})` },
        ].map((tab) => {
          const active = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={[
                styles.tabBtn,
                {
                  backgroundColor: active ? colors.primary : colors.surfaceAlt,
                  borderColor: active ? colors.primary : cardBorder,
                },
              ]}
              onPress={() => handleTabSwitch(tab.key)}
            >
              <Text
                style={[
                  styles.tabText,
                  { color: active ? activeBtnText : colors.text },
                ]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* STATUS BANNER */}
      {statusMsg && (
        <View
          style={[
            styles.banner,
            {
              backgroundColor:
                statusMsg.type === "ok" ? colors.badgeBg : colors.dangerSoft,
              borderColor:
                statusMsg.type === "ok" ? colors.primary : colors.danger,
            },
          ]}
        >
          <Text
            style={{
              color:
                statusMsg.type === "ok" ? colors.badgeText : colors.danger,
              fontWeight: "700",
              fontSize: 14,
            }}
          >
            {statusMsg.text}
          </Text>
        </View>
      )}

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* ================= TAB 1: ADD PRODUCT ================= */}
        {activeTab === "add" && renderProductForm(false)}

        {/* ================= TAB 2: EDIT PRODUCTS ================= */}
        {activeTab === "edit" &&
          (editingProduct ? (
            renderProductForm(true)
          ) : (
            <View>
              <Text style={[styles.helperHeading, { color: colors.textSecondary }]}>
                Tap any product below to edit its details:
              </Text>
              {products.length === 0 ? (
                <View
                  style={[
                    styles.emptyBox,
                    { backgroundColor: colors.surface, borderColor: cardBorder },
                  ]}
                >
                  <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                    No products in database yet.
                  </Text>
                  <TouchableOpacity
                    style={[
                      styles.saveBtn,
                      { backgroundColor: colors.primary, marginTop: 14, paddingHorizontal: 20 },
                    ]}
                    onPress={() => handleTabSwitch("add")}
                  >
                    <Text style={[styles.saveBtnText, { color: activeBtnText }]}>
                      Add Your First Product
                    </Text>
                  </TouchableOpacity>
                </View>
              ) : (
                products.map((item) => {
                  const badge = getStockBadge(item.stockQty);
                  const imgUri = getImageUrl(item.image1);
                  return (
                    <TouchableOpacity
                      key={item.id}
                      activeOpacity={0.85}
                      style={[
                        styles.productRowCard,
                        {
                          backgroundColor: colors.surface,
                          borderColor: cardBorder,
                        },
                      ]}
                      onPress={() => startEditingProduct(item)}
                    >
                      {imgUri ? (
                        <Image
                          source={{ uri: imgUri }}
                          style={[styles.rowThumb, { backgroundColor: colors.surfaceAlt }]}
                        />
                      ) : (
                        <View
                          style={[
                            styles.rowThumb,
                            styles.noThumb,
                            { backgroundColor: colors.surfaceAlt },
                          ]}
                        >
                          <AppIcon
                            name="smartphone"
                            size={22}
                            color={colors.textMuted}
                          />
                        </View>
                      )}

                      <View style={{ flex: 1 }}>
                        <Text style={[styles.rowTitle, { color: colors.text }]}>
                          {item.name}
                        </Text>
                        <Text style={[styles.rowMeta, { color: colors.textSecondary }]}>
                          {item.category} · MRP: ₹{item.mrp ?? item.price}
                        </Text>
                        <View style={{ flexDirection: "row", marginTop: 6 }}>
                          <View
                            style={[styles.miniBadge, { backgroundColor: badge.bg }]}
                          >
                            <Text
                              style={{
                                fontSize: 12,
                                color: badge.color,
                                fontWeight: "700",
                              }}
                            >
                              {badge.label}
                            </Text>
                          </View>
                        </View>
                      </View>

                      <View style={{ alignItems: "flex-end", gap: 10 }}>
                        <Text style={[styles.editLink, { color: colors.primary }]}>
                          Edit
                        </Text>
                        <TouchableOpacity onPress={() => handleDeleteProduct(item)}>
                          <Text style={[styles.delLink, { color: colors.danger }]}>
                            Delete
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </TouchableOpacity>
                  );
                })
              )}
            </View>
          ))}

        {/* ================= TAB 3: CATEGORIES ================= */}
        {activeTab === "categories" && (
          <View>
            <View
              style={[
                styles.formCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: cardBorder,
                  shadowColor: colors.shadow,
                },
              ]}
            >
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Add New Category
              </Text>
              <Text style={[styles.label, { color: colors.textSecondary }]}>
                Select Icon
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={{ marginBottom: 14 }}
              >
                {CATEGORY_ICON_KEYS.map((ic) => {
                  const active = newCatIcon === ic.key;
                  return (
                    <TouchableOpacity
                      key={ic.key}
                      style={[
                        styles.iconOption,
                        {
                          backgroundColor: active
                            ? colors.primarySoft
                            : colors.surfaceAlt,
                          borderColor: active ? colors.primary : cardBorder,
                        },
                      ]}
                      onPress={() => setNewCatIcon(ic.key)}
                    >
                      <CategoryIcon
                        category={ic.key}
                        icon={ic.key}
                        size={20}
                        color={active ? colors.primary : colors.textSecondary}
                      />
                      <Text
                        style={{
                          fontSize: 11,
                          marginTop: 3,
                          fontWeight: active ? "700" : "500",
                          color: active ? colors.primary : colors.textSecondary,
                        }}
                        numberOfLines={1}
                      >
                        {ic.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              <Text style={[styles.label, { color: colors.textSecondary }]}>
                Category Name *
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.inputBg,
                    borderColor: cardBorder,
                    color: colors.text,
                  },
                ]}
                placeholder="e.g. Fast Chargers, Power Bank, Headphones"
                placeholderTextColor={colors.textMuted}
                value={newCatName}
                onChangeText={(txt) => {
                  setNewCatName(txt);
                  const matched = normalizeCategoryKey(txt);
                  if (matched !== "accessory") {
                    setNewCatIcon(matched);
                  }
                }}
              />

              <TouchableOpacity
                activeOpacity={0.85}
                style={[styles.saveBtn, { backgroundColor: colors.primary }]}
                onPress={handleAddCategory}
              >
                <Text style={[styles.saveBtnText, { color: activeBtnText }]}>
                  Add Category
                </Text>
              </TouchableOpacity>
            </View>

            <Text
              style={[
                styles.helperHeading,
                { color: colors.textSecondary, marginTop: 20 },
              ]}
            >
              Live Categories on Customer Home ({categories.length}):
            </Text>

            {categories.map((cat) => (
              <View
                key={cat.id}
                style={[
                  styles.catRow,
                  {
                    backgroundColor: colors.surface,
                    borderColor: cardBorder,
                  },
                ]}
              >
                <View
                  style={[
                    styles.catIconBadge,
                    {
                      backgroundColor: colors.surfaceAlt,
                      borderColor: cardBorder,
                    },
                  ]}
                >
                  <CategoryIcon
                    category={cat.name}
                    icon={cat.icon}
                    size={20}
                    color={colors.primary}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.rowTitle, { color: colors.text }]}>
                    {cat.name}
                  </Text>
                  <Text style={[styles.rowMeta, { color: colors.textSecondary }]}>
                    {cat.productCount || 0} product(s) in this category
                  </Text>
                </View>
                <TouchableOpacity onPress={() => handleDeleteCategory(cat)}>
                  <Text style={[styles.delLink, { color: colors.danger }]}>
                    Remove
                  </Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* ================= CATEGORY PICKER MODAL ================= */}
      <Modal
        visible={categoryModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setCategoryModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalSheet,
              {
                backgroundColor: colors.surface,
                borderColor: cardBorder,
              },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                Select a Category
              </Text>
              <TouchableOpacity onPress={() => setCategoryModalVisible(false)}>
                <Text style={[styles.modalClose, { color: colors.textSecondary }]}>
                  Close
                </Text>
              </TouchableOpacity>
            </View>

            {categories.length === 0 ? (
              <View style={{ padding: 20, alignItems: "center" }}>
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                  No categories created yet. Add one first.
                </Text>
              </View>
            ) : (
              <ScrollView style={{ maxHeight: 300 }}>
                {categories.map((cat) => {
                  const selected = category === cat.name;
                  return (
                    <TouchableOpacity
                      key={cat.id}
                      style={[
                        styles.modalCatItem,
                        {
                          borderBottomColor: colors.border,
                          backgroundColor: selected
                            ? colors.primarySoft
                            : "transparent",
                        },
                      ]}
                      onPress={() => {
                        setCategory(cat.name);
                        setCategoryModalVisible(false);
                      }}
                    >
                      <CategoryIcon
                        category={cat.name}
                        icon={cat.icon}
                        size={20}
                        color={selected ? colors.primary : colors.textSecondary}
                      />
                      <View style={{ width: 12 }} />
                      <Text
                        style={[
                          styles.modalCatText,
                          {
                            color: selected ? colors.primary : colors.text,
                            fontWeight: selected ? "700" : "500",
                          },
                        ]}
                      >
                        {cat.name}
                      </Text>
                      {selected && (
                        <Text style={{ color: colors.primary, fontWeight: "700" }}>
                          ✓
                        </Text>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            )}

            <TouchableOpacity
              style={[
                styles.modalAddCatBtn,
                {
                  backgroundColor: colors.surfaceAlt,
                  borderColor: cardBorder,
                },
              ]}
              onPress={() => {
                setCategoryModalVisible(false);
                handleTabSwitch("categories");
              }}
            >
              <Text style={[styles.modalAddCatText, { color: colors.primary }]}>
                + Need a new category? Go to Categories Tab
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  tabBar: {
    flexDirection: "row",
    padding: 10,
    gap: 8,
    borderBottomWidth: 1.5,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 10,
    borderWidth: 1.2,
    alignItems: "center",
  },
  tabText: { fontWeight: "700", fontSize: 14 },
  banner: {
    padding: 12,
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 50,
    maxWidth: 680,
    width: "100%",
    alignSelf: "center",
  },
  formCard: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1.5,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },
  sectionTitle: { fontSize: 20, fontWeight: "700", marginBottom: 14 },
  label: { fontSize: 14, fontWeight: "600", marginBottom: 6, marginTop: 8 },
  input: {
    borderWidth: 1.5,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 10,
    outlineStyle: "none",
  },
  row: { flexDirection: "row", gap: 12 },
  selectorBox: {
    borderWidth: 1.5,
    borderRadius: 10,
    padding: 13,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  selectorValue: { fontSize: 16, fontWeight: "600" },
  selectorPlaceholder: { fontSize: 15 },
  selectorArrow: { fontSize: 14, fontWeight: "700" },
  stockRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 10,
  },
  badge: { paddingHorizontal: 12, paddingVertical: 11, borderRadius: 10 },
  badgeText: { fontWeight: "700", fontSize: 14 },
  photoRow: { flexDirection: "row", gap: 12, marginBottom: 12 },
  photoBoxWrapper: { flex: 1, alignItems: "center" },
  photoUploadBox: {
    width: "100%",
    height: 130,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  uploadedImg: { width: "100%", height: "100%", resizeMode: "cover" },
  uploadHint: { fontSize: 13, marginTop: 8, fontWeight: "600", textAlign: "center" },
  removePhotoText: { fontSize: 13, marginTop: 6, fontWeight: "600" },
  chipWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 10 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1.2,
  },
  chipText: { fontSize: 13 },
  customPhoneRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 12,
    alignItems: "center",
  },
  addSmallBtn: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1.2,
  },
  saveBtn: {
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 14,
  },
  saveBtnText: { fontWeight: "700", fontSize: 16 },
  deleteFullBtn: {
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: "center",
    marginTop: 12,
  },
  deleteFullBtnText: { fontWeight: "700", fontSize: 15 },
  backToListBtn: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 14,
  },
  backToListText: { fontWeight: "600", fontSize: 14 },
  helperHeading: { fontSize: 15, fontWeight: "600", marginBottom: 12 },
  productRowCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    marginBottom: 12,
    gap: 12,
  },
  rowThumb: { width: 62, height: 62, borderRadius: 10 },
  noThumb: { justifyContent: "center", alignItems: "center" },
  rowTitle: { fontSize: 16, fontWeight: "700" },
  rowMeta: { fontSize: 14, marginTop: 3 },
  miniBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  editLink: { fontWeight: "700", fontSize: 15 },
  delLink: { fontWeight: "600", fontSize: 14 },
  catRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    marginBottom: 10,
    gap: 12,
  },
  catIconBadge: {
    width: 40,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  iconOption: {
    minWidth: 68,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    marginRight: 10,
    borderWidth: 1.5,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyBox: {
    padding: 28,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: "center",
  },
  emptyText: { fontSize: 15 },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: 1.5,
    padding: 20,
    maxWidth: 680,
    width: "100%",
    alignSelf: "center",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  modalTitle: { fontSize: 18, fontWeight: "700" },
  modalClose: { fontSize: 15, fontWeight: "700" },
  modalCatItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderRadius: 8,
  },
  modalCatText: { flex: 1, fontSize: 16 },
  modalAddCatBtn: {
    marginTop: 14,
    padding: 13,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
  },
  modalAddCatText: { fontWeight: "700", fontSize: 14 },
});