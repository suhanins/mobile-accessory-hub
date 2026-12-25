import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { API_BASE_URL } from "../src/api/config";
import AppIcon from "../src/components/AppIcon";
import { useAppTheme } from "../src/context/ThemeContext";
import { getHubTokens, HUB_THEME } from "../theme/hubTheme";

const API = `${API_BASE_URL}/api/admin/customers`;

const STATE_CITIES = {
  Karnataka: [
    "Mysuru",
    "Mandya",
    "Chamarajanagar",
    "Kodagu (Madikeri)",
    "Hassan",
    "Bengaluru",
    "Bengaluru Rural",
    "Ramanagara",
    "Tumakuru",
    "Mangaluru (Dakshina Kannada)",
    "Udupi",
    "Chikkamagaluru",
    "Shivamogga",
    "Davanagere",
    "Chitradurga",
    "Hubli-Dharwad",
    "Belagavi",
    "Ballari",
    "Vijayanagara",
    "Kalaburagi",
    "Vijayapura",
    "Bagalkot",
    "Bidar",
    "Raichur",
    "Koppal",
    "Gadag",
    "Haveri",
    "Uttara Kannada (Karwar)",
    "Kolar",
    "Chikkaballapur",
    "Yadgir",
  ],
  Telangana: [
    "Hyderabad",
    "Secunderabad",
    "Warangal",
    "Nizamabad",
    "Karimnagar",
    "Khammam",
    "Ramagundam",
    "Mahabubnagar",
    "Nalgonda",
    "Adilabad",
    "Suryapet",
    "Siddipet",
    "Miryalaguda",
    "Jagtial",
    "Mancherial",
  ],
  "Tamil Nadu": [
    "Chennai",
    "Coimbatore",
    "Madurai",
    "Tiruchirappalli",
    "Salem",
    "Tiruppur",
    "Erode",
    "Vellore",
    "Thoothukudi",
    "Tirunelveli",
    "Thanjavur",
    "Dindigul",
    "Hosur",
    "Nagercoil",
    "Kanchipuram",
  ],
  Kerala: [
    "Thiruvananthapuram",
    "Kochi",
    "Kozhikode",
    "Thrissur",
    "Kollam",
    "Kannur",
    "Alappuzha",
    "Kottayam",
    "Palakkad",
    "Malappuram",
    "Kasaragod",
    "Pathanamthitta",
    "Idukki",
    "Wayanad",
  ],
  "Andhra Pradesh": [
    "Visakhapatnam",
    "Vijayawada",
    "Guntur",
    "Nellore",
    "Kurnool",
    "Tirupati",
    "Rajahmundry",
    "Kakinada",
    "Kadapa",
    "Anantapur",
    "Eluru",
    "Ongole",
    "Chittoor",
    "Srikakulam",
  ],
  Maharashtra: [
    "Mumbai",
    "Pune",
    "Nagpur",
    "Thane",
    "Nashik",
    "Aurangabad (Chhatrapati Sambhajinagar)",
    "Solapur",
    "Kolhapur",
    "Amravati",
    "Navi Mumbai",
    "Sangli",
    "Jalgaon",
    "Akola",
    "Latur",
    "Satara",
  ],
  Gujarat: [
    "Ahmedabad",
    "Surat",
    "Vadodara",
    "Rajkot",
    "Bhavnagar",
    "Jamnagar",
    "Junagadh",
    "Gandhinagar",
    "Anand",
    "Navsari",
    "Morbi",
    "Mehsana",
  ],
  Delhi: [
    "New Delhi",
    "Central Delhi",
    "North Delhi",
    "South Delhi",
    "East Delhi",
    "West Delhi",
    "Dwarka",
    "Rohini",
  ],
  "Uttar Pradesh": [
    "Lucknow",
    "Kanpur",
    "Ghaziabad",
    "Agra",
    "Varanasi",
    "Meerut",
    "Prayagraj",
    "Bareilly",
    "Aligarh",
    "Moradabad",
    "Noida",
    "Gorakhpur",
    "Mathura",
  ],
  Rajasthan: [
    "Jaipur",
    "Jodhpur",
    "Kota",
    "Bikaner",
    "Ajmer",
    "Udaipur",
    "Bhilwara",
    "Alwar",
    "Sikar",
  ],
  "West Bengal": [
    "Kolkata",
    "Howrah",
    "Durgapur",
    "Asansol",
    "Siliguri",
    "Bardhaman",
    "Malda",
    "Kharagpur",
  ],
  "Madhya Pradesh": [
    "Indore",
    "Bhopal",
    "Jabalpur",
    "Gwalior",
    "Ujjain",
    "Sagar",
    "Dewas",
    "Satna",
    "Ratlam",
  ],
  Punjab: [
    "Ludhiana",
    "Amritsar",
    "Jalandhar",
    "Patiala",
    "Bathinda",
    "Mohali",
    "Pathankot",
  ],
  Haryana: [
    "Gurugram",
    "Faridabad",
    "Panipat",
    "Ambala",
    "Yamunanagar",
    "Rohtak",
    "Hisar",
    "Karnal",
  ],
  Bihar: [
    "Patna",
    "Gaya",
    "Bhagalpur",
    "Muzaffarpur",
    "Purnia",
    "Darbhanga",
    "Arrah",
  ],
  Odisha: [
    "Bhubaneswar",
    "Cuttack",
    "Rourkela",
    "Berhampur",
    "Sambalpur",
    "Puri",
    "Balasore",
  ],
  Assam: [
    "Guwahati",
    "Silchar",
    "Dibrugarh",
    "Jorhat",
    "Nagaon",
    "Tinsukia",
    "Tezpur",
  ],
  Jharkhand: [
    "Ranchi",
    "Jamshedpur",
    "Dhanbad",
    "Bokaro",
    "Deoghar",
    "Hazaribagh",
  ],
  Chhattisgarh: [
    "Raipur",
    "Bhilai",
    "Bilaspur",
    "Korba",
    "Durg",
    "Rajnandgaon",
  ],
  Uttarakhand: [
    "Dehradun",
    "Haridwar",
    "Roorkee",
    "Haldwani",
    "Rudrapur",
    "Rishikesh",
  ],
  "Himachal Pradesh": [
    "Shimla",
    "Mandi",
    "Solan",
    "Dharamshala",
    "Kullu",
    "Una",
  ],
  Goa: ["Panaji", "Margao", "Vasco da Gama", "Mapusa", "Ponda"],
  "Jammu and Kashmir": [
    "Srinagar",
    "Jammu",
    "Anantnag",
    "Baramulla",
    "Udhampur",
  ],
  Chandigarh: ["Chandigarh"],
  Puducherry: ["Puducherry", "Karaikal", "Mahe", "Yanam"],
  Tripura: ["Agartala", "Udaipur", "Dharmanagar"],
  Meghalaya: ["Shillong", "Tura", "Jowai"],
  Manipur: ["Imphal", "Thoubal", "Bishnupur"],
  Nagaland: ["Kohima", "Dimapur", "Mokokchung"],
  "Arunachal Pradesh": ["Itanagar", "Naharlagun", "Pasighat", "Tawang"],
  Mizoram: ["Aizawl", "Lunglei", "Champhai"],
  Sikkim: ["Gangtok", "Namchi", "Gyalshing"],
  "Andaman and Nicobar Islands": ["Port Blair"],
  "Dadra and Nagar Haveli and Daman and Diu": ["Daman", "Diu", "Silvassa"],
  Ladakh: ["Leh", "Kargil"],
  Lakshadweep: ["Kavaratti", "Agatti", "Minicoy"],
};

