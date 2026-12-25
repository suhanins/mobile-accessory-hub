import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { API_BASE_URL } from "../constants/api";
import AppIcon from "../src/components/AppIcon";
import { useAppTheme } from "../src/context/ThemeContext";
import { getHubTokens, HUB_THEME } from "../theme/hubTheme";

function timeOf(msg) {
  if (!msg.createdAt) return "";
  const d = new Date(msg.createdAt);
  if (Number.isNaN(d.getTime())) return "";
  let h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, "0");
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h}:${m} ${ampm}`;
}

export default function OwnerChatScreen({ navigation }) {
  const { colors, isDark } = useAppTheme();
  const hub = getHubTokens(colors, isDark);

  const [inbox, setInbox] = useState([]);
  const [sent, setSent] = useState([]);
  const [tab, setTab] = useState("inbox");
  const [selected, setSelected] = useState(null);
  const [threadType, setThreadType] = useState("pending");
  const [displayMessages, setDisplayMessages] = useState([]);
  const [input, setInput] = useState("");
  const listRef = useRef(null);

  const loadAll = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/chat/all`);
      if (!res.ok) return;
      const rawData = await res.json();
      const allMsgs = Array.isArray(rawData) ? rawData : [];

      // Group messages by userId
      const byUser = {};
      for (const m of allMsgs) {
        if (!m || !m.userId) continue;
        if (!byUser[m.userId]) {
          byUser[m.userId] = {
            userId: m.userId,
            name: m.customerName || "Customer",
            shopName: m.shopName || "",
            phone: m.phone || "",
            messages: [],
          };
        }
        byUser[m.userId].messages.push(m);
      }

      const inboxList = [];
      const sentList = [];

      Object.values(byUser).forEach((group) => {
        const msgs = [...group.messages].sort(
          (a, b) =>
            (new Date(a.createdAt || 0).getTime() || Number(a.id) || 0) -
            (new Date(b.createdAt || 0).getTime() || Number(b.id) || 0)
        );
        group.messages = msgs;

        const lastOwnerIdx = msgs.reduce(
          (acc, m, idx) => (m.sender === "owner" ? idx : acc),
          -1
        );

        const pending = msgs.filter((m, idx) => {
          if (m.sender !== "customer") return false;
          if (m.replied || idx < lastOwnerIdx) return false;
          if (m.needsReply === true) return true;
          const nextMsg = msgs[idx + 1];
          if (!nextMsg) return true;
          if (
            nextMsg.sender === "bot" &&
            (nextMsg.text || "").toLowerCase().includes("owner has been notified")
          ) {
            return true;
          }
          if (nextMsg.sender === "customer") return true;
          return false;
        });

        const ownerReplies = msgs.filter((m) => m.sender === "owner");
        const repliedQuestions = msgs.filter(
          (m, idx) =>
            m.sender === "customer" && (m.replied || idx < lastOwnerIdx)
        );

        if (pending.length > 0) {
          const latestPending = pending[pending.length - 1];
          inboxList.push({
            ...group,
            question: latestPending,
            pendingMessages: pending,
            pendingCount: pending.length,
            lastTime: latestPending.createdAt,
          });
        }

        if (ownerReplies.length > 0) {
          const latestReply = ownerReplies[ownerReplies.length - 1];
          const latestQ = repliedQuestions[repliedQuestions.length - 1] || null;
          sentList.push({
            ...group,
            question: latestQ,
            reply: latestReply,
            lastTime: latestReply.createdAt,
          });
        }
      });

      inboxList.sort(
        (a, b) =>
          (new Date(b.lastTime || 0).getTime() || 0) -
          (new Date(a.lastTime || 0).getTime() || 0)
      );
      sentList.sort(
        (a, b) =>
          (new Date(b.lastTime || 0).getTime() || 0) -
          (new Date(a.lastTime || 0).getTime() || 0)
      );
      setInbox(inboxList);
      setSent(sentList);
    } catch (e) {
      console.log("OwnerChat load error:", e);
    }
  }, []);

  useEffect(() => {
    loadAll();
    const u = navigation?.addListener?.("focus", loadAll);
    return u;
  }, [navigation, loadAll]);

  const openPending = (item) => {
    setSelected(item);
    setThreadType("pending");
    setDisplayMessages(item.pendingMessages || []);
  };

  const openSent = (item) => {
    setSelected(item);
    setThreadType("sent");
    const lastOwnerIdx = item.messages.reduce(
      (acc, m, idx) => (m.sender === "owner" ? idx : acc),
      -1
    );
    const thread = item.messages.filter(
      (m, idx) =>
        (m.sender === "customer" && (m.replied || idx < lastOwnerIdx)) ||
        m.sender === "owner"
    );
    setDisplayMessages(thread);
  };

  const sendReply = async () => {
    const text = input.trim();
    if (!text || !selected) return;
    const latestPending = displayMessages[displayMessages.length - 1];

    try {
      await fetch(`${API_BASE_URL}/api/chat/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: selected.userId,
          sender: "owner",
          text,
          needsReply: false,
          replied: true,
          replyToId: latestPending?.id || null,
          replyToText: latestPending?.text || null,
        }),
      });

      try {
        await fetch(`${API_BASE_URL}/api/chat/mark-replied/${selected.userId}`, {
          method: "PUT",
        });
      } catch {}

      setInput("");
      setSelected(null);
      setDisplayMessages([]);
      setTab("sent");
      loadAll();
    } catch (e) {
      console.log("Owner reply error:", e);
    }
  };

  const renderMsg = ({ item }) => {
    const isOwner = item.sender === "owner";
    const isBot = item.sender === "bot";
    return (
      <View style={[styles.row, isOwner ? styles.rowRight : styles.rowLeft]}>
        <View
          style={[
            styles.bubble,
            isOwner
              ? { backgroundColor: hub.ctaBg, borderBottomRightRadius: 4 }
              : isBot
              ? {
                  backgroundColor: hub.surfaceTint,
                  borderColor: hub.borderColor,
                  borderWidth: 1,
                  borderBottomLeftRadius: 4,
                }
              : {
                  backgroundColor: hub.cardBg,
                  borderColor: hub.borderColor,
                  borderWidth: 1,
                  borderBottomLeftRadius: 4,
                },
          ]}
        >
          {!isOwner && (
            <Text style={[styles.who, { color: hub.textSecondary }]}>
              {isBot ? "Auto-reply" : "Customer"}
            </Text>
          )}
          {isOwner && (
            <Text style={[styles.whoOwner, { color: hub.ctaText }]}>
              You (Owner)
            </Text>
          )}
          {item.replyToText ? (
            <View
              style={[
                styles.quoteBox,
                {
                  backgroundColor: isDark
                    ? "rgba(255,255,255,0.08)"
                    : "rgba(36,34,36,0.06)",
                  borderLeftColor: isOwner ? hub.accent : hub.accent,
                },
              ]}
            >
              <Text
                style={[
                  styles.quoteText,
                  { color: isOwner ? hub.ctaText : hub.textSecondary },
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
              { color: isOwner ? hub.ctaText : hub.textPrimary },
            ]}
          >
            {item.text}
          </Text>
          <Text
            style={[
              styles.time,
              {
                color: isOwner ? hub.ctaText : hub.textSecondary,
                opacity: isOwner ? 0.8 : 1,
              },
            ]}
          >
            {timeOf(item)}
          </Text>
        </View>
      </View>
    );
  };

  if (selected) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: hub.pageBg }]}>
        <View
          style={[
            styles.header,
            {
              backgroundColor: hub.pageBg,
              borderBottomColor: hub.borderColor,
            },
          ]}
        >
          <View style={styles.headerTopRow}>
            <TouchableOpacity
              onPress={() => {
                setSelected(null);
                setDisplayMessages([]);
                loadAll();
              }}
              style={[
                styles.backBtn,
                {
                  backgroundColor: hub.cardBg,
                  borderColor: hub.borderColor,
                },
              ]}
            >
              <AppIcon
                name="arrow-left"
                size={15}
                color={hub.textPrimary}
                style={{ marginRight: 6 }}
              />
              <Text style={[styles.backText, { color: hub.textPrimary }]}>
                Back
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={[styles.headerTitle, { color: hub.textPrimary }]}>
            {selected.name}
          </Text>
          <Text style={[styles.headerSub, { color: hub.textSecondary }]}>
            {selected.shopName ? `${selected.shopName} · ` : ""}
            {selected.phone ? `${selected.phone} · ` : ""}
            {threadType === "pending"
              ? "Replying to pending question"
              : "Replied conversation"}
          </Text>
        </View>

        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          keyboardVerticalOffset={90}
        >
          <FlatList
            ref={listRef}
            data={displayMessages}
            keyExtractor={(m) => String(m.id)}
            renderItem={renderMsg}
            contentContainerStyle={styles.chatListContent}
            onContentSizeChange={() =>
              listRef.current?.scrollToEnd({ animated: false })
            }
          />
          {threadType === "pending" ? (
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
                  placeholder={`Reply to ${selected.name}...`}
                  placeholderTextColor={hub.textSecondary}
                  value={input}
                  onChangeText={setInput}
                  onSubmitEditing={sendReply}
                  returnKeyType="send"
                />
                <TouchableOpacity
                  style={[
                    styles.sendBtn,
                    {
                      backgroundColor: input.trim()
                        ? hub.ctaBg
                        : hub.surfaceTint,
                      borderColor: input.trim()
                        ? hub.ctaBg
                        : hub.borderColor,
                    },
                  ]}
                  disabled={!input.trim()}
                  onPress={sendReply}
                >
                  <Text
                    style={[
                      styles.sendText,
                      {
                        color: input.trim()
                          ? hub.ctaText
                          : hub.textSecondary,
                      },
                    ]}
                  >
                    Send
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <View
              style={[
                styles.sentNote,
                {
                  backgroundColor: hub.accentSoft,
                  borderTopColor: hub.borderColor,
                },
              ]}
            >
              <Text
                style={{
                  color: hub.accentText,
                  fontSize: 14,
                  fontWeight: "700",
                }}
              >
                Already replied. This conversation is in Sent.
              </Text>
            </View>
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  const list = tab === "inbox" ? inbox : sent;
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: hub.pageBg }]}>
      <View
        style={[
          styles.header,
          {
            backgroundColor: hub.pageBg,
            borderBottomColor: hub.borderColor,
          },
        ]}
      >
        <View style={styles.headerTopRow}>
          <TouchableOpacity
            onPress={() => navigation?.goBack?.()}
            style={[
              styles.backBtn,
              {
                backgroundColor: hub.cardBg,
                borderColor: hub.borderColor,
              },
            ]}
          >
            <AppIcon
              name="arrow-left"
              size={15}
              color={hub.textPrimary}
              style={{ marginRight: 6 }}
            />
            <Text style={[styles.backText, { color: hub.textPrimary }]}>
              Dashboard
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.kickerRow}>
          <View style={[styles.roseBar, { backgroundColor: hub.accent }]} />
          <Text style={[styles.kicker, { color: hub.accentText }]}>
            OWNER CONSOLE
          </Text>
        </View>
        <Text style={[styles.headerTitle, { color: hub.textPrimary }]}>
          Chat Management
        </Text>
        <Text style={[styles.headerSub, { color: hub.textSecondary }]}>
          Inbox = need reply · Sent = already replied
        </Text>
      </View>

      <View
        style={[
          styles.tabRow,
          {
            backgroundColor: hub.cardBg,
            borderBottomColor: hub.borderColor,
          },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.tab,
            {
              backgroundColor: tab === "inbox" ? hub.ctaBg : hub.surfaceTint,
              borderColor: tab === "inbox" ? hub.ctaBg : hub.borderColor,
            },
          ]}
          onPress={() => setTab("inbox")}
        >
          <Text
            style={[
              styles.tabText,
              { color: tab === "inbox" ? hub.ctaText : hub.textPrimary },
            ]}
          >
            Inbox ({inbox.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.tab,
            {
              backgroundColor: tab === "sent" ? hub.ctaBg : hub.surfaceTint,
              borderColor: tab === "sent" ? hub.ctaBg : hub.borderColor,
            },
          ]}
          onPress={() => setTab("sent")}
        >
          <Text
            style={[
              styles.tabText,
              { color: tab === "sent" ? hub.ctaText : hub.textPrimary },
            ]}
          >
            Sent ({sent.length})
          </Text>
        </TouchableOpacity>
      </View>

      {list.length === 0 ? (
        <View style={styles.center}>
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
              <AppIcon name="chat" size={28} color={hub.accentText} />
            </View>
            <Text style={[styles.emptyTitle, { color: hub.textPrimary }]}>
              {tab === "inbox"
                ? "No Questions Waiting"
                : "No Replied Chats Yet"}
            </Text>
            <Text style={[styles.muted, { color: hub.textSecondary }]}>
              {tab === "inbox"
                ? "New customer questions will appear here. Auto-answered questions will not come here."
                : "When you reply from Inbox, that chat will move here."}
            </Text>
          </View>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.listScroll}>
          {list.map((item, idx) => (
            <TouchableOpacity
              key={idx}
              activeOpacity={0.85}
              style={[
                styles.inboxRow,
                {
                  backgroundColor: hub.cardBg,
                  borderColor: hub.borderColor,
                },
              ]}
              onPress={() =>
                tab === "inbox" ? openPending(item) : openSent(item)
              }
            >
              <View
                style={[
                  styles.avatar,
                  {
                    backgroundColor: hub.accentSoft,
                    borderColor: hub.borderColor,
                  },
                ]}
              >
                <AppIcon name="user" size={20} color={hub.accentText} />
              </View>

              <View style={{ flex: 1 }}>
                <View style={styles.rowHeader}>
                  <Text style={[styles.customerName, { color: hub.textPrimary }]}>
                    {item.name}
                  </Text>
                  <Text style={{ fontSize: 12, color: hub.textSecondary }}>
                    {item.lastTime
                      ? new Date(item.lastTime).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                        })
                      : ""}
                  </Text>
                </View>
                <Text
                  style={{
                    fontSize: 13,
                    color: hub.accentText,
                    fontWeight: "700",
                    marginTop: 2,
                  }}
                >
                  {item.shopName || "-"} · {item.phone || "-"}
                </Text>
                <Text
                  numberOfLines={1}
                  style={{
                    fontSize: 14,
                    color: hub.textSecondary,
                    marginTop: 4,
                  }}
                >
                  Q: {item.question?.text || ""}
                </Text>
                {tab === "sent" && item.reply ? (
                  <Text
                    numberOfLines={1}
                    style={{
                      fontSize: 13,
                      color: hub.accentText,
                      fontWeight: "600",
                      marginTop: 3,
                    }}
                  >
                    A: {item.reply.text}
                  </Text>
                ) : null}
              </View>

              {tab === "inbox" && (
                <View
                  style={[
                    styles.unreadDot,
                    { backgroundColor: hub.accent },
                  ]}
                >
                  <Text
                    style={{
                      color: "#FFFFFF",
                      fontSize: 12,
                      fontWeight: "800",
                    }}
                  >
                    {item.pendingCount || 1}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  headerTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: HUB_THEME.radii.pill,
    borderWidth: 1,
  },
  backText: { fontSize: 14, fontWeight: "600" },
  kickerRow: {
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
  headerTitle: { fontSize: 22, fontWeight: "800" },
  headerSub: { fontSize: 13, marginTop: 4 },
  tabRow: {
    flexDirection: "row",
    gap: 10,
    padding: 12,
    borderBottomWidth: 1,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: HUB_THEME.radii.pill,
    borderWidth: 1,
    alignItems: "center",
  },
  tabText: { fontWeight: "700", fontSize: 14 },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  emptyCard: {
    width: "100%",
    maxWidth: 420,
    borderRadius: HUB_THEME.radii.card,
    borderWidth: 1,
    padding: 28,
    alignItems: "center",
  },
  emptyIconBox: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  muted: {
    marginTop: 8,
    fontSize: 14,
    textAlign: "center",
    lineHeight: 21,
  },
  emptyTitle: { marginTop: 14, fontSize: 19, fontWeight: "800" },
  listScroll: {
    paddingTop: 12,
    paddingBottom: 30,
    maxWidth: 680,
    width: "100%",
    alignSelf: "center",
  },
  inboxRow: {
    flexDirection: "row",
    marginHorizontal: 14,
    marginBottom: 10,
    padding: 14,
    borderRadius: HUB_THEME.radii.card,
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  rowHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  customerName: {
    fontWeight: "700",
    fontSize: 16,
  },
  unreadDot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    justifyContent: "center",
    alignItems: "center",
  },
  chatListContent: {
    padding: 14,
    maxWidth: 680,
    width: "100%",
    alignSelf: "center",
  },
  row: { flexDirection: "row", marginVertical: 6 },
  rowRight: { justifyContent: "flex-end" },
  rowLeft: { justifyContent: "flex-start" },
  bubble: { maxWidth: "82%", borderRadius: HUB_THEME.radii.card, padding: 14 },
  who: { fontSize: 12, fontWeight: "700", marginBottom: 4 },
  whoOwner: { fontSize: 12, fontWeight: "700", marginBottom: 4 },
  quoteBox: {
    borderLeftWidth: 3,
    borderRadius: 6,
    padding: 8,
    marginBottom: 8,
  },
  quoteText: { fontSize: 13, fontStyle: "italic" },
  text: { fontSize: 16, lineHeight: 22 },
  time: { fontSize: 11, marginTop: 6, alignSelf: "flex-end" },
  inputRow: {
    padding: 12,
    borderTopWidth: 1,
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: HUB_THEME.radii.input,
    borderWidth: 1,
    fontSize: 16,
    outlineStyle: "none",
  },
  sendBtn: {
    marginLeft: 10,
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: HUB_THEME.radii.input,
    borderWidth: 1,
  },
  sendText: { fontSize: 16, fontWeight: "700" },
  sentNote: {
    padding: 14,
    alignItems: "center",
    borderTopWidth: 1,
  },
});