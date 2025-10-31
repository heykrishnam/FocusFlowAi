import { useEffect } from 'react';
import { router } from 'expo-router';
import { getCurrentUser } from '../utils/auth';

export default function IndexRedirect() {
  useEffect(() => {
    (async () => {
      const user = await getCurrentUser();
      if (user) {
        router.replace('/(tabs)');
      } else {
        router.replace('/(auth)/login');
      }
    })();
  }, []);
  return null;
}


