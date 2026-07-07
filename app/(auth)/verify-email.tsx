// app/(auth)/verify-email.tsx
import { BackgroundWrapper } from '@/components/layout/BackgroundWrapper';
import { Button } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import { Input } from '@/components/ui/Input';
import { auth, firestore, functions } from '@/firebase';
import { useTheme } from '@/providers/ThemeProvider';
import { useToast } from '@/providers/ToastProvider';
import { DarkTheme } from '@/theme/theme';
import { generateReferralCode } from '@/utils/helper';
import { router, useLocalSearchParams } from 'expo-router';
import { signOut } from 'firebase/auth';
import {
  arrayUnion,
  collection,
  doc,
  getDocs,
  increment,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const handleReferralBonus = async (referral_code: string, userId: string) => {
  const q = query(
    collection(firestore, 'users'),
    where('referral_code', '==', referral_code)
  );

  const querySnapshot = await getDocs(q);

  if (!querySnapshot.empty) {
    const referredUserDoc = querySnapshot.docs[0];
    const referredUserRef = doc(firestore, 'users', referredUserDoc.id);

    await updateDoc(referredUserRef, {
      coins: increment(10),
      referrals: arrayUnion(userId),
    });
  }
};

export default function VerifyEmailScreen() {
  const { theme } = useTheme();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const { showToast } = useToast();
  const params = useLocalSearchParams();
  const email = params.email as string;
  const username = params.username as string;
  const phone = (params.phone as string) ?? '';
  const referral_code = params.referral_code as string;
  const userId = params.userId as string;

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000) as any;
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleVerify = async () => {
    if (!code || code.length !== 6) {
      Alert.alert('Error', 'Please enter a valid 6-digit code');
      return;
    }

    setLoading(true);
    try {
      const verifyCode = httpsCallable(functions, 'verifyEmailCode');

      await verifyCode({ email, code });

      const usersCollectionRef = collection(firestore, 'users');
      const userDocRef = doc(usersCollectionRef, userId);

      const subscriptionData = {
        status: 'active',
        plan: 'Free',
      };

      await setDoc(userDocRef, {
        packageSub: 'free',
        displayName: username,
        email: email,
        id: userId,
        phone: phone,
        coins: 0,
        referral_code: generateReferralCode(username, userId),
        createdAt: serverTimestamp(),
        subscription: subscriptionData,
      });

      if (referral_code) {
        await handleReferralBonus(referral_code, userId);
      }

      showToast('Email verified successfully', 'success');
      router.replace('/(protected)/home');
    } catch (error: any) {
      Alert.alert('Verification Failed', error.message);
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    setResending(true);
    try {
      const generateCode = httpsCallable(functions, 'generateVerificationCode');
      await generateCode({ email, userId: auth.currentUser?.uid });

      setCountdown(60); // 60 seconds cooldown
      Alert.alert('Success', 'Verification code sent to your email');
    } catch (error: any) {
      Alert.alert(
        'Error',
        'Failed to send verification code. Please try again.'
      );
    } finally {
      setResending(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      router.replace('/(auth)/login');
    } catch (error: any) {
      Alert.alert('Error', 'Failed to sign out');
    }
  };

  return (
    <BackgroundWrapper variant="withCircles" paddingBottom={0} paddingTop={0}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <GlassCard variant="subtle" style={styles.glassCard}>
          {/* Logo */}
          <View style={styles.logoContainer}>
            <Image
              source={require('@/assets/icon.png')}
              style={styles.logo}
              resizeMode="contain"
            />
            <Text style={[styles.title, { color: theme.colors.text }]}>
              Verify Your Email
            </Text>
            <Text
              style={[styles.subtitle, { color: theme.colors.textSecondary }]}
            >
              We sent a 6-digit code to {email}
            </Text>
          </View>

          {/* Verification Form */}
          <View style={styles.form}>
            <Input
              label="Verification Code"
              placeholder="Enter 6-digit code"
              value={code}
              onChangeText={setCode}
              keyboardType="number-pad"
              maxLength={6}
              icon="key"
            />

            <Button
              title="Verify Email"
              onPress={handleVerify}
              loading={loading}
              disabled={loading}
              size="small"
              style={styles.verifyButton}
            />

            <View style={styles.resendContainer}>
              <Text
                style={[
                  styles.resendText,
                  { color: theme.colors.textSecondary },
                ]}
              >
                Didn't receive the code?
              </Text>
              <TouchableOpacity
                onPress={handleResendCode}
                disabled={resending || countdown > 0}
              >
                <Text
                  style={[
                    styles.resendLink,
                    {
                      color:
                        countdown > 0
                          ? theme.colors.textTertiary
                          : theme.colors.primary,
                    },
                  ]}
                >
                  {countdown > 0 ? `Resend in ${countdown}s` : 'Resend Code'}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.divider} />

            <Button
              title="Sign Out"
              onPress={handleSignOut}
              variant="outline"
              size="small"
              style={styles.signOutButton}
            />
          </View>
        </GlassCard>
      </ScrollView>
    </BackgroundWrapper>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: DarkTheme.padding.paddingTop,
    paddingHorizontal: 0,
  },
  glassCard: {
    padding: 14,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logo: {
    width: 80,
    height: 80,
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontFamily: DarkTheme.typography.fonts.bold,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    fontFamily: DarkTheme.typography.fonts.regular,
    textAlign: 'center',
    marginBottom: 24,
  },
  form: {
    width: '100%',
  },
  verifyButton: {
    marginBottom: 24,
  },
  resendContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  resendText: {
    fontFamily: DarkTheme.typography.fonts.regular,
    fontSize: 14,
    marginRight: 5,
  },
  resendLink: {
    fontFamily: DarkTheme.typography.fonts.medium,
    fontSize: 14,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginVertical: 24,
  },
  signOutButton: {
    marginBottom: 8,
  },
});
