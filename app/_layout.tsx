import { useEffect, useState } from 'react';
import { Stack, router } from 'expo-router';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { MockAuthService, UserProfile } from '../services/mockAuthService';
import { MockWorkoutStorage } from '../services/mockWorkoutStorage';
import { colors } from '../styles/commonStyles';

export default function RootLayout() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        console.log('Initializing app...');
        
        // Initialize services with error handling
        try {
          await MockAuthService.initializeAuth();
          console.log('Auth service initialized');
        } catch (authError) {
          console.error('Auth service initialization failed:', authError);
        }

        try {
          await MockWorkoutStorage.initializeSampleData();
          console.log('Workout storage initialized');
        } catch (storageError) {
          console.error('Workout storage initialization failed:', storageError);
        }
        
        console.log('Setting up auth state listener');
        const unsubscribe = MockAuthService.onAuthStateChange((user) => {
          console.log('Auth state changed:', user ? 'User logged in' : 'User logged out');
          setUser(user);
          setIsLoading(false);
        });

        // If no user is found immediately, set loading to false to show home screen
        if (!MockAuthService.getCurrentUser()) {
          console.log('No current user, showing home screen');
          setIsLoading(false);
        }

        return unsubscribe;
      } catch (error) {
        console.error('Error in app initialization:', error);
        setIsLoading(false);
        return () => {};
      }
    };

    let unsubscribe: (() => void) | undefined;
    
    initializeApp().then((unsub) => {
      unsubscribe = unsub;
    }).catch((error) => {
      console.error('Failed to initialize app:', error);
      setIsLoading(false);
    });

    // Fallback timeout to prevent infinite loading
    const timeout = setTimeout(() => {
      console.log('App initialization timeout, proceeding anyway');
      setIsLoading(false);
    }, 3000);

    return () => {
      clearTimeout(timeout);
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, []);

 if (isLoading) {
  return (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={styles.loadingText}>Loading Workout App...</Text>
    </View>
  );
}

  return (
  <Stack
    screenOptions={{
      headerShown: false,
    }}
    >
      {user ? (
        // User is authenticated - show main app screens
        <>
          <Stack.Screen name="index" />
          <Stack.Screen name="exercises" />
          <Stack.Screen name="exercise-detail" />
          <Stack.Screen name="workout" />
          <Stack.Screen name="progress" />
          <Stack.Screen name="profile" />
          <Stack.Screen name="my-workouts" />
          <Stack.Screen name="create-workout" />
          <Stack.Screen name="custom-workout-detail" />
        </>
      ) : (
        // User is not authenticated - show home screen first
        <>
          <Stack.Screen name="home" />
          <Stack.Screen name="login" />
          <Stack.Screen name="signup" />
        </>
      )}
    </Stack>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: colors.text,
    fontWeight: '600',
  },
});
