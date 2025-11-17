import React from 'react';
import { View, Text, Image, StyleSheet, ScrollView } from 'react-native';
import { MotiView } from 'moti';

const AboutScreen = () => {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      
      {/* Animated Title */}
      <MotiView
        from={{ opacity: 0, translateY: -20 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: 'timing', duration: 500 }}
      >
        <Text style={styles.title}>About Me</Text>
      </MotiView>

      {/* Animated Profile Card */}
      <MotiView
        style={styles.card}
        from={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'timing', duration: 700, delay: 200 }}
      >
        {/* Profile Picture */}
        <MotiView
          from={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'timing', duration: 600, delay: 250 }}
        >
          <Image
            style={styles.profileImage}
            source={{
              uri: 'https://via.placeholder.com/150',
            }}
          />
        </MotiView>

        {/* Full Name */}
        <Text style={styles.label}>Full Name</Text>
        <Text style={styles.value}>Vallentos, Myla Dapar</Text>

        {/* Bio */}
        <Text style={styles.label}>Bio</Text>
        <Text style={styles.value}>
          I'm "ECCENDENTESIAST and PISTANTHROPHOBIA" person. I'm a person who hides pain behind my smile. A person who pretend to be happy on the outside even I'm secretly struggling internally. And also I'm a person who fear of trusting people.
        </Text>

        {/* Address */}
        <Text style={styles.label}>Address</Text>
        <Text style={styles.value}>Purok 4 Lungsodaan, Mabini, Bohol</Text>

        {/* Extra Info */}
        <Text style={styles.label}>More Information</Text>
        <Text style={styles.value}>
          Feel free to connect with me for such a wonderful and functiong advices.
        </Text>
      </MotiView>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    alignItems: 'center',
    backgroundColor: '#f4f6f9',
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    marginBottom: 25,
    color: '#1a1a1a',
  },
  card: {
    width: '100%',
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 5,
  },
  profileImage: {
    width: 160,
    height: 160,
    borderRadius: 80,
    alignSelf: 'center',
    marginBottom: 25,
    borderWidth: 3,
    borderColor: '#1e88e5',
  },
  label: {
    fontSize: 17,
    fontWeight: 'bold',
    marginTop: 15,
    color: '#333',
  },
  value: {
    fontSize: 15,
    color: '#555',
    marginTop: 5,
    lineHeight: 22,
  },
});

export default AboutScreen;