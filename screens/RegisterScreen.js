// screens/RegisterScreen.js
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
} from "react-native";
import * as ImagePicker from "expo-image-picker";

export default function RegisterScreen({ navigation, db }) {
  const [formData, setFormData] = useState({
    fullName: "",
    username: "",
    password: "",
    confirmPassword: "",
    profilePhoto: null,
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    (async () => {
      await ImagePicker.requestCameraPermissionsAsync();
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    })();
  }, []);

  const updateForm = (field, value) =>
    setFormData({ ...formData, [field]: value });

  const pickImageFromGallery = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.6,
    });
    if (!result.canceled)
      updateForm("profilePhoto", result.assets[0].uri);
  };

  const takeSelfie = async () => {
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.6,
    });
    if (!result.canceled)
      updateForm("profilePhoto", result.assets[0].uri);
  };

  const handleRegister = async () => {
    const { fullName, username, password, confirmPassword } = formData;

    if (!fullName.trim()) return Alert.alert("Error", "Enter your full name.");
    if (!username.trim()) return Alert.alert("Error", "Enter a username.");
    if (username.trim().length < 3) return Alert.alert("Error", "Username too short.");
    if (password.length < 4) return Alert.alert("Error", "Password too short.");
    if (password !== confirmPassword) return Alert.alert("Error", "Passwords do not match.");

    setIsLoading(true);

    try {
      const exists = await db.getFirstAsync(
        "SELECT id FROM users WHERE username = ?",
        [username.trim().toLowerCase()]
      );

      if (exists) {
        Alert.alert("Error", "Username already exists.");
        setIsLoading(false);
        return;
      }

      await db.runAsync(
        "INSERT INTO users (username, password, fullName, profilePhoto) VALUES (?, ?, ?, ?)",
        [
          username.trim().toLowerCase(),
          password,
          fullName.trim(),
          formData.profilePhoto || null,
        ]
      );

      Alert.alert("Success", "Account created!", [
        { text: "OK", onPress: () => navigation.replace("Login") },
      ]);
    } catch (error) {
      Alert.alert("Error", "Registration failed.");
    }

    setIsLoading(false);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.logo}>✨</Text>
        <Text style={styles.title}>Create Account</Text>
        <Text style={styles.subtitle}>Join the community 💬</Text>

        {/* Profile Photo */}
        <TouchableOpacity onPress={() => {
            Alert.alert("Select Option", "", [
              { text: "📁 Gallery", onPress: pickImageFromGallery },
              { text: "📸 Take Selfie", onPress: takeSelfie },
              { text: "Cancel", style: "cancel" }
            ]);
        }}>
          {formData.profilePhoto ? (
            <Image source={{ uri: formData.profilePhoto }} style={styles.photo} />
          ) : (
            <View style={styles.photoPlaceholder}>
              <Text style={styles.photoEmoji}>📷</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Form Inputs */}
        <TextInput
          style={styles.input}
          placeholder="Full Name"
          value={formData.fullName}
          onChangeText={(t) => updateForm("fullName", t)}
        />

        <TextInput
          style={styles.input}
          placeholder="Username"
          value={formData.username}
          autoCapitalize="none"
          onChangeText={(t) => updateForm("username", t)}
        />

        <TextInput
          style={styles.input}
          placeholder="Password"
          secureTextEntry
          value={formData.password}
          onChangeText={(t) => updateForm("password", t)}
        />

        <TextInput
          style={styles.input}
          placeholder="Confirm Password"
          secureTextEntry
          value={formData.confirmPassword}
          onChangeText={(t) => updateForm("confirmPassword", t)}
        />

        {/* Register Button */}
        <TouchableOpacity
          style={[styles.button, isLoading && styles.disabled]}
          onPress={handleRegister}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>
            {isLoading ? "Creating..." : "Register"}
          </Text>
        </TouchableOpacity>

        {/* Link */}
        <TouchableOpacity onPress={() => navigation.navigate("Login")}>
          <Text style={styles.link}>
            Already have an account? <Text style={styles.bold}>Login</Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ---------------- Styling ----------------
const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: "#F4FFFC",
  },

  content: {
    paddingTop: 90,
    paddingBottom: 60,
    alignItems: "center",
    paddingHorizontal: 28,
  },

  logo: {
    fontSize: 55,
    marginBottom: 8,
  },

  title: {
    fontSize: 30,
    fontWeight: "900",
    color: "#00B3E6",
    marginBottom: 4,
  },

  subtitle: {
    fontSize: 15,
    color: "#666",
    marginBottom: 28,
    textAlign: "center",
    width: "90%",
  },

  photo: {
    width: 125,
    height: 125,
    borderRadius: 65,
    borderColor: "#00F2C8",
    borderWidth: 3,
    marginBottom: 16,
    backgroundColor: "#FFFFFF",
    elevation: 4,
  },

  photoPlaceholder: {
    width: 125,
    height: 125,
    backgroundColor: "#D9FFF4",
    borderRadius: 65,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
    borderWidth: 2,
    borderColor: "#B9FFE9",
    elevation: 3,
  },

  photoEmoji: { 
    fontSize: 40,
  },

  input: {
    width: "92%",
    height: 55,
    backgroundColor: "#FFFFFF",
    borderRadius: 28,
    paddingHorizontal: 18,
    borderWidth: 2,
    borderColor: "#B7FFF0",
    marginBottom: 15,
    fontSize: 15,
    color: "#003C33",
  },

  button: {
    width: "92%",
    height: 55,
    backgroundColor: "#00F2C8",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 28,
    marginTop: 10,
    elevation: 4,
  },

  disabled: {
    backgroundColor: "#9DEBDD",
  },

  buttonText: {
    fontSize: 18,
    fontWeight: "800",
    color: "#003B31",
  },

  link: {
    marginTop: 22,
    color: "#555",
    fontSize: 15,
  },

  bold: {
    color: "#00A8E8",
    fontWeight: "900",
  },
});
