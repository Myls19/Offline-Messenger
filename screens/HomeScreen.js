import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Image,
} from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';

export default function HomeScreen({ currentUser, onLogout, onOpenChat }) {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const db = useSQLiteContext();

  useEffect(() => {
    initDatabaseAndLoad();
  }, []);

  // ✅ Step 1: Ensure tables exist and add demo users if empty
  const initDatabaseAndLoad = async () => {
    try {
      // Create tables
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          username TEXT NOT NULL,
          fullName TEXT NOT NULL,
          profilePhoto TEXT,
          createdAt TEXT
        );
      `);

      // Add createdAt if missing
      try {
        await db.execAsync(`ALTER TABLE users ADD COLUMN createdAt TEXT;`);
      } catch (error) {
        if (!error.message.includes('duplicate column name')) {
          console.error('Error adding createdAt column:', error);
        }
      }

      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS messages (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          senderId INTEGER,
          receiverId INTEGER,
          message TEXT,
          timestamp TEXT,
          isRead INTEGER DEFAULT 0
        );
      `);

      // ✅ Add demo users only if table empty
      const countResult = await db.getFirstAsync(`SELECT COUNT(*) as count FROM users`);
      if (countResult.count === 0) {
        console.log('No users found — inserting demo users...');
        await db.execAsync(`
          INSERT INTO users (username, fullName, profilePhoto, createdAt)
          VALUES
            ('demo1', 'Alice Johnson', NULL, datetime('now')),
            ('demo2', 'Bob Smith', NULL, datetime('now')),
            ('demo3', 'Charlie Davis', NULL, datetime('now'));
        `);
      }

      await loadUsers();
    } catch (error) {
      console.error('Error initializing database:', error);
      setIsLoading(false);
    }
  };

  // ✅ Step 2: Load users and messages
  const loadUsers = async () => {
    try {
      if (!currentUser?.id) {
        console.warn('⚠️ currentUser.id is missing — cannot filter users.');
        return;
      }

      // Get all users except current user
      const results = await db.getAllAsync(
        'SELECT id, username, fullName, profilePhoto, createdAt FROM users WHERE id != ? ORDER BY fullName',
        [currentUser.id]
      );

      // Get last message & unread count for each user
      const usersWithLastMessage = await Promise.all(
        results.map(async (user) => {
          const lastMessage = await db.getFirstAsync(
            `SELECT message, timestamp, senderId 
             FROM messages 
             WHERE (senderId = ? AND receiverId = ?) 
                OR (senderId = ? AND receiverId = ?)
             ORDER BY timestamp DESC 
             LIMIT 1`,
            [currentUser.id, user.id, user.id, currentUser.id]
          );

          const unreadResult = await db.getFirstAsync(
            `SELECT COUNT(*) as count 
             FROM messages 
             WHERE senderId = ? AND receiverId = ? AND isRead = 0`,
            [user.id, currentUser.id]
          );

          return {
            ...user,
            lastMessage: lastMessage?.message || 'No messages yet',
            lastMessageTime: lastMessage?.timestamp || null,
            unreadCount: unreadResult?.count || 0,
            isYou: lastMessage?.senderId === currentUser.id,
          };
        })
      );

      setUsers(usersWithLastMessage);
    } catch (error) {
      console.error('Error loading users:', error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadUsers();
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    const hours = Math.floor(diff / 3600000);

    if (hours < 1) {
      const minutes = Math.floor(diff / 60000);
      return minutes < 1 ? 'Just now' : `${minutes}m ago`;
    }
    if (hours < 24) return `${hours}h ago`;

    const days = Math.floor(hours / 24);
    return days === 1 ? 'Yesterday' : `${days}d ago`;
  };

  const renderUserItem = ({ item }) => (
    <TouchableOpacity style={styles.userItem} onPress={() => onOpenChat(item)}>
      {item.profilePhoto ? (
        <Image source={{ uri: item.profilePhoto }} style={styles.avatar} />
      ) : (
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{item.fullName.charAt(0).toUpperCase()}</Text>
        </View>
      )}

      <View style={styles.userInfo}>
        <View style={styles.userHeader}>
          <Text style={styles.userName}>{item.fullName}</Text>
          {item.lastMessageTime && (
            <Text style={styles.timestamp}>{formatTime(item.lastMessageTime)}</Text>
          )}
        </View>
        <View style={styles.messagePreview}>
          <Text style={styles.lastMessage} numberOfLines={1}>
            {item.isYou ? 'You: ' : ''}
            {item.lastMessage}
          </Text>
          {item.unreadCount > 0 && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadText}>{item.unreadCount}</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Messages</Text>
        <Text style={styles.headerSubtitle}>Welcome, {currentUser.fullName}</Text>
        <TouchableOpacity style={styles.logoutButton} onPress={onLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={users}
        renderItem={renderUserItem}
        keyExtractor={(item) => item.id.toString()}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No other users found</Text>
            <Text style={styles.emptySubtext}>
              Ask someone to register to start chatting!
            </Text>
          </View>
        }
      />
    </View>
  );
}
// 🌈 RAINBOW THEME STYLES
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },

  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  // 🌈 Header with rainbow gradient feel
  header: {
    backgroundColor: '#ff7eb9',
    padding: 20,
    paddingTop: 50,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  headerSubtitle: {
    fontSize: 15,
    color: '#fff',
    opacity: 0.9,
    marginTop: 4,
  },
  logoutButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    backgroundColor: '#fff',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 3,
  },
  logoutText: { color: '#ff7eb9', fontSize: 14, fontWeight: '600' },

  // 🌈 User list items
  userItem: {
    flexDirection: 'row',
    padding: 15,
    backgroundColor: '#fff',
    borderRadius: 20,
    marginHorizontal: 10,
    marginVertical: 6,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  avatar: {
    width: 55,
    height: 55,
    borderRadius: 27.5,
    backgroundColor: '#a29bfe',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  avatarText: { color: '#fff', fontSize: 22, fontWeight: 'bold' },

  userInfo: { flex: 1, justifyContent: 'center' },
  userHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  userName: {
    fontSize: 17,
    fontWeight: '700',
    color: '#333',
  },
  timestamp: { fontSize: 12, color: '#999' },

  messagePreview: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lastMessage: {
    fontSize: 14,
    color: '#666',
    flex: 1,
  },

  // 🌈 Unread badge with bright colors
  unreadBadge: {
    backgroundColor: '#ffaf40',
    borderRadius: 10,
    minWidth: 22,
    height: 22,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
    marginLeft: 8,
  },
  unreadText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },

  // 🌈 Empty state
  emptyContainer: { padding: 40, alignItems: 'center' },
  emptyText: {
    fontSize: 18,
    color: '#ff7eb9',
    marginBottom: 8,
    fontWeight: 'bold',
  },
  emptySubtext: { fontSize: 14, color: '#999', textAlign: 'center' },
});