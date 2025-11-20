import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView } from "react-native";

export default function AboutScreen() {
  const [showInfo, setShowInfo] = useState(false);

  return (
    <ScrollView contentContainerStyle={styles.container}>

      <Text style={styles.title}>ℹ️ About This App</Text>

      <Text style={styles.description}>
      This project demonstrates how users can communicate through an offline peer-to-peer messaging network. 
      All messages are transferred directly between devices and saved locally, allowing conversations to continue and be preserved even when no internet connection is available.
      </Text>

      <TouchableOpacity 
        style={styles.btn}
        onPress={() => setShowInfo(!showInfo)}
        activeOpacity={0.7}
      >
        <Text style={styles.btnText}>
          {showInfo ? "Hide Details ▲" : "About the Developer ▼"}
        </Text>
      </TouchableOpacity>

      {showInfo && (
        <View style={styles.infoBox}>

          <Image source={require("../assets/images/myls.png")} style={styles.profileImg}/>

          <Text style={styles.label}>Author / Submitted by:</Text>
          <Text style={styles.value}>Myla D. Vallentos</Text>

          <Text style={styles.label}>Submitted To:</Text>
          <Text style={styles.value}>Jay Ian Camelotes</Text>

          <Text style={styles.label}>About Me:</Text>
          <Text style={styles.bio}>
            I'm "ECCENDENTESIAST and PISTANTHROPHOBIA" person. 
            I'm a person who hides pain behind my smile. 
            A person who pretend to be happy on the outside even I'm secretly struggling internally. 
            And also I'm a person who fear of trusting people.</Text>

          <Text style={styles.label}>Address:</Text>
          <Text style={styles.value}>Purok 4, Lungsodaan, Mabini, Bohol, Philippines</Text>

        </View>
      )}

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#0F1A1A", // deep luxury dark-green
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    paddingBottom: 50,
  },

  /* ---------------- TITLE ---------------- */
  title: {
    fontSize: 32,
    fontWeight: "900",
    color: "#C6FFF2",
    marginBottom: 10,
    textAlign: "center",
    letterSpacing: 1,
  },

  description: {
    fontSize: 16,
    color: "#9EF5E6",
    textAlign: "center",
    marginBottom: 25,
    width: "85%",
    opacity: 0.8,
    lineHeight: 22,
  },

  /* ---------------- BUTTON ---------------- */
  btn: {
    backgroundColor: "rgba(0,255,198,0.25)",
    paddingVertical: 15,
    borderRadius: 22,
    alignItems: "center",
    width: "85%",
    marginBottom: 22,
    borderWidth: 1,
    borderColor: "rgba(0,255,198,0.4)",
    shadowColor: "#00FFC6",
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
  },

  btnText: {
    fontSize: 17,
    fontWeight: "800",
    color: "#DFFFF7",
    letterSpacing: 0.5,
  },

  /* ---------------- INFO CARD ---------------- */
  infoBox: {
    backgroundColor: "rgba(255,255,255,0.08)", // soft glass frost
    padding: 26,
    borderRadius: 22,
    width: "100%",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(0,255,198,0.30)",
    shadowColor: "#00FFC6",
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 15,
  },

  /* ---------------- PROFILE IMAGE ---------------- */
  profileImg: {
    width: 150,
    height: 150,
    borderRadius: 80,
    marginBottom: 20,
    borderWidth: 3,
    borderColor: "rgba(0,255,198,0.5)",
    shadowColor: "#00FFC6",
    shadowOpacity: 0.4,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 18,
  },

  /* ---------------- LABELS ---------------- */
  label: {
    fontSize: 17,
    fontWeight: "800",
    color: "#9FFFEA",
    alignSelf: "flex-start",
    marginTop: 6,
  },

  value: {
    fontSize: 16,
    color: "#E2FFF9",
    marginBottom: 10,
    alignSelf: "flex-start",
    opacity: 0.85,
  },

  bio: {
    fontSize: 15,
    marginTop: 8,
    color: "#B4FFF0",
    textAlign: "justify",
    alignSelf: "flex-start",
    marginBottom: 18,
    lineHeight: 21,
    opacity: 0.75,
  },
});
