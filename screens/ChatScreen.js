// screens/ChatScreen.js
import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Image,
  Modal,
} from "react-native";

export default function ChatScreen({ navigation, route }) {
  const { currentUser, chatUser, db } = route.params;

  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [showImageModal, setShowImageModal] = useState(false);

  const flatRef = useRef(null);

  useEffect(() => {
    if (!currentUser || !chatUser) {
      navigation.replace("Home");
      return;
    }

    loadMessages();
    markRead();

    const interval = setInterval(() => loadMessages(), 1500);
    return () => clearInterval(interval);
  }, []);

  const loadMessages = async () => {
    try {
      const list = await db.getAllAsync(
        `SELECT * FROM messages
         WHERE (senderId = ? AND receiverId = ?) 
         OR (senderId = ? AND receiverId = ?)
         ORDER BY timestamp ASC`,
        [currentUser.id, chatUser.id, chatUser.id, currentUser.id]
      );
      setMessages(list);
    } catch (err) {
      console.log("Chat loadMessages error:", err);
    } finally {
      setLoading(false);
    }
  };

  const markRead = async () => {
    try {
      await db.runAsync(
        `UPDATE messages SET isRead = 1 
         WHERE senderId = ? AND receiverId = ? AND isRead = 0`,
        [chatUser.id, currentUser.id]
      );
    } catch {}
  };

  const send = async () => {
    if (!text.trim()) return;

    try {
      await db.runAsync(
        `INSERT INTO messages (senderId, receiverId, message, timestamp, isRead)
         VALUES (?, ?, ?, datetime('now','localtime'), 0)`,
        [currentUser.id, chatUser.id, text.trim()]
      );

      setText("");
      await loadMessages();
      setTimeout(() => flatRef.current?.scrollToEnd({ animated: true }), 80);
    } catch (err) {
      console.log("Send error:", err);
    }
  };

  const formatTime = (ts) => {
    const d = new Date(ts);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const formatDate = (ts) => {
    const d = new Date(ts);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    if (d.toDateString() === today.toDateString()) return "Today";
    if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
    return d.toLocaleDateString([], { month: "short", day: "numeric" });
  };

  // 🔥 Identify last message YOU sent
  const lastMyMessageId =
    messages.filter((m) => m.senderId === currentUser.id).slice(-1)[0]?.id || null;

  const renderItem = ({ item, index }) => {
    const isMe = item.senderId === currentUser.id;
    const prev = index > 0 ? messages[index - 1] : null;
    const showDate = !prev || formatDate(prev.timestamp) !== formatDate(item.timestamp);

    const isLastMyMessage = isMe && item.id === lastMyMessageId;

    return (
      <>
        {showDate && (
          <View style={styles.dateWrap}>
            <Text style={styles.dateText}>{formatDate(item.timestamp)}</Text>
          </View>
        )}

        <View style={[styles.row, isMe ? styles.rowMe : styles.rowThem]}>
          <View style={[styles.bubble, isMe ? styles.bubbleMe : styles.bubbleThem]}>
            <Text style={[styles.msgText, isMe ? styles.msgMe : styles.msgThem]}>
              {item.message}
            </Text>
            <Text style={[styles.msgTime, isMe ? styles.timeMe : styles.timeThem]}>
              {formatTime(item.timestamp)}
            </Text>

            {/* 👀 SEEN / UNREAD STATUS */}
            {isLastMyMessage && (
              <Text style={styles.msgStatus}>
                {item.isRead ? "Seen" : "Unread"}
              </Text>
            )}
          </View>
        </View>
      </>
    );
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>⬅</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setShowImageModal(true)}>
          {chatUser.profilePhoto ? (
            <Image source={{ uri: chatUser.profilePhoto }} style={styles.headerAvatar} />
          ) : (
            <View style={styles.headerAvatar}>
              <Text style={styles.headerLetter}>{chatUser.fullName[0]}</Text>
            </View>
          )}
        </TouchableOpacity>

        <Text style={styles.headerName}>{chatUser.fullName}</Text>
      </View>

      {/* IMAGE ZOOM */}
      <Modal visible={showImageModal} transparent animationType="fade">
        <TouchableOpacity style={styles.modalContainer} onPress={() => setShowImageModal(false)}>
          {chatUser.profilePhoto ? (
            <Image source={{ uri: chatUser.profilePhoto }} style={styles.modalImage} />
          ) : (
            <View style={styles.modalPlaceholder}>
              <Text style={styles.modalInitial}>{chatUser.fullName[0]}</Text>
            </View>
          )}
        </TouchableOpacity>
      </Modal>

      {/* MESSAGES */}
      <FlatList
        ref={flatRef}
        data={messages}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        onContentSizeChange={() => flatRef.current?.scrollToEnd({ animated: true })}
      />

      {/* INPUT */}
      <View style={styles.inputRow}>
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="Message..."
          placeholderTextColor="#999"
          style={styles.input}
          multiline
        />
        <TouchableOpacity onPress={send} disabled={!text.trim()} style={[styles.sendBtn, !text.trim() && styles.disabledSend]}>
          <Text style={styles.sendText}>➤</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

/* -------------------- STYLES -------------------- */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0F1A1A", // deep futuristic green-black
  },

  /* ---------------- HEADER ---------------- */
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 55,
    paddingBottom: 18,
    paddingHorizontal: 18,
    backgroundColor: "linear-gradient(135deg, #00FFC6, #009F8C)",
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    shadowColor: "#00FFC6",
    shadowOpacity: 0.35,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 20,
    elevation: 12,
  },

  back: {
    fontSize: 24,
    marginRight: 12,
    color: "#003B35",
    fontWeight: "800",
  },

  headerAvatar: {
    width: 58,
    height: 58,
    borderRadius: 30,
    backgroundColor: "rgba(255,255,255,0.15)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
    borderWidth: 2,
    borderColor: "rgba(0,255,198,0.45)",
  },

  headerLetter: {
    fontSize: 23,
    fontWeight: "900",
    color: "#E0FFFA",
  },

  headerName: {
    fontSize: 20,
    fontWeight: "900",
    color: "#C8FFF5",
    letterSpacing: 1,
  },

  /* ---------------- LIST ---------------- */
  list: { padding: 14, paddingBottom: 100 },

  dateWrap: { alignItems: "center", marginVertical: 12 },

  dateText: {
    backgroundColor: "rgba(0,255,198,0.15)",
    paddingHorizontal: 18,
    paddingVertical: 6,
    borderRadius: 20,
    fontWeight: "700",
    color: "#A2FFF0",
    letterSpacing: 1,
  },

  /* ---------------- BUBBLES ---------------- */
  row: { maxWidth: "80%", marginVertical: 6 },
  rowMe: { alignSelf: "flex-end" },
  rowThem: { alignSelf: "flex-start" },

  bubble: {
    borderRadius: 25,
    paddingVertical: 12,
    paddingHorizontal: 16,
    shadowColor: "#00FFC6",
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 10,
    elevation: 5,
  },

  bubbleMe: {
    backgroundColor: "rgba(0,255,198,0.25)",
    borderBottomRightRadius: 5,
    backdropFilter: "blur(8px)",
  },

  bubbleThem: {
    backgroundColor: "rgba(255,255,255,0.11)",
    borderWidth: 1,
    borderColor: "rgba(0,255,198,0.2)",
    borderBottomLeftRadius: 5,
    backdropFilter: "blur(6px)",
  },

  msgText: { fontSize: 16 },
  msgMe: { color: "#E8FFFA" },
  msgThem: { color: "#C8FFF5" },

  msgTime: {
    fontSize: 11,
    marginTop: 5,
    opacity: 0.7,
  },
  timeMe: { color: "#A7FFF1", textAlign: "right" },
  timeThem: { color: "#7AD5C9" },

  msgStatus: {
    fontSize: 11,
    marginTop: 3,
    textAlign: "right",
    color: "#6FFFE1",
    opacity: 0.7,
    fontStyle: "italic",
  },

  /* ---------------- INPUT ---------------- */
  inputRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    backgroundColor: "rgba(255,255,255,0.1)",
    padding: 12,
    borderTopWidth: 1,
    borderColor: "rgba(0,255,198,0.22)",
    backdropFilter: "blur(15px)",
  },

  input: {
    flex: 1,
    backgroundColor: "rgba(0,255,198,0.15)",
    borderRadius: 30,
    paddingHorizontal: 20,
    paddingVertical: 12,
    fontSize: 17,
    maxHeight: 140,
    color: "#DFFFF7",
    borderWidth: 1,
    borderColor: "rgba(0,255,198,0.35)",
  },

  sendBtn: {
    backgroundColor: "#00FFC6",
    marginLeft: 10,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 30,
    shadowColor: "#00FFC6",
    shadowOpacity: 0.35,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 12,
    elevation: 8,
  },

  disabledSend: {
    backgroundColor: "rgba(0,255,198,0.35)",
  },

  sendText: { color: "#003630", fontWeight: "900", fontSize: 18 },

  /* ---------------- MODAL ---------------- */
  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0, 20, 20, 0.9)",
    justifyContent: "center",
    alignItems: "center",
  },

  modalImage: {
    width: 320,
    height: 320,
    borderRadius: 160,
    borderWidth: 4,
    borderColor: "#00FFC6",
  },

  modalPlaceholder: {
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: "rgba(0,255,198,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },

  modalInitial: {
    fontSize: 110,
    fontWeight: "900",
    color: "#EFFFFA",
  },
});
