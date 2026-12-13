import React, { useCallback, useEffect, useState } from "react";
import {
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { sendLocalPushNotification } from "../services/pushNotificationService";
import AppIcon from "../components/AppIcon";
import { useAppTheme } from "../context/ThemeContext";

export default function NotificationsScreen({ navigation }) {
  const { colors, isDark } = useAppTheme();
  const cardBorder = isDark ? "#0284C7" : colors.border;
  const activeBtnText = isDark ? "#0B1120" : "#FFFFFF";

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [toast, setToast] = useState("");

  const load = useCallback(async () => {
    try {
      const s = await AsyncStorage.getItem("my_notifications");
      setNotifications(s ? JSON.parse(s) : []);
    } catch (e) {}
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
    const u = navigation.addListener("focus", load);
    return u;
  }, [navigation, load]);

  const saveNotifs = async (list) => {
    setNotifications(list);
    await AsyncStorage.setItem("my_notifications", JSON.stringify(list));
  };

  const markAllRead = () =>
    saveNotifs(notifications.map((n) => ({ ...n, read: true })));

  const sendReply = async () => {
    if (!selected || !replyText.trim()) return;
    try {
      const s = await AsyncStorage.getItem("chat_messages");
      const chats = s ? JSON.parse(s) : [];
      const ownerMsg = {
        id: Date.now(),
        sender: "owner",
        text: replyText.trim(),
        createdAt: new Date().toISOString(),
      };
      await AsyncStorage.setItem(
        "chat_messages",
        JSON.stringify([...chats, ownerMsg])
      );
      sendLocalPushNotification("Shop Replied", replyText.trim(), {
        screen: "Chat",
      });
      await saveNotifs(
        notifications.map((n) =>
          n.id === selected.id ? { ...n, read: true, replied: true } : n
        )
      );
    } catch (e) {}
    setSelected(null);
    setReplyText("");
    setToast("Reply sent to customer");
    setTimeout(() => setToast(""), 2500);
  };

  const unread = notifications.filter((n) => !n.read).length;

  if (loading) {
    return (
      <SafeAreaView
        style={[styles.center, { backgroundColor: colors.background }]}
      >
        <View
          style={[
            styles.iconBadge,
            {
              backgroundColor: colors.surface,
              borderColor: cardBorder,
            },
          ]}
        >
          <AppIcon name="bell" size={28} color={colors.primary} />
        </View>
        <Text style={[styles.muted, { color: colors.textSecondary }]}>
          Loading notifications...
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <View style={styles.box}>
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.title, { color: colors.text }]}>
              Notifications
            </Text>
            <Text style={[styles.muted, { color: colors.textSecondary }]}>
              {unread > 0 ? `${unread} unread` : "All caught up"}
            </Text>
          </View>
          {unread > 0 && (
            <TouchableOpacity
              style={[
                styles.markReadBtn,
                {
                  backgroundColor: colors.surface,
                  borderColor: cardBorder,
                },
              ]}
              onPress={markAllRead}
            >
              <Text style={[styles.markRead, { color: colors.primary }]}>
                Mark all read
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {notifications.length === 0 ? (
          <View style={styles.center}>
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
                  styles.iconBadge,
                  {
                    backgroundColor: colors.surfaceAlt,
                    borderColor: cardBorder,
                  },
                ]}
              >
                <AppIcon name="bell" size={28} color={colors.primary} />
              </View>
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                No Notifications Yet
              </Text>
              <Text style={[styles.empty, { color: colors.textSecondary }]}>
                When a customer asks a new question in Chat, it will appear here.
              </Text>
            </View>
          </View>
        ) : (
          <FlatList
            data={notifications}
            keyExtractor={(i) => String(i.id)}
            contentContainerStyle={{ paddingBottom: 24 }}
            renderItem={({ item }) => (
              <View
                style={[
                  styles.card,
                  {
                    backgroundColor: item.read
                      ? colors.surface
                      : colors.primarySoft,
                    borderColor: cardBorder,
                    borderLeftColor: item.read
                      ? cardBorder
                      : colors.primary,
                  },
                ]}
              >
                <Text style={[styles.cardTitle, { color: colors.text }]}>
                  {item.title}
                </Text>
                <Text style={[styles.body, { color: colors.textSecondary }]}>
                  {item.body}
                </Text>
                {item.date ? (
                  <Text style={[styles.date, { color: colors.textMuted }]}>
                    {item.date}
                  </Text>
                ) : null}

                {item.type === "chat" && !item.replied && (
                  <TouchableOpacity
                    activeOpacity={0.85}
                    style={[
                      styles.replyBtn,
                      { backgroundColor: colors.primary },
                    ]}
                    onPress={() => {
                      setSelected(item);
                      setReplyText("");
                    }}
                  >
                    <Text
                      style={{
                        color: activeBtnText,
                        fontWeight: "700",
                        fontSize: 15,
                      }}
                    >
                      Reply to Customer
                    </Text>
                  </TouchableOpacity>
                )}

                {item.replied && (
                  <Text
                    style={[styles.repliedText, { color: colors.badgeText }]}
                  >
                    Replied to this question
                  </Text>
                )}
              </View>
            )}
          />
        )}
      </View>

      {toast ? (
        <View
          style={[
            styles.toast,
            {
              backgroundColor: colors.surface,
              borderColor: colors.primary,
            },
          ]}
        >
          <Text
            style={{ color: colors.text, fontWeight: "700", fontSize: 14 }}
          >
            {toast}
          </Text>
        </View>
      ) : null}

      {selected && (
        <View style={styles.overlay}>
          <View
            style={[
              styles.modalCard,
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
                  backgroundColor: colors.primarySoft,
                  borderColor: colors.primary,
                },
              ]}
            >
              <AppIcon name="chat" size={28} color={colors.primary} />
            </View>
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              Reply to Customer
            </Text>
            <Text style={[styles.modalQ, { color: colors.textSecondary }]}>
              Customer asked:{"\n"}"{selected.body}"
            </Text>
            <TextInput
              style={[
                styles.replyInput,
                {
                  backgroundColor: colors.inputBg,
                  borderColor: cardBorder,
                  color: colors.text,
                },
              ]}
              placeholder="Type your answer here..."
              placeholderTextColor={colors.textMuted}
              multiline
              value={replyText}
              onChangeText={setReplyText}
            />
            <TouchableOpacity
              activeOpacity={0.85}
              style={[
                styles.sendReplyBtn,
                { backgroundColor: colors.primary },
              ]}
              onPress={sendReply}
            >
              <Text
                style={{
                  color: activeBtnText,
                  fontWeight: "700",
                  fontSize: 16,
                }}
              >
                Send Reply
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.85}
              style={[
                styles.cancelBtn,
                {
                  backgroundColor: colors.surfaceAlt,
                  borderColor: cardBorder,
                },
              ]}
              onPress={() => setSelected(null)}
            >
              <Text
                style={{ color: colors.text, fontWeight: "700", fontSize: 15 }}
              >
                Cancel
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  box: {
    flex: 1,
    padding: 16,
    maxWidth: 680,
    width: "100%",
    alignSelf: "center",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  title: { fontSize: 23, fontWeight: "700" },
  muted: { marginTop: 4, fontSize: 14 },
  markReadBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1.2,
  },
  markRead: { fontWeight: "700", fontSize: 14 },
  emptyCard: {
    width: "100%",
    maxWidth: 400,
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 28,
    alignItems: "center",
  },
  iconBadge: {
    width: 60,
    height: 60,
    borderRadius: 16,
    borderWidth: 1.2,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyTitle: { fontSize: 20, fontWeight: "700", marginTop: 14 },
  empty: {
    marginTop: 8,
    textAlign: "center",
    fontSize: 15,
    lineHeight: 22,
  },
  card: {
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1.5,
    borderLeftWidth: 4,
  },
  cardTitle: { fontSize: 17, fontWeight: "700" },
  body: { marginTop: 6, fontSize: 15, lineHeight: 22 },
  date: { marginTop: 8, fontSize: 13 },
  replyBtn: {
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 12,
  },
  repliedText: {
    fontWeight: "700",
    fontSize: 13,
    marginTop: 10,
  },
  toast: {
    position: "absolute",
    bottom: 30,
    left: 20,
    right: 20,
    maxWidth: 420,
    alignSelf: "center",
    padding: 13,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: "center",
  },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.65)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  modalCard: {
    borderRadius: 18,
    borderWidth: 1.5,
    padding: 24,
    alignItems: "center",
    width: "92%",
    maxWidth: 420,
  },
  modalTitle: { fontSize: 20, fontWeight: "700", marginTop: 12 },
  modalQ: {
    textAlign: "center",
    marginTop: 8,
    fontSize: 15,
    lineHeight: 22,
  },
  replyInput: {
    width: "100%",
    minHeight: 84,
    borderWidth: 1.5,
    borderRadius: 10,
    padding: 12,
    marginTop: 14,
    fontSize: 16,
    textAlignVertical: "top",
    outlineStyle: "none",
  },
  sendReplyBtn: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 14,
    width: "100%",
  },
  cancelBtn: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
    width: "100%",
    borderWidth: 1.2,
  },
});