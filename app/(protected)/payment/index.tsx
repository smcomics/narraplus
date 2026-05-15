import Checkout from '@/components/enabler/CheckoutButton';
import { BackgroundWrapper } from '@/components/layout/BackgroundWrapper';
import { PaymentVerificationModal } from '@/components/payment/PaymentVerificationModal';
import { AlertModal } from '@/components/ui/AlertModal';
import Back from '@/components/ui/Back';
import { Button } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import { Input } from '@/components/ui/Input';
import { auth } from '@/firebase';
import { useAlert } from '@/hooks/useAlert';
import { useSubscription } from '@/providers/SubscriptionProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { useToast } from '@/providers/ToastProvider';
import { verifyTransaction } from '@/services/paystack.service';
import { SubscriptionPlan } from '@/types/subscription.type';
import {
  isIOSSubscriptionPurchaseDisabled,
} from '@/utils/subscriptionAccess';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export default function CheckoutScreen() {
  const { theme } = useTheme();
  const { showToast } = useToast();
  const { plans } = useSubscription();
  const params = useLocalSearchParams();
  const planId = params.planId as string;
  const { showAlert, alertState } = useAlert();

  const plan = plans.find((plan) => plan.id === planId);

  const {
    name,
    description,
    features,
    price,
    originalPrice,
    period,
    paystackPlanCode,
  } = plan as SubscriptionPlan;

  const [couponCode, setCouponCode] = useState('');
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [discount, setDiscount] = useState(0);
  const [finalAmount, setFinalAmount] = useState(parseInt(`${price}`));
  const [processing, setProcessing] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState<
    'pending' | 'success' | 'error' | null
  >(null);

  if (isIOSSubscriptionPurchaseDisabled) {
    return (
      <BackgroundWrapper variant="withCircles" paddingBottom={0}>
        <ScrollView
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
        >
          <Back title="Checkout" />
          <GlassCard variant="elevated" style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
              Free Access on iOS
            </Text>
            <Text
              style={[
                styles.planDescription,
                { color: theme.colors.textSecondary },
              ]}
            >
              Subscriptions are unavailable on iOS in this version. Continue
              using the app freely.
            </Text>
          </GlassCard>
          <Button
            title="Continue to Home"
            onPress={() => router.replace('/(protected)/home')}
            size="small"
            style={styles.payButton}
          />
        </ScrollView>
      </BackgroundWrapper>
    );
  }

  if (!plan) {
    return (
      <BackgroundWrapper variant="withCircles" paddingBottom={0}>
        <ScrollView
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
        >
          <Back title="Checkout" />
          <GlassCard variant="elevated" style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
              Plan not found
            </Text>
            <Text
              style={[
                styles.planDescription,
                { color: theme.colors.textSecondary },
              ]}
            >
              Please go back and select a subscription plan again.
            </Text>
          </GlassCard>
          <Button
            title="Back"
            onPress={() => router.back()}
            size="small"
            style={styles.payButton}
          />
        </ScrollView>
      </BackgroundWrapper>
    );
  }

  const getTierColor = (name: string): string => {
    switch (name.toLowerCase()) {
      case 'bronze':
        return '#CD7F32';
      case 'silver':
        return '#C0C0C0';
      case 'gold':
        return '#FFD700';
      default:
        return theme.colors.primary;
    }
  };

  const getPeriodText = (period: string) => {
    switch (period) {
      case 'monthly':
        return 'month';
      case 'biannual':
        return '6 months';
      case 'annual':
        return 'year';
      default:
        return period;
    }
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      showToast('Please enter a coupon code', 'error');
      return;
    }

    setApplyingCoupon(true);
    try {
      // Call your backend to validate coupon
      // const functionRef = httpsCallable(functions, 'validateCoupon');
      // const result = await functionRef({ couponCode, planId });

      // Mock coupon validation for now
      await new Promise((resolve) => setTimeout(resolve, 1000));

      if (couponCode.toUpperCase() === 'WELCOME10') {
        const discountAmount = Math.floor(finalAmount * 0.1); // 10% discount
        setDiscount(discountAmount);
        setFinalAmount(finalAmount - discountAmount);
        showToast('Coupon applied successfully!', 'success');
      } else {
        showToast('Invalid coupon code', 'error');
      }
    } catch {
      showToast('Failed to apply coupon', 'error');
    } finally {
      setApplyingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setDiscount(0);
    setFinalAmount(price);
    setCouponCode('');
    showToast('Coupon removed', 'info');
  };

  const handlePaymentSuccess = async (response: any) => {
    setVerificationStatus('pending');

    try {
      const verificationResponse = await verifyTransaction(response.reference);

      if (verificationResponse.data.success) {
        setVerificationStatus('success');
        return;
      }
    } catch (error) {
      console.error('Payment processing error:', error);
      setVerificationStatus('error');
      return;
    }
  };

  const handleCancel = async () => {
    await AsyncStorage.removeItem('lastPaymentRef');
    setProcessing(false);
  };

  const handlePaymentError = async (error: any) => {
    setProcessing(false);

    const confirm = await showAlert({
      title: 'Payment Failed',
      message: `Your payment was not successful. Please try again. ${error.message}`,
      type: 'error',
      confirmText: 'Try Again',
      cancelText: 'Go Back',
    });

    if (confirm) {
      await AsyncStorage.removeItem('lastPaymentRef');
      setProcessing(false);
      router.back();
    }
  };

  const tierColor = getTierColor(name);

  return (
    <BackgroundWrapper variant="withCircles" paddingBottom={0}>
      <StatusBar />
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <Back title="Checkout" />

        <GlassCard variant="elevated" style={styles.section}>
          <View style={styles.planHeader}>
            <View
              style={[styles.tierBadge, { backgroundColor: tierColor + '20' }]}
            >
              <Ionicons name="diamond" size={24} color={tierColor} />
              <Text style={[styles.tierName, { color: tierColor }]}>
                {name}
              </Text>
            </View>
            <Text
              style={[
                styles.planDescription,
                { color: theme.colors.textSecondary },
              ]}
            >
              {description}
            </Text>
          </View>

          <View style={styles.featuresSection}>
            <Text style={[styles.featuresTitle, { color: theme.colors.text }]}>
              What&apos;s included:
            </Text>
            {features.map((feature, index) => (
              <View key={index} style={styles.feature}>
                <Ionicons
                  name="checkmark-circle"
                  size={16}
                  color={theme.colors.success}
                />
                <Text
                  style={[styles.featureText, { color: theme.colors.text }]}
                >
                  {feature}
                </Text>
              </View>
            ))}
          </View>
        </GlassCard>

        <GlassCard variant="elevated" style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Apply Coupon
          </Text>

          {discount > 0 ? (
            <View style={styles.couponApplied}>
              <View style={styles.couponInfo}>
                <Ionicons
                  name="checkmark-circle"
                  size={20}
                  color={theme.colors.success}
                />
                <View>
                  <Text
                    style={[styles.couponCode, { color: theme.colors.success }]}
                  >
                    {couponCode}
                  </Text>
                  <Text
                    style={[
                      styles.discountText,
                      { color: theme.colors.textSecondary },
                    ]}
                  >
                    -₦{discount.toLocaleString()} discount applied
                  </Text>
                </View>
              </View>
              <TouchableOpacity onPress={handleRemoveCoupon}>
                <Ionicons name="close" size={20} color={theme.colors.error} />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.couponInput}>
              <Input
                placeholder="Enter coupon code"
                value={couponCode}
                onChangeText={setCouponCode}
                style={styles.couponField}
                icon="gift"
              />
              <Button
                title="Apply"
                variant="outline"
                size="small"
                loading={applyingCoupon}
                onPress={handleApplyCoupon}
                disabled={!couponCode.trim()}
                style={styles.applyButton}
              />
            </View>
          )}
        </GlassCard>

        <GlassCard variant="elevated" style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Order Summary
          </Text>

          <View style={styles.orderDetails}>
            <View style={styles.orderRow}>
              <Text
                style={[
                  styles.orderLabel,
                  { color: theme.colors.textSecondary },
                ]}
              >
                Plan
              </Text>
              <Text style={[styles.orderValue, { color: theme.colors.text }]}>
                {name} ({getPeriodText(period!)})
              </Text>
            </View>

            <View style={styles.orderRow}>
              <Text
                style={[
                  styles.orderLabel,
                  { color: theme.colors.textSecondary },
                ]}
              >
                Base Price
              </Text>
              <Text style={[styles.orderValue, { color: theme.colors.text }]}>
                ₦{price.toLocaleString()}
              </Text>
            </View>

            {originalPrice && originalPrice > price && (
              <View style={styles.orderRow}>
                <Text
                  style={[
                    styles.orderLabel,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  You Save
                </Text>
                <Text
                  style={[styles.savingsText, { color: theme.colors.success }]}
                >
                  ₦{(originalPrice - price).toLocaleString()}
                </Text>
              </View>
            )}

            {discount > 0 && (
              <View style={styles.orderRow}>
                <Text
                  style={[
                    styles.orderLabel,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  Coupon Discount
                </Text>
                <Text
                  style={[
                    styles.discountAmount,
                    { color: theme.colors.success },
                  ]}
                >
                  -₦{discount.toLocaleString()}
                </Text>
              </View>
            )}

            <View style={styles.divider} />

            <View style={styles.orderRow}>
              <Text style={[styles.totalLabel, { color: theme.colors.text }]}>
                Total Amount
              </Text>
              <Text
                style={[styles.totalAmount, { color: theme.colors.primary }]}
              >
                ₦{finalAmount.toLocaleString()}
              </Text>
            </View>
          </View>
        </GlassCard>
        <Checkout
          onError={handlePaymentError}
          onSuccess={handlePaymentSuccess}
          onCancel={handleCancel}
          email={auth.currentUser?.email!}
          plan={paystackPlanCode!}
          planName={plan?.name!}
          amount={finalAmount}
          loading={processing}
        />

        <View style={styles.securityNotice}>
          <Ionicons
            name="shield-checkmark"
            size={16}
            color={theme.colors.success}
          />
          <Text
            style={[styles.securityText, { color: theme.colors.textSecondary }]}
          >
            Your payment is secure and encrypted • Cancel anytime
          </Text>
        </View>
      </ScrollView>
      <PaymentVerificationModal
        planName={plan?.name!}
        verificationStatus={verificationStatus}
        onClose={() => setVerificationStatus(null)}
      />
      <AlertModal {...alertState} />
    </BackgroundWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 0,
  },
  section: {
    padding: 20,
    marginBottom: 16,
  },
  planHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  tierBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 8,
    marginBottom: 12,
  },
  tierName: {
    fontSize: 16,
    fontFamily: 'Fredoka_700Bold',
    textTransform: 'uppercase',
  },
  planDescription: {
    fontSize: 14,
    fontFamily: 'Fredoka_400Regular',
    textAlign: 'center',
    lineHeight: 20,
  },
  featuresSection: {
    gap: 12,
  },
  featuresTitle: {
    fontSize: 16,
    fontFamily: 'Fredoka_600SemiBold',
    marginBottom: 8,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  featureText: {
    fontSize: 14,
    fontFamily: 'Fredoka_400Regular',
    flex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Fredoka_600SemiBold',
    marginBottom: 16,
  },
  couponInput: {
    gap: 12,
  },
  couponField: {
    flex: 1,
    color: 'white',
  },
  applyButton: {
    minWidth: 80,
  },
  couponApplied: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
  },
  couponInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  couponCode: {
    fontSize: 16,
    fontFamily: 'Fredoka_600SemiBold',
    marginBottom: 2,
  },
  discountText: {
    fontSize: 12,
    fontFamily: 'Fredoka_400Regular',
  },
  orderDetails: {
    gap: 12,
  },
  orderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderLabel: {
    fontSize: 14,
    fontFamily: 'Fredoka_400Regular',
  },
  orderValue: {
    fontSize: 14,
    fontFamily: 'Fredoka_500Medium',
  },
  savingsText: {
    fontSize: 14,
    fontFamily: 'Fredoka_600SemiBold',
  },
  discountAmount: {
    fontSize: 14,
    fontFamily: 'Fredoka_600SemiBold',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginVertical: 8,
  },
  totalLabel: {
    fontSize: 16,
    fontFamily: 'Fredoka_600SemiBold',
  },
  totalAmount: {
    fontSize: 20,
    fontFamily: 'Fredoka_700Bold',
  },
  payButton: {
    marginBottom: 16,
    borderRadius: 12,
  },
  securityNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
    marginBottom: 20,
  },
  securityText: {
    fontSize: 12,
    fontFamily: 'Fredoka_400Regular',
    textAlign: 'center',
  },
});
