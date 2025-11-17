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
import { useSQLiteContext } from "expo-sqlite";
import * as ImagePicker from "expo-image-picker";

export default function RegisterScreen({ onRegisterSuccess, onNavigateToLogin }) {
  const [formData, setFormData] = useState({
    fullName: "",
    username: "",
    password: "",
    confirmPassword: "",
    profilePhoto: null,
  });
  const [isLoading, setIsLoading] = useState(false);
  const db = useSQLiteContext();

  useEffect(() => {
    (async () => {
      await ImagePicker.requestCameraPermissionsAsync();
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    })();
  }, []);

  const pickImageFromGallery = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.5,
      });
      if (!result.canceled) {
        setFormData({ ...formData, profilePhoto: result.assets[0].uri });
      }
    } catch (error) {
      Alert.alert("Error", "Failed to pick image");
    }
  };

  const takeSelfie = async () => {
    try {
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.5,
      });
      if (!result.canceled) {
        setFormData({ ...formData, profilePhoto: result.assets[0].uri });
      }
    } catch (error) {
      Alert.alert("Error", "Failed to take photo");
    }
  };

  const handleRegister = async () => {
    if (!formData.fullName.trim()) {
      Alert.alert("Error", "Please enter your full name");
      return;
    }
    if (!formData.username.trim()) {
      Alert.alert("Error", "Please enter a username");
      return;
    }
    if (formData.username.trim().length < 3) {
      Alert.alert("Error", "Username must be at least 3 characters");
      return;
    }
    if (!formData.password) {
      Alert.alert("Error", "Please enter a password");
      return;
    }
    if (formData.password.length < 4) {
      Alert.alert("Error", "Password must be at least 4 characters");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      Alert.alert("Error", "Passwords do not match");
      return;
    }

    setIsLoading(true);
    try {
      const existingUser = await db.getFirstAsync(
        "SELECT id FROM users WHERE username = ?",
        [formData.username.trim().toLowerCase()]
      );

      if (existingUser) {
        Alert.alert("Error", "Username already exists. Please choose another.");
        setIsLoading(false);
        return;
      }

      const tableInfo = await db.getAllAsync("PRAGMA table_info(users)");
      const hasProfilePhoto = tableInfo.some((col) => col.name === "profilePhoto");

      if (hasProfilePhoto) {
        await db.runAsync(
          "INSERT INTO users (username, password, fullName, profilePhoto) VALUES (?, ?, ?, ?)",
          [
            formData.username.trim().toLowerCase(),
            formData.password,
            formData.fullName.trim(),
            formData.profilePhoto || null,
          ]
        );
      } else {
        await db.runAsync(
          "INSERT INTO users (username, password, fullName) VALUES (?, ?, ?)",
          [
            formData.username.trim().toLowerCase(),
            formData.password,
            formData.fullName.trim(),
          ]
        );
      }

      Alert.alert("Success", "Account created successfully! You can now login.", [
        { text: "OK", onPress: onRegisterSuccess },
      ]);
    } catch (error) {
      console.error("Registration error:", error);
      Alert.alert("Error", "Failed to create account. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const updateForm = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Register to start messaging</Text>

          {/* Profile Photo Section */}
          <View style={styles.photoSection}>
            <Text style={styles.photoLabel}>Profile Photo (Optional)</Text>

            <View style={styles.photoContainer}>
              {formData.profilePhoto ? (
                <Image
                  source={{ uri: formData.profilePhoto }}
                  style={styles.profilePhoto}
                />
              ) : (
                <View style={styles.photoPlaceholder}>
                  <Text style={styles.photoPlaceholderText}>Camera</Text>
                </View>
              )}
            </View>

            {/* Buttons now vertical */}
            <View style={styles.photoButtons}>
              <TouchableOpacity
                style={styles.photoButton}
                onPress={pickImageFromGallery}
                disabled={isLoading}
              >
                <Text style={styles.photoButtonText}>Choose from Gallery</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.photoButton}
                onPress={takeSelfie}
                disabled={isLoading}
              >
                <Text style={styles.photoButtonText}>Take Selfie</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Form Fields */}
          <TextInput
            style={styles.input}
            placeholder="Full Name"
            value={formData.fullName}
            onChangeText={(text) => updateForm("fullName", text)}
            editable={!isLoading}
          />

          <TextInput
            style={styles.input}
            placeholder="Username"
            value={formData.username}
            onChangeText={(text) => updateForm("username", text)}
            autoCapitalize="none"
            editable={!isLoading}
          />

          <TextInput
            style={styles.input}
            placeholder="Password"
            value={formData.password}
            onChangeText={(text) => updateForm("password", text)}
            secureTextEntry
            editable={!isLoading}
          />

          <TextInput
            style={styles.input}
            placeholder="Confirm Password"
            value={formData.confirmPassword}
            onChangeText={(text) => updateForm("confirmPassword", text)}
            secureTextEntry
            editable={!isLoading}
          />

          <TouchableOpacity
            style={[styles.button, isLoading && styles.buttonDisabled]}
            onPress={handleRegister}
            disabled={isLoading}
          >
            <Text style={styles.buttonText}>
              {isLoading ? "Creating Account..." : "Register"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={onNavigateToLogin}
            disabled={isLoading}
            style={styles.linkContainer}
          >
            <Text style={styles.linkText}>
              Already have an account?{" "}
              <Text style={styles.linkBold}>Login</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#007AFF",
    textAlign: "center",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginBottom: 20,
  },
  photoSection: {
    alignItems: "center",
    marginBottom: 20,
    padding: 15,
    backgroundColor: "#f9f9f9",
    borderRadius: 10,
  },
  photoLabel: {
    fontSize: 14,
    color: "#666",
    marginBottom: 15,
  },
  photoContainer: {
    marginBottom: 15,
  },
  profilePhoto: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: "#007AFF",
  },
  photoPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#ddd",
    justifyContent: "center",
    alignItems: "center",
  },
  photoPlaceholderText: {
    fontSize: 16,
    color: "#555",
  },
  // ✅ Vertical layout for buttons
  photoButtons: {
    flexDirection: "column",
    alignItems: "center",
    gap: 10,
    width: "100%",
  },
  photoButton: {
    backgroundColor: "#007AFF",
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
    width: "80%",
  },
  photoButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  input: {
    height: 50,
    borderColor: "#ddd",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 15,
    marginBottom: 15,
    fontSize: 16,
  },
  button: {
    backgroundColor: "#007AFF",
    height: 50,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
  },
  buttonDisabled: {
    backgroundColor: "#999",
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
  linkContainer: {
    marginTop: 20,
    alignItems: "center",
  },
  linkText: {
    color: "#666",
    fontSize: 14,
  },
  linkBold: {
    color: "#007AFF",
    fontWeight: "600",
  },
});