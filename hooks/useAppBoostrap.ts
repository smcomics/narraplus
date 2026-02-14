import { useAuth } from '@/providers/AuthProvider';
import { verifyTransaction } from '@/services/paystack.service';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { router } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import * as Updates from 'expo-updates';
import { useEffect, useState } from 'react';

export function useAppBootstrap(fontLoaded: boolean) {
  const { user, isLoading: authLoading } = useAuth();
  const [showUpdateModal, setShowUpdateModal] = useState(false);

  useEffect(() => {
    GoogleSignin.configure({
      webClientId:
        '979644002209-tp88qbud66lfrpi8kk2aonaefqof7buu.apps.googleusercontent.com',
      offlineAccess: true,
    });
  }, []);

  const checkForUpdates = async () => {
    if (!__DEV__) {
      try {
        const update = await Updates.checkForUpdateAsync();
        if (update.isAvailable) {
          setShowUpdateModal(true);
          return true;
        }
      } catch (e) {
        console.error('Error checking for updates:', e);
      }
    }
    return false;
  };

  const handleUpdate = async () => {
    try {
      await Updates.fetchUpdateAsync();
      await Updates.reloadAsync();
    } catch (e) {
      console.error('Error applying update:', e);
      // If update fails, continue to app
      setShowUpdateModal(false);
      await SplashScreen.hideAsync();
    }
  };

  useEffect(() => {
    const initializeApp = async () => {
      try {
        const onboardingChecked =
          (await AsyncStorage.getItem('hasSeenOnboarding')) ?? false;

        if (authLoading) return;

        const updateAvailable = await checkForUpdates();

        if (updateAvailable) {
          return;
        }

        const lastPaymentString = await AsyncStorage.getItem('lastPaymentRef');
        const lastPayment = lastPaymentString
          ? JSON.parse(lastPaymentString)
          : null;

        if (!onboardingChecked) {
          router.replace('/(onboarding)');
          return;
        }

        if (user) {
          if (lastPayment?.ref) {
            try {
              const verificationResponse = await verifyTransaction(
                lastPayment.ref,
              );

              router.push({
                pathname: '/(protected)/payment/paymentVerification',
                params: {
                  planName: lastPayment.planName,
                  verificationStatus: verificationResponse.data.success
                    ? 'success'
                    : 'error',
                },
              });

              await AsyncStorage.removeItem('lastPaymentRef');
              return;
            } catch (verificationError) {
              console.error('Payment verification failed:', verificationError);
              router.replace('/(protected)/home');
            }
          } else {
            // router.replace('/(category-selection)/category-selection');
            router.replace('/(protected)/home');
          }
        } else {
          router.replace('/(auth)/login');
        }
      } catch (error) {
        console.error('Initialization failed:', error);
        router.replace('/(auth)/login');
      } finally {
        if (!showUpdateModal) {
          await SplashScreen.hideAsync();
        }
      }
    };

    if (fontLoaded) {
      initializeApp();
    }
  }, [authLoading, user, fontLoaded, showUpdateModal]);

  return {
    showUpdateModal,
    handleUpdate,
  };
}
