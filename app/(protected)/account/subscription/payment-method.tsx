import { BackgroundWrapper } from '@/components/layout/BackgroundWrapper';
import { AlertModal } from '@/components/ui/AlertModal';
import Back from '@/components/ui/Back';
import { Button } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import { Input } from '@/components/ui/Input';
import { useAlert } from '@/hooks/useAlert';
import { useTheme } from '@/providers/ThemeProvider';
import { useToast } from '@/providers/ToastProvider';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

export default function PaymentMethodScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const { showToast } = useToast();
  const { showAlert, alertState } = useAlert();

  const [isLoading, setIsLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'bank'>('card');
  const [cardDetails, setCardDetails] = useState({
    number: '',
    expiry: '',
    cvv: '',
    name: '',
  });

  const handleUpdatePayment = async () => {
    if (!validateCardDetails()) return;

    const confirmed = await showAlert({
      title: 'Update Payment Method?',
      message:
        'This will update your default payment method for future subscriptions.',
      type: 'confirm',
      confirmText: 'Update',
      cancelText: 'Cancel',
    });

    if (confirmed) {
      setIsLoading(true);
      try {
        // const success = await updatePaymentMethod({
        //   type: paymentMethod,
        //   details: paymentMethod === 'card' ? cardDetails : {},
        // });
        const success = true;

        if (success) {
          showToast('Payment method updated successfully!', 'success');
          router.back();
        } else {
          showToast('Failed to update payment method', 'error');
        }
      } catch (error) {
        showToast('Error updating payment method', 'error');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const validateCardDetails = (): boolean => {
    if (paymentMethod === 'card') {
      if (cardDetails.number.length !== 16) {
        showToast('Please enter a valid card number', 'error');
        return false;
      }
      if (cardDetails.expiry.length !== 5) {
        showToast('Please enter valid expiry date', 'error');
        return false;
      }
      if (cardDetails.cvv.length < 3) {
        showToast('Please enter valid CVV', 'error');
        return false;
      }
    }
    return true;
  };

  const formatCardNumber = (text: string) => {
    const cleaned = text.replace(/\D/g, '');
    const match = cleaned.match(/.{1,4}/g);
    return match ? match.join(' ') : cleaned;
  };

  const formatExpiry = (text: string) => {
    const cleaned = text.replace(/\D/g, '');
    if (cleaned.length >= 3) {
      return `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}`;
    }
    return cleaned;
  };

  return (
    <BackgroundWrapper variant="withCircles" paddingBottom={0}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <Back title="Payment Method" />

        {/* Current Payment Method */}
        <GlassCard variant="elevated" style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Current Payment Method
          </Text>
          <View style={styles.currentMethod}>
            <Ionicons name="card" size={24} color={theme.colors.primary} />
            <View style={styles.methodInfo}>
              <Text style={[styles.methodType, { color: theme.colors.text }]}>
                Visa ending in 4242
              </Text>
              <Text
                style={[
                  styles.methodExpiry,
                  { color: theme.colors.textSecondary },
                ]}
              >
                Expires 12/25
              </Text>
            </View>
            <Text
              style={[styles.defaultBadge, { color: theme.colors.success }]}
            >
              Default
            </Text>
          </View>
        </GlassCard>

        {/* Update Payment Method */}
        <GlassCard variant="elevated" style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Update Payment Method
          </Text>

          <View style={styles.paymentMethods}>
            {[
              { id: 'card', icon: 'card', label: 'Credit/Debit Card' },
              { id: 'bank', icon: 'business', label: 'Bank Account' },
            ].map((method) => (
              <TouchableOpacity
                key={method.id}
                style={[
                  styles.paymentMethod,
                  paymentMethod === method.id && {
                    borderColor: theme.colors.primary,
                    backgroundColor: theme.colors.primary + '10',
                  },
                ]}
                onPress={() => setPaymentMethod(method.id as any)}
              >
                <Ionicons
                  name={method.icon as any}
                  size={20}
                  color={
                    paymentMethod === method.id
                      ? theme.colors.primary
                      : theme.colors.textSecondary
                  }
                />
                <Text
                  style={[
                    styles.paymentMethodText,
                    {
                      color:
                        paymentMethod === method.id
                          ? theme.colors.primary
                          : theme.colors.text,
                    },
                  ]}
                >
                  {method.label}
                </Text>
                {paymentMethod === method.id && (
                  <Ionicons
                    name="checkmark-circle"
                    size={16}
                    color={theme.colors.primary}
                  />
                )}
              </TouchableOpacity>
            ))}
          </View>

          {/* Card Details Form */}
          {paymentMethod === 'card' && (
            <View style={styles.cardForm}>
              <Input
                label="Card Number"
                placeholder="1234 5678 9012 3456"
                value={cardDetails.number}
                onChangeText={(text) =>
                  setCardDetails((prev) => ({
                    ...prev,
                    number: formatCardNumber(text),
                  }))
                }
                maxLength={19}
                keyboardType="numeric"
              />

              <View style={styles.row}>
                <View style={styles.halfInput}>
                  <Input
                    label="Expiry Date"
                    placeholder="MM/YY"
                    value={cardDetails.expiry}
                    onChangeText={(text) =>
                      setCardDetails((prev) => ({
                        ...prev,
                        expiry: formatExpiry(text),
                      }))
                    }
                    maxLength={5}
                    keyboardType="numeric"
                  />
                </View>
                <View style={styles.halfInput}>
                  <Input
                    label="CVV"
                    placeholder="123"
                    value={cardDetails.cvv}
                    onChangeText={(text) =>
                      setCardDetails((prev) => ({
                        ...prev,
                        cvv: text.replace(/\D/g, ''),
                      }))
                    }
                    maxLength={4}
                    keyboardType="numeric"
                    secureTextEntry
                  />
                </View>
              </View>

              <Input
                label="Cardholder Name"
                placeholder="John Doe"
                value={cardDetails.name}
                onChangeText={(text) =>
                  setCardDetails((prev) => ({ ...prev, name: text }))
                }
                autoCapitalize="words"
              />
            </View>
          )}

          {/* Bank Transfer Instructions */}
          {paymentMethod === 'bank' && (
            <View style={styles.bankInstructions}>
              <Text
                style={[styles.instructionsTitle, { color: theme.colors.text }]}
              >
                Bank Transfer Setup
              </Text>
              <Text
                style={[
                  styles.instructionsText,
                  { color: theme.colors.textSecondary },
                ]}
              >
                To update your bank account, please contact our support team
                with your account details. We'll guide you through the
                verification process.
              </Text>

              <View style={styles.contactInfo}>
                <Ionicons name="mail" size={16} color={theme.colors.primary} />
                <Text
                  style={[styles.contactText, { color: theme.colors.primary }]}
                >
                  support@smcomics.com
                </Text>
              </View>
            </View>
          )}
        </GlassCard>

        {/* Security Notice */}
        <View style={styles.securityNotice}>
          <Ionicons
            name="shield-checkmark"
            size={20}
            color={theme.colors.success}
          />
          <View style={styles.noticeText}>
            <Text style={[styles.noticeTitle, { color: theme.colors.text }]}>
              Secure Payment Processing
            </Text>
            <Text
              style={[
                styles.noticeDescription,
                { color: theme.colors.textSecondary },
              ]}
            >
              Your payment information is encrypted and secure. We never store
              your full card details on our servers.
            </Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actions}>
          <Button
            title="Update Payment Method"
            variant="primary"
            size="large"
            loading={isLoading}
            onPress={handleUpdatePayment}
            disabled={paymentMethod === 'bank'} // Disable for bank until implemented
            style={styles.updateButton}
          />

          <Button
            title="Cancel"
            variant="outline"
            size="large"
            onPress={() => router.back()}
            style={styles.cancelButton}
          />
        </View>
      </ScrollView>

      <AlertModal {...alertState} />
    </BackgroundWrapper>
  );
}

// Add TouchableOpacity import
import { TouchableOpacity } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
  },
  section: {
    padding: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Fredoka_600SemiBold',
    marginBottom: 16,
  },
  currentMethod: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  methodInfo: {
    flex: 1,
  },
  methodType: {
    fontSize: 16,
    fontFamily: 'Fredoka_600SemiBold',
    marginBottom: 2,
  },
  methodExpiry: {
    fontSize: 14,
    fontFamily: 'Fredoka_400Regular',
  },
  defaultBadge: {
    fontSize: 12,
    fontFamily: 'Fredoka_600SemiBold',
    textTransform: 'uppercase',
  },
  paymentMethods: {
    gap: 8,
    marginBottom: 16,
  },
  paymentMethod: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
    gap: 12,
  },
  paymentMethodText: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Fredoka_500Medium',
  },
  cardForm: {
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  halfInput: {
    flex: 1,
  },
  bankInstructions: {
    gap: 12,
    padding: 16,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  instructionsTitle: {
    fontSize: 16,
    fontFamily: 'Fredoka_600SemiBold',
  },
  instructionsText: {
    fontSize: 14,
    fontFamily: 'Fredoka_400Regular',
    lineHeight: 20,
  },
  contactInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  contactText: {
    fontSize: 14,
    fontFamily: 'Fredoka_500Medium',
  },
  securityNotice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 16,
    marginBottom: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
  },
  noticeText: {
    flex: 1,
  },
  noticeTitle: {
    fontSize: 14,
    fontFamily: 'Fredoka_600SemiBold',
    marginBottom: 4,
  },
  noticeDescription: {
    fontSize: 13,
    fontFamily: 'Fredoka_400Regular',
    lineHeight: 18,
  },
  actions: {
    gap: 12,
    marginBottom: 32,
  },
  updateButton: {
    borderRadius: 12,
  },
  cancelButton: {
    borderRadius: 12,
  },
});
