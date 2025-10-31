import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { Card, TextInput, Button, Title, Text } from 'react-native-paper';
import { router } from 'expo-router';
import { register } from '../utils/auth';

export default function RegisterScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!email || !password || !confirm) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    if (password !== confirm) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await register(email.trim(), password);
      Alert.alert('Success', 'Account created successfully', [
        { text: 'OK', onPress: () => router.replace('/(tabs)') },
      ]);
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      Alert.alert('Registration failed', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.title}>Create account</Title>
          <Text style={styles.subtitle}>Your data stays on this device. You can add multiple accounts.</Text>
          <TextInput
            label="Email"
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
            style={styles.input}
            mode="outlined"
          />
          <TextInput
            label="Password"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            style={styles.input}
            mode="outlined"
          />
          <TextInput
            label="Confirm Password"
            secureTextEntry
            value={confirm}
            onChangeText={setConfirm}
            style={styles.input}
            mode="outlined"
          />
          <Button mode="contained" onPress={handleRegister} loading={loading} disabled={loading}>
            Register
          </Button>
          <Button mode="text" onPress={() => router.back()} style={styles.link}>
            Back to Login
          </Button>
        </Card.Content>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    justifyContent: 'center',
  },
  card: {
    marginHorizontal: 16,
  },
  title: {
    textAlign: 'center',
    marginBottom: 16,
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: 16,
    color: '#64748B',
  },
  input: {
    marginBottom: 12,
  },
  link: {
    marginTop: 8,
  },
});


