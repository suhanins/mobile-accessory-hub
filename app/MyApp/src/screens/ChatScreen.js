import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_BASE_URL } from "../../constants/api";
import AppIcon from "../components/AppIcon";
import { useAppTheme } from "../context/ThemeContext";
import { getHubTokens, HUB_THEME } from "../../theme/hubTheme";

const QUICK = [
  "When will my order arrive?",
  "Is Cash on Delivery (COD) available?",
  "What is the minimum order quantity?",
  "Can I get the owner's contact number?",
];

function getBotReply(text) {
  const t = text.toLowerCase();
  if (t.includes("hello") || t.includes("hi") || t.includes("hey") || t.includes("namaste"))
    return "Hello! Welcome to Mobile Accessory Hub. I am the shop auto-assistant. You can ask me about delivery, COD, stock and price here. If I cannot answer, the shop owner will reply in this same chat.";
  if (t.includes("owner number") || t.includes("owner contact") || t.includes("owner phone") || t.includes("owner mobile") || t.includes("contact number") || t.includes("phone number of owner"))
    return "Sorry, the owner's personal number is not shared for privacy. Please continue chatting here only. The owner will reply in this chat itself. You can also see shop address in your Profile page.";
  if (t.includes("cod") || t.includes("cash on delivery") || t.includes("payment") || t.includes("pay") || t.includes("upi") || t.includes("card") || t.includes("online payment"))
    return "Only Cash on Delivery (COD) is available in our shop. No UPI, card or online payment. You pay cash when your product is delivered to your shop.";
  if (t.includes("minimum") || t.includes("bulk") || t.includes("wholesale") || t.includes("quantity"))
    return "Minimum order is 10 pieces per product. Wholesale price is shown on the product page. For 50+ pieces, owner will give extra discount in chat.";
  if (t.includes("arrive") || t.includes("delivery") || t.includes("deliver") || t.includes("track"))
    return "Your order will be delivered within 5 working days. You can see expected delivery date in the Orders page. After receiving, tap Confirm Delivery there.";
  if (t.includes("stock") || t.includes("available") || t.includes("in stock"))
    return "GREEN 'In Stock' badge means product is available. RED 'Out of Stock' means not available. Available quantity is shown on product page.";
  if (t.includes("price") || t.includes("cost") || t.includes("how much"))
    return "Price shown on product page is the wholesale MRP. No extra delivery charge. Total is calculated by quantity x price in Cart and Buy page.";
  if (t.includes("return") || t.includes("refund") || t.includes("replace"))
    return "Sorry, return facility is not available in this shop. If product is damaged, please inform owner in this chat with photo. Owner will check and guide you.";
  if (t.includes("address") || t.includes("where is shop") || t.includes("location"))
    return "Your delivery will come to the shop address saved in your Profile. If you want to change address, please inform owner in this chat.";
  if (t.includes("cancel"))
    return "To cancel an order, please inform owner immediately in this chat with your Order ID from Orders page. Owner will confirm cancellation.";
  if (t.includes("thank"))
    return "You are welcome! If you need anything else, please type here. Owner will reply in this chat.";
  return null;
}

