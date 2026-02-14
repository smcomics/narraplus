import GoogleAuthButton from '@/components/auth/GoogleAuthButton';
import { BackgroundWrapper } from '@/components/layout/BackgroundWrapper';
import { Button } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import { Input } from '@/components/ui/Input';
import { auth, firestore, functions } from '@/firebase';
import { useTheme } from '@/providers/ThemeProvider';
import { useToast } from '@/providers/ToastProvider';
import { DarkTheme } from '@/theme/theme';
import { formatPhoneInput } from '@/utils/helper';
import { validateForm, validationRules } from '@/utils/validation';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, increment, updateDoc } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import React, { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

WebBrowser.maybeCompleteAuthSession();

export default function SignupScreen() {
  const { theme } = useTheme();
  const [formData, setFormData] = useState({
    email: '',
    username: '',
    phone: '',
    password: '',
    confirmPassword: '',
    referral_code: '',
  });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { showToast } = useToast();
  const [errors, setErrors] = useState<{ [key: string]: string | undefined }>(
    {}
  );

  const validateSignupForm = () => {
    const errors = validateForm(formData, validationRules.signup);

    setErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSignup = async () => {
    if (!validateSignupForm()) return;

    setLoading(true);
    try {
      const { email, password, username, phone, referral_code } = formData;

      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      const user = userCredential.user;

      await updateProfile(user, {
        displayName: username,
      });

      const generateCode = httpsCallable(functions, 'generateVerificationCode');

      await generateCode({
        email: user.email,
        userId: user.uid,
      });

      const analyticsRef = doc(firestore, 'analytics', 'analytics');

      await updateDoc(analyticsRef, {
        users: increment(1),
      });

      showToast('User registered successfully', 'success');
      router.replace({
        pathname: '/(auth)/verify-email',
        params: {
          email,
          phone,
          username,
          referral_code,
          userId: user.uid,
        },
      });
    } catch (error: any) {
      let errorMessage = 'Signup failed. Please try again.';

      if (error.code === 'auth/email-already-in-use') {
        errorMessage = 'This email is already registered.';
      } else if (error.code === 'auth/weak-password') {
        errorMessage = 'Password is too weak.';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Email address is invalid.';
      }

      showToast(errorMessage, 'error');
      setLoading(false);
    }
  };

  return (
    <BackgroundWrapper variant="withCircles" paddingBottom={0} paddingTop={0}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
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
                Create Account
              </Text>
              <Text
                style={[styles.subtitle, { color: theme.colors.textSecondary }]}
              >
                Join Narraplus
              </Text>
            </View>

            {/* Form */}
            <View style={styles.form}>
              <Input
                label="Email"
                placeholder="Enter your email"
                value={formData.email}
                onChangeText={(value) => handleInputChange('email', value)}
                error={errors.email}
                icon="mail"
                autoCapitalize="none"
                keyboardType="email-address"
                autoComplete="email"
              />

              <Input
                label="Username"
                placeholder="Choose a username"
                value={formData.username}
                onChangeText={(value) => handleInputChange('username', value)}
                error={errors.username}
                icon="person"
                autoCapitalize="none"
                autoComplete="username"
              />

              <Input
                label="Phone Number"
                placeholder="(123) 456-7890"
                value={formatPhoneInput(formData.phone)}
                onChangeText={(value) => handleInputChange('phone', value)}
                error={errors.phone}
                icon="call"
                keyboardType="phone-pad"
                autoComplete="tel"
              />

              <Input
                label="Password"
                placeholder="Create a password"
                value={formData.password}
                onChangeText={(value) => handleInputChange('password', value)}
                error={errors.password}
                icon="lock-closed"
                secureTextEntry={!showPassword}
                onToggleSecure={() => setShowPassword(!showPassword)}
                autoComplete="new-password"
              />

              <Input
                label="Referral Code (Optional)"
                placeholder="Enter referral code if any"
                value={formData.referral_code}
                onChangeText={(value) =>
                  handleInputChange('referral_code', value)
                }
                error={errors.referral_code}
                icon="gift"
                autoCapitalize="none"
              />

              <Button
                title="Create Account"
                onPress={handleSignup}
                loading={loading}
                disabled={loading}
                size="small"
                style={styles.signupButton}
              />

              <View style={styles.divider}>
                <View
                  style={[
                    styles.dividerLine,
                    { backgroundColor: theme.colors.textTertiary },
                  ]}
                />
                <Text
                  style={[
                    styles.dividerText,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  Or continue with
                </Text>
                <View
                  style={[
                    styles.dividerLine,
                    { backgroundColor: theme.colors.textTertiary },
                  ]}
                />
              </View>

              <GoogleAuthButton loading={loading} setLoading={setLoading} />

              <View style={styles.loginContainer}>
                <Text
                  style={[
                    styles.loginText,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  Already have an account?
                </Text>
                <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
                  <Text
                    style={[styles.loginLink, { color: theme.colors.primary }]}
                  >
                    Sign In
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </GlassCard>
        </ScrollView>
      </KeyboardAvoidingView>
    </BackgroundWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: DarkTheme.padding.paddingTop,
    paddingHorizontal: 0,
  },
  glassCard: {
    padding: 10,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 24,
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
    marginBottom: 8,
  },
  form: {
    width: '100%',
  },
  signupButton: {
    marginBottom: 24,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    marginHorizontal: 10,
    fontFamily: DarkTheme.typography.fonts.regular,
    fontSize: 12,
  },
  googleButton: {
    marginBottom: 24,
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginText: {
    fontFamily: DarkTheme.typography.fonts.regular,
    fontSize: 14,
    marginRight: 5,
  },
  loginLink: {
    fontFamily: DarkTheme.typography.fonts.medium,
    fontSize: 14,
  },
});
