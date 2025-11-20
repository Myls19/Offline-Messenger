// screens/ProfileScreen.js
import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Image,
  Alert,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
} from "react-native";
import * as ImagePicker from "expo-image-picker";

export default function ProfileScreen({ navigation, route, db }) {
  const { currentUser } = route.params;

  const [fullName, setFullName] = useState(currentUser.fullName || "");
  const [profilePhoto, setProfilePhoto] = useState(currentUser.profilePhoto || null);
  const [oldPass, setOldPass] = useState("");
  const [newPass, setNewPass] = useState("");

  const chooseImageMethod = () => {
    Alert.alert("Change Photo", "Select option", [
      { text: "📁 Gallery", onPress: pickImage },
      { text: "📷 Take Selfie", onPress: takeSelfie },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  const pickImage = async () => {
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.6,
      });
      if (!res.canceled) setProfilePhoto(res.assets[0].uri);
    } catch {
      Alert.alert("Error", "Gallery not available");
    }
  };

  const takeSelfie = async () => {
    try {
      const res = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.6,
      });
      if (!res.canceled) setProfilePhoto(res.assets[0].uri);
    } catch {
      Alert.alert("Error", "Camera failed");
    }
  };

  const saveProfilePhoto = async () => {
    if (!profilePhoto) return Alert.alert("No Image", "Please select an image first.");

    await db.runAsync("UPDATE users SET profilePhoto = ? WHERE id = ?", [
      profilePhoto,
      currentUser.id,
    ]);

    const updated = await db.getFirstAsync("SELECT * FROM users WHERE id = ?", [
      currentUser.id,
    ]);

    Alert.alert("Success", "Profile updated!");
    navigation.replace("Profile", { currentUser: updated });
  };

  const saveFullName = async () => {
    if (!fullName.trim()) return Alert.alert("Error", "Name cannot be empty");

    await db.runAsync("UPDATE users SET fullName = ? WHERE id = ?", [
      fullName.trim(),
      currentUser.id,
    ]);

    const updated = await db.getFirstAsync("SELECT * FROM users WHERE id = ?", [
      currentUser.id,
    ]);

    Alert.alert("Updated", "Full name saved!");
    navigation.replace("Profile", { currentUser: updated });
  };

  const changePassword = async () => {
    if (!oldPass || !newPass) return Alert.alert("Error", "Fields cannot be empty");
    if (oldPass !== currentUser.password) return Alert.alert("Error", "Old password incorrect");
    if (newPass.length < 4) return Alert.alert("Error", "Min 4 characters");

    await db.runAsync("UPDATE users SET password = ? WHERE id = ?", [newPass, currentUser.id]);

    Alert.alert("Success", "Password updated!");
    setOldPass("");
    setNewPass("");
  };

  const deleteAccount = () => {
    Alert.alert("Delete Account", "This action is permanent!", [
      { text: "Cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await db.runAsync("DELETE FROM messages WHERE senderId=? OR receiverId=?", [
            currentUser.id,
            currentUser.id,
          ]);
          await db.runAsync("DELETE FROM users WHERE id=?", [currentUser.id]);
          navigation.replace("Login");
        },
      },
    ]);
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView contentContainerStyle={styles.center}>
        
        {/* Back button */}
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backIcon}>⬅</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Profile</Text>

        {/* Photo */}
        <TouchableOpacity onPress={chooseImageMethod}>
          {profilePhoto ? (
            <Image source={{ uri: profilePhoto }} style={styles.photo} />
          ) : (
            <View style={styles.photoPlaceholder}>
              <Text style={styles.photoLetter}>{currentUser.fullName[0]}</Text>
            </View>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionBtn} onPress={saveProfilePhoto}>
          <Text style={styles.actionText}>Save Photo</Text>
        </TouchableOpacity>

        {/* Full Name */}
        <View style={styles.card}>
          <Text style={styles.label}>Full Name</Text>
          <TextInput style={styles.input} value={fullName} onChangeText={setFullName} />
          <TouchableOpacity style={styles.smallBtn} onPress={saveFullName}>
            <Text style={styles.smallBtnText}>Save</Text>
          </TouchableOpacity>
        </View>

        {/* Change Password */}
        <View style={styles.card}>
          <Text style={styles.label}>Change Password</Text>
          <TextInput placeholder="Old password" secureTextEntry style={styles.input} value={oldPass} onChangeText={setOldPass} />
          <TextInput placeholder="New password" secureTextEntry style={styles.input} value={newPass} onChangeText={setNewPass} />
          <TouchableOpacity style={styles.smallBtn} onPress={changePassword}>
            <Text style={styles.smallBtnText}>Save</Text>
          </TouchableOpacity>
        </View>

        {/* Delete Account */}
        <TouchableOpacity style={styles.deleteBtn} onPress={deleteAccount}>
          <Text style={styles.deleteText}>Delete Account ❌</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: "#EFFFFA",
  },

  center: {
    alignItems: "center",
    paddingTop: 110,
    paddingBottom: 90,
  },

  backBtn: { 
    position: "absolute", 
    top: 45, 
    left: 18,
    padding: 6,
  },

  backIcon: { 
    fontSize: 28, 
    fontWeight: "900", 
    color: "#007A6A",
  },

  title: {
    fontSize: 32,
    fontWeight: "900",
    color: "#009F8A",
    marginBottom: 25,
    textShadowColor: "rgba(0, 180, 150, 0.25)",
    textShadowRadius: 10,
  },

  photo: {
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 4,
    borderColor: "#00E6C2",
    backgroundColor: "#FFFFFF",
    elevation: 4,
  },

  photoPlaceholder: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: "#CFFEF0",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#00E6C2",
    elevation: 3,
  },

  photoLetter: { 
    fontSize: 62, 
    fontWeight: "900", 
    color: "#007F6C",
  },

  actionBtn: {
    backgroundColor: "#00C9A7",
    paddingVertical: 12,
    paddingHorizontal: 55,
    borderRadius: 28,
    marginTop: 12,
    elevation: 3,
  },

  actionText: { 
    color: "#fff", 
    fontSize: 17, 
    fontWeight: "700" 
  },

  card: {
    width: "90%",
    backgroundColor: "#FFFFFF",
    borderRadius: 25,
    padding: 20,
    marginTop: 30,
    elevation: 4,
    borderColor: "#D9FFF5",
    borderWidth: 1,
  },

  label: { 
    fontSize: 16, 
    fontWeight: "800", 
    marginBottom: 8, 
    color: "#005B52" 
  },

  input: {
    borderWidth: 2,
    borderColor: "#B9FFE9",
    backgroundColor: "#F8FFFD",
    borderRadius: 18,
    padding: 14,
    marginBottom: 18,
    fontSize: 15,
    color: "#004E44",
  },

  smallBtn: {
    backgroundColor: "#00C9A7",
    paddingVertical: 10,
    width: 90,
    borderRadius: 20,
    alignSelf: "flex-end",
    elevation: 2,
  },

  smallBtnText: {
    textAlign: "center",
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },

  deleteBtn: {
    marginTop: 40,
    backgroundColor: "#FF4D4D",
    paddingVertical: 15,
    width: "82%",
    borderRadius: 28,
    elevation: 2,
  },

  deleteText: { 
    color: "#fff", 
    fontSize: 16, 
    fontWeight: "800", 
    textAlign: "center" 
  },
});
