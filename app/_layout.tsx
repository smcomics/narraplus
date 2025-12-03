import { AuthProvider } from '@/providers/AuthProvider';
import { CategoryProvider } from '@/providers/CategoryProvider';
import { ExtrasProvider } from '@/providers/ExtrasProvider';
import { ModeProvider } from '@/providers/ModeProvider';
import { SubscriptionProvider } from '@/providers/SubscriptionProvider';
import { ThemeProvider } from '@/providers/ThemeProvider';
import { ToastProvider } from '@/providers/ToastProvider';
import { Slot } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'react-native';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <CategoryProvider>
            <ModeProvider>
              <ExtrasProvider>
                <SubscriptionProvider>
                  <StatusBar
                    backgroundColor={'transparent'}
                    translucent={true}
                  />
                  <Slot />
                </SubscriptionProvider>
              </ExtrasProvider>
            </ModeProvider>
          </CategoryProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