function timeOf(msg) {
  if (!msg.createdAt) return "";
  const d = new Date(msg.createdAt);
  let h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, "0");
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h}:${m} ${ampm}`;
}

const WELCOME_MSG = {
  id: "welcome",
  sender: "bot",
  text: "Hello! Welcome to Mobile Accessory Hub. Tap a quick question below or type your message.",
  createdAt: new Date().toISOString(),
};

async function getStoredUserId() {
  for (const key of ["user", "userData", "customer", "currentUser"]) {
    const raw = await AsyncStorage.getItem(key);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        const uid = parsed?.id || parsed?.userId || parsed?.user?.id;
        if (uid) return uid;
      } catch {}
    }
  }
  const directId = await AsyncStorage.getItem("userId");
  return directId ? Number(directId) : null;
}

export default function ChatScreen({ navigation }) {
  const { colors, isDark } = useAppTheme();
  const hub = getHubTokens(colors, isDark);

  const [messages, setMessages] = useState([WELCOME_MSG]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [typing, setTyping] = useState(false);
  const listRef = useRef(null);
  const userIdRef = useRef(null);

  const load = useCallback(async () => {
    try {
      const uid = await getStoredUserId();
      userIdRef.current = uid;
      if (!uid) {
        setMessages([WELCOME_MSG]);
        setLoading(false);
        return;
      }
      const res = await fetch(`${API_BASE_URL}/api/chat/user/${uid}`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data.length > 0 ? data : [WELCOME_MSG]);
      }
    } catch (e) {
      console.log("Chat load error:", e);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
    const unsub = navigation?.addListener?.("focus", load);
    return unsub;
  }, [load, navigation]);

  const postMessage = async (payload) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/chat/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const errText = await res.text();
        console.log("Chat send failed:", res.status, errText);
        return null;
      }
      return await res.json();
    } catch (e) {
      console.log("Chat network error:", e);
      return null;
    }
  };

  const sendText = async (text) => {
    const clean = (text || "").trim();
    if (!clean) return;

    let uid = userIdRef.current || (await getStoredUserId());
    userIdRef.current = uid;

    if (!uid) {
      if (Platform.OS === "web") {
        window.alert("Login Required: Customer ID not found. Please log out and log in again.");
      } else {
        Alert.alert("Login Required", "Customer ID not found. Please log out and log in again.");
      }
      return;
    }

    setInput("");
    const botAnswer = getBotReply(clean);
    const needsReply = !botAnswer;

    const tempId = `temp-${Date.now()}`;
    const optimisticMsg = {
      id: tempId,
      sender: "customer",
      text: clean,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev.filter((m) => m.id !== "welcome"), optimisticMsg]);

    const savedCustomerMsg = await postMessage({
      userId: uid,
      sender: "customer",
      text: clean,
      needsReply,
      replied: false,
    });

    if (savedCustomerMsg) {
      setMessages((prev) => prev.map((m) => (m.id === tempId ? savedCustomerMsg : m)));
    }

    setTyping(true);
    setTimeout(async () => {
      const replyText =
        botAnswer ||
        "Thank you for your message. The shop owner has been notified and will reply here soon. Please check this chat after some time.";

      const savedBotMsg = await postMessage({
        userId: uid,
        sender: "bot",
        text: replyText,
        needsReply: false,
        replied: false,
        replyToId: savedCustomerMsg?.id || null,
        replyToText: clean,
      });

      const botDisplayMsg = savedBotMsg || {
        id: `bot-${Date.now()}`,
        sender: "bot",
        text: replyText,
        replyToText: clean,
        createdAt: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, botDisplayMsg]);
      setTyping(false);
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 250);
    }, 600);
  };

  const renderItem = ({ item }) => {
    const isCustomer = item.sender === "customer";
    const isBot = item.sender === "bot";
    return (
      <View style={[styles.row, isCustomer ? styles.rowRight : styles.rowLeft]}>
        <View
          style={[
            styles.bubble,
            isCustomer
              ? {
                  backgroundColor: hub.ctaBg,
                  borderBottomRightRadius: 4,
                }
              : {
                  backgroundColor: hub.cardBg,
                  borderColor: hub.borderColor,
                  borderLeftColor: hub.accent,
                  borderLeftWidth: 3,
                  borderWidth: 1,
                  borderBottomLeftRadius: 4,
                },
          ]}
        >
          {!isCustomer && (
            <Text style={[styles.who, { color: hub.accentText }]}>
              {isBot ? "Auto-reply" : "Shop Owner"}
            </Text>
          )}
          {item.replyToText ? (
            <View
              style={[
                styles.quoteBox,
                {
                  backgroundColor: isCustomer
                    ? "rgba(255,255,255,0.12)"
                    : hub.surfaceTint,
                  borderLeftColor: isCustomer ? hub.ctaText : hub.accent,
                },
              ]}
            >
              <Text
                style={[
                  styles.quoteText,
                  { color: isCustomer ? hub.ctaText : hub.textSecondary },
                ]}
                numberOfLines={2}
              >
                {item.replyToText}
              </Text>
            </View>
          ) : null}
          <Text
            style={[
              styles.text,
              { color: isCustomer ? hub.ctaText : hub.textPrimary },
            ]}
          >
            {item.text}
          </Text>
          <Text
            style={[
              styles.time,
              {
                color: isCustomer
                  ? "rgba(255,255,255,0.75)"
                  : hub.textSecondary,
              },
            ]}
          >
            {timeOf(item)}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: hub.pageBg }]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={90}
      >
        {loading ? (
          <View style={styles.center}>
            <View
              style={[
                styles.loadingIconBox,
                {
                  backgroundColor: hub.cardBg,
                  borderColor: hub.borderColor,
                },
              ]}
            >
              <AppIcon name="chat" size={28} color={hub.accentText} />
            </View>
            <Text style={[styles.muted, { color: hub.textSecondary }]}>
              Loading messages...
            </Text>
          </View>
        ) : (
          <FlatList
            ref={listRef}
            data={messages}
            keyExtractor={(m) => String(m.id)}
            renderItem={renderItem}
            contentContainerStyle={styles.listContent}
            onContentSizeChange={() =>
              listRef.current?.scrollToEnd({ animated: false })
            }
            ListFooterComponent={
              typing ? (
                <Text style={[styles.typing, { color: hub.textSecondary }]}>
                  Shop is typing...
                </Text>
              ) : null
            }
          />
        )}

        <View
          style={[
            styles.quickBox,
            {
              backgroundColor: hub.cardBg,
              borderTopColor: hub.borderColor,
            },
          ]}
        >
          <View style={styles.quickInner}>
            <View style={styles.quickHeaderRow}>
              <View style={[styles.roseBar, { backgroundColor: hub.accent }]} />
              <Text style={[styles.quickTitle, { color: hub.textSecondary }]}>
                Tap a question:
              </Text>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 12 }}
            >
              {QUICK.map((q) => (
                <TouchableOpacity
                  key={q}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: hub.surfaceTint,
                      borderColor: hub.borderColor,
                    },
                  ]}
                  onPress={() => sendText(q)}
                >
                  <Text style={[styles.chipText, { color: hub.accentText }]}>
                    {q}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>

        <View
          style={[
            styles.inputRow,
            {
              backgroundColor: hub.cardBg,
              borderTopColor: hub.borderColor,
            },
          ]}
        >
          <View style={styles.inputInner}>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: hub.inputBg,
                  borderColor: hub.borderColor,
                  color: hub.textPrimary,
                },
              ]}
              placeholder="Type your message..."
              placeholderTextColor={hub.textSecondary}
              value={input}
              onChangeText={setInput}
              onSubmitEditing={() => sendText(input)}
              returnKeyType="send"
              editable={true}
            />
            <TouchableOpacity
              style={[
                styles.sendBtn,
                {
                  backgroundColor: input.trim() ? hub.ctaBg : hub.surfaceTint,
                  borderColor: input.trim() ? hub.ctaBg : hub.borderColor,
                },
              ]}
              disabled={!input.trim()}
              onPress={() => sendText(input)}
            >
              <Text
                style={[
                  styles.sendText,
                  { color: input.trim() ? hub.ctaText : hub.textSecondary },
                ]}
              >
                Send
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  loadingIconBox: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  muted: { marginTop: 12, fontSize: 15, textAlign: "center" },
  listContent: {
    padding: 14,
    maxWidth: 680,
    width: "100%",
    alignSelf: "center",
  },
  typing: {
    fontSize: 13,
    marginLeft: 8,
    marginTop: 6,
    fontStyle: "italic",
  },
  row: { flexDirection: "row", marginVertical: 6 },
  rowRight: { justifyContent: "flex-end" },
  rowLeft: { justifyContent: "flex-start" },
  bubble: {
    maxWidth: "82%",
    borderRadius: HUB_THEME.radii.card,
    padding: 14,
  },
  who: { fontSize: 12, fontWeight: "700", marginBottom: 4 },
  quoteBox: {
    borderLeftWidth: 3,
    borderRadius: 6,
    padding: 7,
    marginBottom: 8,
  },
  quoteText: { fontSize: 12, fontStyle: "italic" },
  text: { fontSize: 15, lineHeight: 22 },
  time: { fontSize: 11, marginTop: 6, alignSelf: "flex-end" },
  quickBox: {
    paddingTop: 10,
    paddingBottom: 8,
    borderTopWidth: 1,
  },
  quickInner: {
    maxWidth: 680,
    width: "100%",
    alignSelf: "center",
  },
  quickHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginLeft: 14,
    marginBottom: 8,
  },
  roseBar: {
    width: 4,
    height: 12,
    borderRadius: 2,
  },
  quickTitle: {
    fontSize: 13,
    fontWeight: "700",
  },
  chip: {
    marginRight: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: HUB_THEME.radii.pill,
    borderWidth: 1,
  },
  chipText: { fontSize: 14, fontWeight: "700" },
  inputRow: {
    padding: 10,
    borderTopWidth: 1,
    zIndex: 10,
  },
  inputInner: {
    flexDirection: "row",
    alignItems: "center",
    maxWidth: 680,
    width: "100%",
    alignSelf: "center",
  },
  input: {
    flex: 1,
    minHeight: 46,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: HUB_THEME.radii.pill,
    borderWidth: 1,
    fontSize: 16,
    outlineStyle: "none",
  },
  sendBtn: {
    marginLeft: 8,
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: HUB_THEME.radii.pill,
    borderWidth: 1,
  },
  sendText: { fontSize: 15, fontWeight: "700" },
});