const INDIAN_STATES = Object.keys(STATE_CITIES);

const MYSURU_AREAS = [
  "Kuvempunagar",
  "Saraswathipuram",
  "Gokulam",
  "VV Mohalla",
  "Vijayanagar",
  "Hebbal",
  "Siddhartha Layout",
  "Jayalakshmipuram",
  "Bogadi",
  "Nazarbad",
  "Devaraja Mohalla",
  "Bannimantap",
  "Nanjangud Road",
  "Hunsur Road",
];

export default function CustomerManagementScreen({ navigation }) {
  const { colors, isDark } = useAppTheme();
  const hub = getHubTokens(colors, isDark);

  const [adminEmail, setAdminEmail] = useState("");
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null);

  const [name, setName] = useState("");
  const [shopName, setShopName] = useState("");
  const [phone, setPhone] = useState("");
  const [alternatePhone, setAlternatePhone] = useState("");
  const [email, setEmail] = useState("");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("Karnataka");
  const [pincode, setPincode] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [stateModalVisible, setStateModalVisible] = useState(false);
  const [cityModalVisible, setCityModalVisible] = useState(false);
  const [stateSearch, setStateSearch] = useState("");
  const [citySearch, setCitySearch] = useState("");

  useEffect(() => {
    checkAdmin();
  }, []);

  const checkAdmin = async () => {
    const admin = await AsyncStorage.getItem("admin");
    if (!admin) {
      navigation.replace("AdminLoginScreen");
      return;
    }
    setAdminEmail(JSON.parse(admin).email || "");
    loadCustomers();
  };

  const showMsg = (text, isError = false) => {
    setMsg({ text, isError });
    setTimeout(() => setMsg(null), 3500);
  };

  const loadCustomers = async () => {
    try {
      const res = await fetch(API);
      const data = await res.json();
      setCustomers(Array.isArray(data) ? data : []);
    } catch {
      showMsg("Failed to load. Is server running?", true);
    }
  };

  const clearForm = () => {
    setName("");
    setShopName("");
    setPhone("");
    setAlternatePhone("");
    setEmail("");
    setLine1("");
    setLine2("");
    setCity("");
    setState("Karnataka");
    setPincode("");
    setEditingId(null);
  };

  const handleSave = async () => {
    if (!name || !shopName || !phone || !email || !line1 || !city || !state || !pincode) {
      showMsg(
        "Please fill Name, Shop Name, Phone, Email, Address, City, State, Pincode",
        true
      );
      return;
    }
    if (!/^\d{10}$/.test(phone)) {
      showMsg("Phone must be 10 digits", true);
      return;
    }
    if (alternatePhone && !/^\d{10}$/.test(alternatePhone)) {
      showMsg("Alt phone must be 10 digits", true);
      return;
    }
    if (!email.toLowerCase().endsWith("@gmail.com")) {
      showMsg("Email must end with @gmail.com", true);
      return;
    }
    if (!/^\d{6}$/.test(pincode)) {
      showMsg("Pincode must be 6 digits", true);
      return;
    }

    const body = {
      name,
      shopName,
      phone,
      alternatePhone,
      email: email.toLowerCase(),
      line1,
      line2,
      city,
      state,
      pincode,
    };
    setLoading(true);
    try {
      let res;
      if (editingId === null) {
        res = await fetch(API, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
      } else {
        res = await fetch(`${API}/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
      }
      const out = await res.json().catch(() => ({}));
      if (res.ok) {
        showMsg(out.message || "Saved successfully");
        clearForm();
        loadCustomers();
      } else {
        showMsg(out.message || "Failed", true);
      }
    } catch {
      showMsg("Cannot connect to backend", true);
    }
    setLoading(false);
  };

  const handleEdit = async (id) => {
    try {
      const res = await fetch(`${API}/${id}`);
      const u = await res.json();
      setName(u.name || "");
      setShopName(u.shopName || "");
      setPhone(u.phone || "");
      setAlternatePhone(u.alternatePhone || "");
      setEmail(u.email || "");
      setLine1(u.address?.line1 || "");
      setLine2(u.address?.line2 || "");
      setState(u.address?.state || "Karnataka");
      setCity(u.address?.city || "");
      setPincode(u.address?.pincode || "");
      setEditingId(id);
    } catch {
      showMsg("Failed to load for edit", true);
    }
  };

  const handleDelete = async (id) => {
    let ok = false;
    if (Platform.OS === "web") {
      ok = window.confirm(`Delete customer ID ${id}?`);
    } else {
      ok = await new Promise((resolve) =>
        Alert.alert("Confirm", `Delete customer ID ${id}?`, [
          { text: "Cancel", style: "cancel", onPress: () => resolve(false) },
          { text: "Delete", style: "destructive", onPress: () => resolve(true) },
        ])
      );
    }
    if (!ok) return;
    try {
      const res = await fetch(`${API}/${id}`, { method: "DELETE" });
      const out = await res.json().catch(() => ({}));
      showMsg(out.message || "Deleted");
      if (editingId === id) clearForm();
      loadCustomers();
    } catch {
      showMsg("Delete failed", true);
    }
  };

  const availableCities = STATE_CITIES[state] || [];
  const filteredStates = INDIAN_STATES.filter((s) =>
    s.toLowerCase().includes(stateSearch.trim().toLowerCase())
  );
  const filteredCities = availableCities.filter((c) =>
    c.toLowerCase().includes(citySearch.trim().toLowerCase())
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: hub.pageBg }]}>
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={[
            styles.backBtn,
            { backgroundColor: hub.cardBg, borderColor: hub.borderColor },
          ]}
        >
          <AppIcon
            name="arrow-left"
            size={16}
            color={hub.textPrimary}
            style={{ marginRight: 6 }}
          />
          <Text style={[styles.backText, { color: hub.textPrimary }]}>
            Dashboard
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.titleRow}>
          <View style={[styles.roseBar, { backgroundColor: hub.accent }]} />
          <Text style={[styles.kicker, { color: hub.accentText }]}>
            OWNER CONSOLE
          </Text>
        </View>
        <Text style={[styles.title, { color: hub.textPrimary }]}>
          Customer Management
        </Text>
        {adminEmail ? (
          <Text style={[styles.adminSub, { color: hub.accentText }]}>
            {adminEmail}
          </Text>
        ) : null}

        {msg ? (
          <View
            style={[
              styles.msgBanner,
              msg.isError
                ? { backgroundColor: hub.dangerBg, borderColor: hub.dangerText }
                : { backgroundColor: hub.accentSoft, borderColor: hub.accent },
            ]}
          >
            <Text
              style={{
                color: msg.isError ? hub.dangerText : hub.accentText,
                fontWeight: "700",
                fontSize: 14,
              }}
            >
              {msg.text}
            </Text>
          </View>
        ) : null}

        {/* CUSTOMER DETAILS */}
        <View
          style={[
            styles.card,
            { backgroundColor: hub.cardBg, borderColor: hub.borderColor },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: hub.textPrimary }]}>
            Customer Details
          </Text>

          <Text style={[styles.label, { color: hub.textSecondary }]}>
            Customer Name *
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: hub.inputBg,
                borderColor: hub.borderColor,
                color: hub.textPrimary,
              },
            ]}
            placeholder="Customer Name *"
            placeholderTextColor={hub.textSecondary}
            value={name}
            onChangeText={setName}
          />

          <Text style={[styles.label, { color: hub.textSecondary }]}>
            Phone *
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: hub.inputBg,
                borderColor: hub.borderColor,
                color: hub.textPrimary,
              },
            ]}
            placeholder="Phone * (10 digits)"
            placeholderTextColor={hub.textSecondary}
            keyboardType="number-pad"
            maxLength={10}
            value={phone}
            onChangeText={(t) => setPhone(t.replace(/[^0-9]/g, "").slice(0, 10))}
          />

          <Text style={[styles.label, { color: hub.textSecondary }]}>
            Alternate Phone
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: hub.inputBg,
                borderColor: hub.borderColor,
                color: hub.textPrimary,
              },
            ]}
            placeholder="Alternate Phone (optional)"
            placeholderTextColor={hub.textSecondary}
            keyboardType="number-pad"
            maxLength={10}
            value={alternatePhone}
            onChangeText={(t) =>
              setAlternatePhone(t.replace(/[^0-9]/g, "").slice(0, 10))
            }
          />

          <Text style={[styles.label, { color: hub.textSecondary }]}>
            Email *
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: hub.inputBg,
                borderColor: hub.borderColor,
                color: hub.textPrimary,
              },
            ]}
            placeholder="Email * (must end with @gmail.com)"
            placeholderTextColor={hub.textSecondary}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
          />
        </View>

        {/* SHOP ADDRESS DETAILS */}
        <View
          style={[
            styles.card,
            { backgroundColor: hub.cardBg, borderColor: hub.borderColor },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: hub.textPrimary }]}>
            Shop Address Details
          </Text>

          <Text style={[styles.label, { color: hub.textSecondary }]}>
            Shop Name *
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: hub.inputBg,
                borderColor: hub.borderColor,
                color: hub.textPrimary,
              },
            ]}
            placeholder="Shop Name *"
            placeholderTextColor={hub.textSecondary}
            value={shopName}
            onChangeText={setShopName}
          />

          <Text style={[styles.label, { color: hub.textSecondary }]}>
            State * (Default: Karnataka)
          </Text>
          <TouchableOpacity
            style={[
              styles.selectorBox,
              {
                backgroundColor: hub.inputBg,
                borderColor: hub.borderColor,
              },
            ]}
            onPress={() => {
              setStateSearch("");
              setStateModalVisible(true);
            }}
          >
            <Text
              style={[
                state ? styles.selectorValue : styles.selectorPlaceholder,
                { color: state ? hub.textPrimary : hub.textSecondary },
              ]}
            >
              {state || "Tap to select State"}
            </Text>
            <Text style={[styles.selectorArrow, { color: hub.accentText }]}>
              Change
            </Text>
          </TouchableOpacity>

          <Text style={[styles.label, { color: hub.textSecondary }]}>
            City / District in {state || "State"} *
          </Text>
          <TouchableOpacity
            style={[
              styles.selectorBox,
              {
                backgroundColor: hub.inputBg,
                borderColor: hub.borderColor,
              },
            ]}
            onPress={() => {
              if (!state) {
                showMsg("Please select State first", true);
                return;
              }
              setCitySearch("");
              setCityModalVisible(true);
            }}
          >
            <Text
              style={[
                city ? styles.selectorValue : styles.selectorPlaceholder,
                { color: city ? hub.textPrimary : hub.textSecondary },
              ]}
            >
              {city || `Tap to select City in ${state}`}
            </Text>
            <Text style={[styles.selectorArrow, { color: hub.accentText }]}>
              Select
            </Text>
          </TouchableOpacity>

          <Text style={[styles.label, { color: hub.textSecondary }]}>
            Shop Address Line 1 *
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: hub.inputBg,
                borderColor: hub.borderColor,
                color: hub.textPrimary,
              },
            ]}
            placeholder="Shop No, Building, Street *"
            placeholderTextColor={hub.textSecondary}
            value={line1}
            onChangeText={setLine1}
          />

          <Text style={[styles.label, { color: hub.textSecondary }]}>
            Area / Locality (Line 2)
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: hub.inputBg,
                borderColor: hub.borderColor,
                color: hub.textPrimary,
              },
            ]}
            placeholder={
              city === "Mysuru"
                ? "Area (e.g., Kuvempunagar, VV Mohalla, Hebbal)"
                : "Area / Landmark (optional)"
            }
            placeholderTextColor={hub.textSecondary}
            value={line2}
            onChangeText={setLine2}
          />

          {city === "Mysuru" && (
            <View style={styles.areaChipsWrap}>
              <Text style={[styles.areaHint, { color: hub.textSecondary }]}>
                Quick-select Mysuru Area:
              </Text>
              <View style={styles.areaChipsRow}>
                {MYSURU_AREAS.map((area) => {
                  const active = line2.trim().toLowerCase() === area.toLowerCase();
                  return (
                    <TouchableOpacity
                      key={area}
                      style={[
                        styles.areaChip,
                        {
                          backgroundColor: active ? hub.ctaBg : hub.surfaceTint,
                          borderColor: active ? hub.ctaBg : hub.borderColor,
                        },
                      ]}
                      onPress={() => setLine2(area)}
                    >
                      <Text
                        style={[
                          styles.areaChipText,
                          { color: active ? hub.ctaText : hub.textPrimary },
                        ]}
                      >
                        {area}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          <Text style={[styles.label, { color: hub.textSecondary }]}>
            Pincode *
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: hub.inputBg,
                borderColor: hub.borderColor,
                color: hub.textPrimary,
              },
            ]}
            placeholder="Pincode * (6 digits)"
            placeholderTextColor={hub.textSecondary}
            keyboardType="number-pad"
            maxLength={6}
            value={pincode}
            onChangeText={(t) =>
              setPincode(t.replace(/[^0-9]/g, "").slice(0, 6))
            }
          />

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleSave}
            disabled={loading}
            style={[styles.primaryBtn, { backgroundColor: hub.ctaBg }]}
          >
            {loading ? (
              <ActivityIndicator color={hub.ctaText} />
            ) : (
              <Text style={[styles.btnText, { color: hub.ctaText }]}>
                {editingId ? "Update Customer" : "Add Customer"}
              </Text>
            )}
          </TouchableOpacity>

          {editingId ? (
            <TouchableOpacity
              onPress={clearForm}
              style={[
                styles.secondaryBtn,
                {
                  backgroundColor: hub.surfaceTint,
                  borderColor: hub.borderColor,
                },
              ]}
            >
              <Text
                style={{
                  color: hub.textPrimary,
                  textAlign: "center",
                  fontWeight: "700",
                  fontSize: 15,
                }}
              >
                Cancel
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {/* CUSTOMER LIST */}
        <View
          style={[
            styles.card,
            { backgroundColor: hub.cardBg, borderColor: hub.borderColor },
          ]}
        >
          <View style={styles.listHeader}>
            <Text style={[styles.cardTitle, { color: hub.textPrimary }]}>
              Customers ({customers.length})
            </Text>
            <TouchableOpacity onPress={loadCustomers}>
              <Text
                style={{
                  color: hub.accentText,
                  fontWeight: "700",
                  fontSize: 14,
                }}
              >
                Refresh
              </Text>
            </TouchableOpacity>
          </View>

          {customers.length === 0 ? (
            <Text
              style={{
                color: hub.textSecondary,
                textAlign: "center",
                marginTop: 12,
                fontSize: 15,
              }}
            >
              No customers yet
            </Text>
          ) : (
            customers.map((u, index) => (
              <View
                key={u.id}
                style={[
                  styles.customerRow,
                  {
                    backgroundColor: hub.surfaceTint,
                    borderColor: hub.borderColor,
                    borderLeftColor: hub.accent,
                    borderLeftWidth: 3,
                  },
                ]}
              >
                <Text style={[styles.sno, { color: hub.textSecondary }]}>
                  S.No {index + 1} · ID: {u.id}
                </Text>
                <Text style={[styles.cName, { color: hub.textPrimary }]}>
                  {u.name}
                </Text>
                <Text style={[styles.shopName, { color: hub.accentText }]}>
                  {u.shopName || "-"}
                </Text>
                <Text
                  style={{
                    color: hub.textSecondary,
                    fontSize: 14,
                    marginTop: 4,
                  }}
                >
                  {u.phone}
                  {u.alternatePhone ? ` | Alt: ${u.alternatePhone}` : ""}
                </Text>
                <Text
                  style={{
                    color: hub.textSecondary,
                    fontSize: 13,
                    marginTop: 2,
                  }}
                >
                  {u.email}
                </Text>
                {u.address ? (
                  <Text
                    style={{
                      color: hub.textPrimary,
                      fontSize: 14,
                      marginTop: 6,
                      lineHeight: 20,
                    }}
                  >
                    {u.address.line1}
                    {u.address.line2 ? ", " + u.address.line2 : ""},{" "}
                    {u.address.city}, {u.address.state} - {u.address.pincode}
                  </Text>
                ) : (
                  <Text
                    style={{
                      color: hub.textSecondary,
                      fontSize: 13,
                      marginTop: 4,
                    }}
                  >
                    No address saved
                  </Text>
                )}

                <View style={{ flexDirection: "row", gap: 10, marginTop: 12 }}>
                  <TouchableOpacity
                    onPress={() => handleEdit(u.id)}
                    style={[
                      styles.smallBtn,
                      { backgroundColor: hub.ctaBg },
                    ]}
                  >
                    <Text style={[styles.smallText, { color: hub.ctaText }]}>
                      Edit
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleDelete(u.id)}
                    style={[
                      styles.smallBtn,
                      {
                        backgroundColor: hub.dangerBg,
                        borderWidth: 1,
                        borderColor: hub.dangerText,
                      },
                    ]}
                  >
                    <Text style={[styles.smallText, { color: hub.dangerText }]}>
                      Delete
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>

      {/* STATE PICKER MODAL */}
      <Modal
        visible={stateModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setStateModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalSheet,
              {
                backgroundColor: hub.cardBg,
                borderColor: hub.borderColor,
              },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: hub.textPrimary }]}>
                Select State
              </Text>
              <TouchableOpacity onPress={() => setStateModalVisible(false)}>
                <Text
                  style={[styles.modalClose, { color: hub.textSecondary }]}
                >
                  Close
                </Text>
              </TouchableOpacity>
            </View>

            <View
              style={[
                styles.modalSearchWrap,
                {
                  backgroundColor: hub.inputBg,
                  borderColor: hub.borderColor,
                },
              ]}
            >
              <AppIcon
                name="search"
                size={16}
                color={hub.accentText}
                style={{ marginRight: 8 }}
              />
              <TextInput
                style={[styles.modalSearchInput, { color: hub.textPrimary }]}
                placeholder="Search state..."
                placeholderTextColor={hub.textSecondary}
                value={stateSearch}
                onChangeText={setStateSearch}
              />
            </View>

            <ScrollView style={{ maxHeight: 340 }}>
              {filteredStates.map((s) => {
                const selected = state === s;
                return (
                  <TouchableOpacity
                    key={s}
                    style={[
                      styles.modalItem,
                      {
                        borderBottomColor: hub.borderColor,
                        backgroundColor: selected
                          ? hub.accentSoft
                          : "transparent",
                      },
                    ]}
                    onPress={() => {
                      if (s !== state) {
                        setState(s);
                        setCity("");
                      }
                      setStateModalVisible(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.modalItemText,
                        {
                          color: selected ? hub.accentText : hub.textPrimary,
                          fontWeight: selected ? "700" : "500",
                        },
                      ]}
                    >
                      {s}
                    </Text>
                    {selected && (
                      <Text style={{ color: hub.accentText, fontWeight: "700" }}>
                        Selected
                      </Text>
                    )}
                  </TouchableOpacity>
                );
              })}
              {filteredStates.length === 0 && (
                <Text
                  style={{
                    color: hub.textSecondary,
                    textAlign: "center",
                    paddingVertical: 20,
                    fontSize: 15,
                  }}
                >
                  No state matched "{stateSearch}"
                </Text>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* CITY PICKER MODAL (FILTERED BY SELECTED STATE) */}
      <Modal
        visible={cityModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setCityModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalSheet,
              {
                backgroundColor: hub.cardBg,
                borderColor: hub.borderColor,
              },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: hub.textPrimary }]}>
                Cities in {state}
              </Text>
              <TouchableOpacity onPress={() => setCityModalVisible(false)}>
                <Text
                  style={[styles.modalClose, { color: hub.textSecondary }]}
                >
                  Close
                </Text>
              </TouchableOpacity>
            </View>

            <View
              style={[
                styles.modalSearchWrap,
                {
                  backgroundColor: hub.inputBg,
                  borderColor: hub.borderColor,
                },
              ]}
            >
              <AppIcon
                name="search"
                size={16}
                color={hub.accentText}
                style={{ marginRight: 8 }}
              />
              <TextInput
                style={[styles.modalSearchInput, { color: hub.textPrimary }]}
                placeholder={`Search city in ${state}...`}
                placeholderTextColor={hub.textSecondary}
                value={citySearch}
                onChangeText={setCitySearch}
              />
            </View>

            <ScrollView style={{ maxHeight: 340 }}>
              {filteredCities.map((c) => {
                const selected = city === c;
                return (
                  <TouchableOpacity
                    key={c}
                    style={[
                      styles.modalItem,
                      {
                        borderBottomColor: hub.borderColor,
                        backgroundColor: selected
                          ? hub.accentSoft
                          : "transparent",
                      },
                    ]}
                    onPress={() => {
                      setCity(c);
                      setCityModalVisible(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.modalItemText,
                        {
                          color: selected ? hub.accentText : hub.textPrimary,
                          fontWeight: selected ? "700" : "500",
                        },
                      ]}
                    >
                      {c}
                    </Text>
                    {selected && (
                      <Text style={{ color: hub.accentText, fontWeight: "700" }}>
                        Selected
                      </Text>
                    )}
                  </TouchableOpacity>
                );
              })}
              {filteredCities.length === 0 && (
                <Text
                  style={{
                    color: hub.textSecondary,
                    textAlign: "center",
                    paddingVertical: 20,
                    fontSize: 15,
                  }}
                >
                  No city matched "{citySearch}"
                </Text>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 6,
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: HUB_THEME.radii.pill,
    borderWidth: 1,
  },
  backText: { fontSize: 14, fontWeight: "600" },
  scrollContent: {
    padding: 18,
    maxWidth: 680,
    width: "100%",
    alignSelf: "center",
  },
  titleRow: {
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
  kicker: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
  },
  title: { fontSize: 23, fontWeight: "800" },
  adminSub: { fontSize: 14, fontWeight: "700", marginTop: 4 },
  msgBanner: {
    padding: 12,
    borderRadius: HUB_THEME.radii.input,
    borderWidth: 1,
    marginTop: 14,
  },
  sectionTitle: { fontWeight: "800", fontSize: 18, marginBottom: 12 },
  label: { fontSize: 14, fontWeight: "600", marginBottom: 6, marginTop: 6 },
  card: {
    padding: 18,
    borderRadius: HUB_THEME.radii.card,
    borderWidth: 1,
    marginTop: 16,
  },
  listHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  cardTitle: { fontWeight: "800", fontSize: 18 },
  input: {
    borderWidth: 1,
    borderRadius: HUB_THEME.radii.input,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 10,
    fontSize: 16,
    outlineStyle: "none",
  },
  selectorBox: {
    borderWidth: 1,
    borderRadius: HUB_THEME.radii.input,
    padding: 13,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  selectorValue: { fontSize: 16, fontWeight: "600" },
  selectorPlaceholder: { fontSize: 15 },
  selectorArrow: { fontSize: 14, fontWeight: "700" },
  areaChipsWrap: {
    marginBottom: 12,
  },
  areaHint: {
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 8,
  },
  areaChipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  areaChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: HUB_THEME.radii.pill,
    borderWidth: 1,
  },
  areaChipText: {
    fontSize: 13,
    fontWeight: "600",
  },
  primaryBtn: {
    paddingVertical: 15,
    borderRadius: HUB_THEME.radii.input,
    alignItems: "center",
    marginTop: 12,
  },
  secondaryBtn: {
    paddingVertical: 14,
    borderRadius: HUB_THEME.radii.input,
    borderWidth: 1,
    alignItems: "center",
    marginTop: 10,
  },
  btnText: { fontWeight: "700", fontSize: 16 },
  customerRow: {
    borderWidth: 1,
    borderRadius: HUB_THEME.radii.card,
    padding: 14,
    marginTop: 12,
  },
  sno: { fontWeight: "600", fontSize: 12 },
  cName: { fontWeight: "700", marginTop: 4, fontSize: 17 },
  shopName: { fontWeight: "700", marginTop: 2, fontSize: 15 },
  smallBtn: { paddingVertical: 8, paddingHorizontal: 18, borderRadius: HUB_THEME.radii.input },
  smallText: { fontSize: 14, fontWeight: "700" },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(36, 34, 36, 0.55)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: 1,
    padding: 20,
    maxWidth: 680,
    width: "100%",
    alignSelf: "center",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  modalTitle: { fontSize: 18, fontWeight: "800" },
  modalClose: { fontSize: 15, fontWeight: "700" },
  modalSearchWrap: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: HUB_THEME.radii.input,
    paddingHorizontal: 12,
    marginBottom: 10,
  },
  modalSearchInput: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 15,
    outlineStyle: "none",
  },
  modalItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderRadius: 8,
  },
  modalItemText: { fontSize: 16 },
});