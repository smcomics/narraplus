// app/(auth)/reset-password.tsx
import { BackgroundWrapper } from '@/components/layout/BackgroundWrapper';
import { Button } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import { Input } from '@/components/ui/Input';
import { functions } from '@/firebase';
import { useTheme } from '@/providers/ThemeProvider';
import { useToast } from '@/providers/ToastProvider';
import { DarkTheme } from '@/theme/theme';
import { router, useLocalSearchParams } from 'expo-router';
import { httpsCallable } from 'firebase/functions';
import React, { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';

export default function ResetPasswordScreen() {
  const { theme } = useTheme();
  const params = useLocalSearchParams();
  const email = params.email as string;

  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { showToast } = useToast();
  const [errors, setErrors] = useState<{
    code?: string;
    newPassword?: string;
    confirmPassword?: string;
  }>({});

  const validateForm = () => {
    const newErrors: typeof errors = {};

    if (!code) {
      newErrors.code = 'Reset code is required';
    }

    if (!newPassword) {
      newErrors.newPassword = 'New password is required';
    } else if (newPassword.length < 6) {
      newErrors.newPassword = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleResetPassword = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const verifyPasswordReset = httpsCallable(
        functions,
        'verifyPasswordReset'
      );

      await verifyPasswordReset({ email, code, newPassword });

      showToast('Password reset successfully!', 'success');
      router.replace('/(auth)/login');
    } catch (error: any) {
      showToast(error.message || 'Failed to reset password', 'error');
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    try {
      const generateCode = httpsCallable(functions, 'generateVerificationCode');

      await generateCode({
        email: email,
      });

      showToast('Reset code sent to your email', 'success');
    } catch (error: any) {
      showToast(error.message || 'Failed to send code', 'error');
    }
  };

  return (
    <BackgroundWrapper variant="withCircles" paddingBottom={0} paddingTop={0}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <GlassCard variant="subtle" style={styles.glassCard}>
          {/* Logo */}
          <View style={styles.logoContainer}>
            <Image
              source={require('@/assets/icon.png')}
              style={styles.logo}
              resizeMode="contain"
            />
            <Text style={[styles.title, { color: theme.colors.text }]}>
              Create New Password
            </Text>
            <Text
              style={[styles.subtitle, { color: theme.colors.textSecondary }]}
            >
              Enter the code sent to {email}
            </Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <Input
              label="Reset Code"
              placeholder="Enter 6-digit code"
              value={code}
              onChangeText={setCode}
              error={errors.code}
              icon="key"
              keyboardType="number-pad"
              maxLength={6}
            />

            <Input
              label="New Password"
              placeholder="Enter new password"
              value={newPassword}
              onChangeText={setNewPassword}
              error={errors.newPassword}
              icon="lock-closed"
              secureTextEntry={!showPassword}
              onToggleSecure={() => setShowPassword(!showPassword)}
              autoComplete="new-password"
            />

            <Button
              title="Reset Password"
              onPress={handleResetPassword}
              loading={loading}
              disabled={loading}
              size="small"
              style={styles.resetButton}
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
              <Button
                title="Resend Code"
                onPress={handleResendCode}
                variant="text"
                size="small"
                // style={{ flex: 1 }}
              />
            </View>

            <View style={styles.backToLoginContainer}>
              <Button
                title="Back to Login"
                onPress={() => router.replace('/(auth)/login')}
                variant="outline"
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
  resetButton: {
    marginBottom: 24,
  },
  resendContainer: {
    alignItems: 'center',
    marginBottom: 24,
    gap: 8,
  },
  resendText: {
    fontFamily: 'Fredoka_400Regular',
    fontSize: 14,
  },
  backToLoginContainer: {
    alignItems: 'center',
  },
});
