import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { Card, TextInput, Button, Title, Text } from 'react-native-paper';
import { router } from 'expo-router';
import { login } from '../utils/auth';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter email and password');
      return;
    }
    setLoading(true);
    try {
      await login(email.trim(), password);
      Alert.alert('Success', 'Logged in successfully', [
        { text: 'OK', onPress: () => router.replace('/(tabs)') },
      ]);
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      Alert.alert('Login failed', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.title}>Welcome back</Title>
          <Text style={styles.subtitle}>Sign in to continue managing your tasks and focus</Text>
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
          <Button mode="contained" onPress={handleLogin} loading={loading} disabled={loading}>
            Log in
          </Button>
          <Button mode="text" onPress={() => router.push('/(auth)/register')} style={styles.link}>
            Don't have an account? Register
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


