import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  Image,
  TextInput,
} from "react-native";

export default function HomeScreen({ navigation, route }) {
  const { currentUser, db } = route.params;

  const [updatedUser, setUpdatedUser] = useState(currentUser); // <-- NEW
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [showImageModal, setShowImageModal] = useState(false);

  useEffect(() => {
    if (!currentUser) {
      navigation.replace("Login");
      return;
    }

    const refreshData = async () => {
      // 🔥 Refresh current user from DB
      const freshUser = await db.getFirstAsync(
        "SELECT * FROM users WHERE id = ?",
        [currentUser.id]
      );
      setUpdatedUser(freshUser);

      loadUsers();
    };

    const unsub = navigation.addListener("focus", refreshData);
    refreshData();
    return unsub;
  }, [navigation]);

  const filteredUsers = users.filter((u) =>
    u.fullName.toLowerCase().includes(searchText.toLowerCase())
  );

  const loadUsers = async () => {
    try {
      const list = await db.getAllAsync(
        `SELECT id, username, fullName, profilePhoto 
         FROM users WHERE id != ? ORDER BY fullName`,
        [currentUser.id]
      );

      const enhanced = await Promise.all(
        list.map(async (u) => {
          const lastMsg = await db.getFirstAsync(
            `SELECT message, timestamp, senderId FROM messages
             WHERE (senderId=? AND receiverId=?) OR (senderId=? AND receiverId=?)
             ORDER BY timestamp DESC LIMIT 1`,
            [currentUser.id, u.id, u.id, currentUser.id]
          );

          const unread = await db.getFirstAsync(
            `SELECT COUNT(*) AS count FROM messages 
             WHERE senderId=? AND receiverId=? AND isRead=0`,
            [u.id, currentUser.id]
          );

          return {
            ...u,
            lastMessage: lastMsg?.message || "No messages yet",
            lastMessageTime: lastMsg?.timestamp || null,
            isYou: lastMsg?.senderId === currentUser.id,
            unreadCount: unread?.count || 0,
          };
        })
      );

      setUsers(enhanced);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const openChat = (user) =>
    navigation.navigate("Chat", {
      currentUser: updatedUser,
      chatUser: user,
      db,
    });

  const openMenu = () =>
    navigation.navigate("Menu", { currentUser: updatedUser, db });

  const formatTime = (timestamp) => {
    if (!timestamp) return "";
    const d = new Date(timestamp);
    return `${String(d.getHours()).padStart(2, "0")}:${String(
      d.getMinutes()
    ).padStart(2, "0")}`;
  };

  const renderUser = ({ item }) => (
    <TouchableOpacity style={styles.chatCard} onPress={() => openChat(item)}>
      {item.profilePhoto ? (
        <Image source={{ uri: item.profilePhoto }} style={styles.avatar} />
      ) : (
        <View style={styles.avatar}>
          <Text style={styles.avatarLetter}>{item.fullName[0]}</Text>
        </View>
      )}

      <View style={{ flex: 1 }}>
        <View style={styles.rowTop}>
          <Text style={styles.name}>{item.fullName}</Text>
          {item.lastMessageTime && (
            <Text style={styles.time}>{formatTime(item.lastMessageTime)}</Text>
          )}
        </View>

        <View style={styles.rowBottom}>
          <Text numberOfLines={1} style={styles.preview}>
            {item.isYou ? "You: " : ""}
            {item.lastMessage}
          </Text>

          {item.unreadCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{item.unreadCount}</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  if (loading)
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#00C9A7" />
      </View>
    );

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => setShowImageModal(true)}>
          {updatedUser?.profilePhoto ? (
            <Image
              source={{ uri: updatedUser.profilePhoto }}
              style={styles.headerAvatar}
            />
          ) : (
            <View style={styles.headerAvatar}>
              <Text style={styles.headerLetter}>{updatedUser.fullName[0]}</Text>
            </View>
          )}
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={styles.headerSub}>Welcome</Text>
          <Text style={styles.headerTitle}>{updatedUser.fullName} 👋</Text>
        </View>

        <TouchableOpacity onPress={openMenu}>
          <Text style={styles.menuIcon}>≡</Text>
        </TouchableOpacity>
      </View>

      {/* SEARCH */}
      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search name..."
          value={searchText}
          onChangeText={setSearchText}
        />
        {searchText.length > 0 && (
          <TouchableOpacity onPress={() => setSearchText("")}>
            <Text style={styles.clearBtn}>✖</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* USER LIST */}
      <FlatList
        data={filteredUsers}
        keyExtractor={(u) => u.id.toString()}
        renderItem={renderUser}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={loadUsers} />
        }
        ListEmptyComponent={<Text style={styles.empty}>Nobody here 😅</Text>}
      />

      {/* PROFILE MODAL */}
      {showImageModal && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContentCentered}>
            <View style={styles.imageWrapper}>
              {updatedUser?.profilePhoto ? (
                <Image
                  source={{ uri: updatedUser.profilePhoto }}
                  style={styles.modalImage}
                />
              ) : (
                <View style={[styles.modalImage, styles.noPhotoPlaceholder]}>
                  <Text style={styles.noPhotoText}>
                    {updatedUser.fullName[0]}
                  </Text>
                </View>
              )}

              {/* Close button attached to image */}
              <TouchableOpacity
                style={styles.imageCloseButton}
                onPress={() => setShowImageModal(false)}
              >
                <Text style={styles.imageCloseText}>✖</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}
/* ------------------------ STYLES ------------------------ */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0F1A1A", // Premium dark aqua base
  },

  /* ---------------- HEADER ---------------- */
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 55,
    paddingBottom: 22,
    paddingHorizontal: 22,
    backgroundColor: "rgba(0,255,198,0.35)",
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    backdropFilter: "blur(12px)",
    shadowColor: "#00FFC6",
    shadowOpacity: 0.35,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 20,
    elevation: 12,
  },

  headerCenter: { flex: 1, marginLeft: 14 },

  menuButton: {
    padding: 12,
    borderRadius: 14,
  },

  menuIcon: {
    fontSize: 46,
    color: "#CFFFF3",
    fontWeight: "900",
  },

  headerAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "rgba(255,255,255,0.12)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "rgba(0,255,198,0.4)",
    shadowColor: "#00FFC6",
    shadowOpacity: 0.25,
    shadowRadius: 15,
    elevation: 5,
  },

  headerLetter: {
    color: "#E0FFF7",
    fontWeight: "900",
    fontSize: 22,
  },

  headerSub: {
    color: "#A2FFEE",
    fontSize: 15,
    opacity: 0.7,
  },

  headerTitle: {
    fontSize: 24,
    fontWeight: "900",
    color: "#DFFFF6",
    letterSpacing: 0.5,
  },

  /* ---------------- SEARCH BAR ---------------- */
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.08)",
    marginHorizontal: 22,
    marginTop: 16,
    paddingHorizontal: 16,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "rgba(0,255,198,0.25)",
    height: 50,
    backdropFilter: "blur(8px)",
    shadowColor: "#00FFC6",
    shadowOpacity: 0.15,
    shadowRadius: 12,
  },

  searchIcon: {
    fontSize: 18,
    marginRight: 8,
    color: "#9FFFE8",
  },

  searchInput: {
    flex: 1,
    fontSize: 16,
    color: "#CFFFF5",
  },

  clearBtn: {
    fontSize: 18,
    color: "#9FFFE8",
    marginLeft: 6,
  },

  /* ---------------- CHAT CARD ---------------- */
  chatCard: {
    flexDirection: "row",
    backgroundColor: "rgba(255,255,255,0.09)",
    padding: 18,
    marginHorizontal: 22,
    marginTop: 18,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: "rgba(0,255,198,0.25)",
    shadowColor: "#00FFC6",
    shadowOpacity: 0.18,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 14,
    elevation: 6,
    backdropFilter: "blur(7px)",
  },

  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "rgba(0,255,198,0.45)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
    shadowColor: "#00FFC6",
    shadowOpacity: 0.4,
    shadowRadius: 10,
  },

  avatarLetter: {
    color: "#001A15",
    fontSize: 19,
    fontWeight: "900",
  },

  rowTop: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  name: {
    fontSize: 17,
    fontWeight: "800",
    color: "#D8FFF6",
  },

  time: {
    fontSize: 13,
    color: "#8EE4D4",
  },

  rowBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
  },

  preview: {
    flex: 1,
    color: "#A9F7E7",
    opacity: 0.75,
  },

  badge: {
    backgroundColor: "rgba(0,255,198,0.45)",
    minWidth: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
    shadowColor: "#00FFC6",
    shadowOpacity: 0.35,
    shadowRadius: 12,
  },

  badgeText: {
    color: "#001A14",
    fontSize: 11,
    fontWeight: "900",
  },

  empty: {
    textAlign: "center",
    fontSize: 17,
    marginTop: 40,
    color: "#A9FFF1",
    opacity: 0.6,
  },

  /* ---------------- MODAL ---------------- */
  modalOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(0, 25, 25, 0.92)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 999,
    backdropFilter: "blur(10px)",
  },

  modalContentCentered: {
    justifyContent: "center",
    alignItems: "center",
  },

  modalImage: {
    width: 270,
    height: 270,
    borderRadius: 135,
    borderWidth: 3,
    borderColor: "rgba(0,255,198,0.7)",
    shadowColor: "#00FFC6",
    shadowOpacity: 0.5,
    shadowRadius: 25,
  },

  /* ---------------- MODAL CLOSE BUTTON ---------------- */
  modalCloseTop: {
    position: "absolute",
    top: 40,
    right: 25,
    backgroundColor: "#FFFFFF",
    borderRadius: 30,
    padding: 10,
    elevation: 6,
    shadowColor: "#00FFC6",
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },

  closeTopText: {
    fontSize: 22,
    fontWeight: "900",
    color: "#003E36",
  },

  /* ---------------- AVATAR FALLBACK ---------------- */
  noPhotoPlaceholder: {
    backgroundColor: "rgba(0,255,198,0.4)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.5)",
  },

  noPhotoText: {
    fontSize: 70,
    fontWeight: "900",
    color: "#001914",
  },

  imageWrapper: {
    position: "relative",
    justifyContent: "center",
    alignItems: "center",
  },

  imageCloseButton: {
    position: "absolute",
    top: -12,
    right: -12,
    backgroundColor: "#FFFFFF",
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    elevation: 6,
    borderWidth: 2,
    borderColor: "rgba(0,255,198,0.5)",
  },

  imageCloseText: {
    fontSize: 20,
    fontWeight: "900",
    color: "#003E36",
  },
});

