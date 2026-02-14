// app/(auth)/forgot-password.tsx
import { BackgroundWrapper } from '@/components/layout/BackgroundWrapper';
import { Button } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import { Input } from '@/components/ui/Input';
import { functions } from '@/firebase';
import { useTheme } from '@/providers/ThemeProvider';
import { useToast } from '@/providers/ToastProvider';
import { DarkTheme } from '@/theme/theme';
import { router } from 'expo-router';
import { httpsCallable } from 'firebase/functions';
import React, { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';

export default function ForgotPasswordScreen() {
  const { theme } = useTheme();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string }>({});
  const { showToast } = useToast();

  const validateForm = () => {
    const newErrors: { email?: string } = {};

    if (!email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Email is invalid';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSendCode = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const generateCode = httpsCallable(functions, 'generateVerificationCode');

      await generateCode({
        email: email,
      });

      showToast('Password reset code sent to your email', 'success');
      router.push({
        pathname: '/(auth)/reset-password',
        params: { email },
      });
    } catch (error: any) {
      showToast(error.message || 'Failed to send reset code', 'error');
      setLoading(false);
    }
  };

  return (
    <BackgroundWrapper variant="withCircles" paddingBottom={0} paddingTop={0}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <GlassCard variant="subtle" style={styles.glassCard}>
          <View style={styles.logoContainer}>
            <Image
              source={require('@/assets/icon.png')}
              style={styles.logo}
              resizeMode="contain"
            />
            <Text style={[styles.title, { color: theme.colors.text }]}>
              Reset Password
            </Text>
            <Text
              style={[styles.subtitle, { color: theme.colors.textSecondary }]}
            >
              Enter your email to receive a reset code
            </Text>
          </View>

          <View style={styles.form}>
            <Input
              label="Email"
              placeholder="Enter your email"
              value={email}
              onChangeText={setEmail}
              error={errors.email}
              icon="mail"
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
            />

            <Button
              title="Send Reset Code"
              onPress={handleSendCode}
              loading={loading}
              disabled={loading}
              size="small"
              style={styles.sendButton}
            />

            <View style={styles.backToLoginContainer}>
              <Text
                style={[
                  styles.backToLoginText,
                  { color: theme.colors.textSecondary },
                ]}
              >
                Remember your password?
              </Text>
              <Button
                title="Back to Login"
                onPress={() => router.back()}
                variant="text"
                size="small"
                // style={{ flex: 1 }}
              />
            </View>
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
    borderRadius: 10,
  },
  title: {
    fontSize: 28,
    fontFamily: 'Fredoka_600SemiBold',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    fontFamily: 'Fredoka_400Regular',
    textAlign: 'center',
    marginBottom: 24,
  },
  form: {
    width: '100%',
  },
  sendButton: {
    marginBottom: 24,
  },
  backToLoginContainer: {
    alignItems: 'center',
    gap: 8,
  },
  backToLoginText: {
    fontFamily: 'Fredoka_400Regular',
    fontSize: 14,
  },
});
