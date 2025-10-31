import AsyncStorage from '@react-native-async-storage/async-storage';

export interface UserAccount {
  id: string;
  email: string;
  password: string; // mock only
  createdAt: string;
}

const USERS_KEY = '@ff_users';
export const CURRENT_USER_KEY = '@ff_current_user';

async function loadUsers(): Promise<UserAccount[]> {
  const json = await AsyncStorage.getItem(USERS_KEY);
  return json ? JSON.parse(json) : [];
}

async function saveUsers(users: UserAccount[]): Promise<void> {
  await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export async function getCurrentUser(): Promise<UserAccount | null> {
  const json = await AsyncStorage.getItem(CURRENT_USER_KEY);
  return json ? JSON.parse(json) : null;
}

export async function setCurrentUser(user: UserAccount | null): Promise<void> {
  if (user) {
    await AsyncStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  } else {
    await AsyncStorage.removeItem(CURRENT_USER_KEY);
  }
}

export async function register(email: string, password: string): Promise<UserAccount> {
  const users = await loadUsers();
  const exists = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (exists) {
    throw new Error('Account already exists');
  }
  const newUser: UserAccount = {
    id: Date.now().toString(),
    email,
    password,
    createdAt: new Date().toISOString(),
  };
  users.push(newUser);
  await saveUsers(users);
  await setCurrentUser(newUser);
  return newUser;
}

export async function login(email: string, password: string): Promise<UserAccount> {
  const users = await loadUsers();
  const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
  if (!user) {
    throw new Error('Invalid credentials');
  }
  await setCurrentUser(user);
  return user;
}

export async function logout(): Promise<void> {
  await setCurrentUser(null);
}

export async function listUsers(): Promise<UserAccount[]> {
  return await loadUsers();
}


