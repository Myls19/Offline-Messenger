import React, { useState, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { SQLiteProvider, useSQLiteContext } from 'expo-sqlite';
import AsyncStorage from '@react-native-async-storage/async-storage';

import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import HomeScreen from './screens/HomeScreen';
import ChatScreen from './screens/ChatScreen';

function AppContent() {
  const [currentScreen, setCurrentScreen] = useState('login');
  const [currentUser, setCurrentUser] = useState(null);
  const [selectedChatUser, setSelectedChatUser] = useState(null);
  const db = useSQLiteContext();

  useEffect(() => {
    checkLoggedInUser();
  }, []);

  const checkLoggedInUser = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (userId) {
        const user = await db.getFirstAsync(
          'SELECT * FROM users WHERE id = ?',
          [userId]
        );
        if (user) {
          setCurrentUser(user);
          setCurrentScreen('home');
        }
      }
    } catch (error) {
      console.error('Error checking logged in user:', error);
    }
  };

  const handleLogin = async (user) => {
    await AsyncStorage.setItem('userId', user.id.toString());
    setCurrentUser(user);
    setCurrentScreen('home');
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem('userId');
    setCurrentUser(null);
    setCurrentScreen('login');
  };

  const handleOpenChat = (user) => {
    setSelectedChatUser(user);
    setCurrentScreen('chat');
  };

  const handleBackToHome = () => {
    setSelectedChatUser(null);
    setCurrentScreen('home');
  };

  if (currentScreen === 'login') {
    return (
      <LoginScreen
        onLogin={handleLogin}
        onNavigateToRegister={() => setCurrentScreen('register')}
      />
    );
  }

  if (currentScreen === 'register') {
    return (
      <RegisterScreen
        onRegisterSuccess={() => setCurrentScreen('login')}
        onNavigateToLogin={() => setCurrentScreen('login')}
      />
    );
  }

  if (currentScreen === 'home') {
    return (
      <HomeScreen
        currentUser={currentUser}
        onLogout={handleLogout}
        onOpenChat={handleOpenChat}
      />
    );
  }

  if (currentScreen === 'chat') {
    return (
      <ChatScreen
        currentUser={currentUser}
        chatUser={selectedChatUser}
        onBack={handleBackToHome}
      />
    );
  }

  return null;
}

export default function App() {
  return (
    <SQLiteProvider
      databaseName="messengerApp.db"
      onInit={async (db) => {
        await db.execAsync(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    fullName TEXT NOT NULL,
    profilePhoto TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    senderId INTEGER NOT NULL,
    receiverId INTEGER NOT NULL,
    message TEXT NOT NULL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    isRead INTEGER DEFAULT 0,
    FOREIGN KEY (senderId) REFERENCES users (id),
    FOREIGN KEY (receiverId) REFERENCES users (id)
  );

  CREATE INDEX IF NOT EXISTS idx_messages_sender ON messages(senderId);
  CREATE INDEX IF NOT EXISTS idx_messages_receiver ON messages(receiverId);
  CREATE INDEX IF NOT EXISTS idx_messages_timestamp ON messages(timestamp);

  PRAGMA journal_mode=WAL;
`);
      }}
      options={{ useNewConnection: false }}
    >
      <View style={styles.container}>
        <AppContent />
      </View>
    </SQLiteProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
});