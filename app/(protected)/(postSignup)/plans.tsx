import { BackgroundWrapper } from '@/components/layout/BackgroundWrapper';
import Back from '@/components/ui/Back';
import { AlertModal } from '@/components/ui/AlertModal';
import { Button } from '@/components/ui/Button';
import Loading from '@/components/ui/Loading';
import { useAlert } from '@/hooks/useAlert';
import { useSubscription } from '@/providers/SubscriptionProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { useToast } from '@/providers/ToastProvider';
import { DarkTheme } from '@/theme/theme';
import { SubscriptionPlan, SubscriptionTier } from '@/types/subscription.type';
import {
  canUseSubscriptionPurchase,
  isIOSSubscriptionPurchaseDisabled,
  subscriptionUnavailableMessage,
} from '@/utils/subscriptionAccess';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export default function SelectPlanScreen() {
  const { theme } = useTheme();
  const { showToast } = useToast();
  const { plans, isLoading } = useSubscription();
  const { showAlert, alertState } = useAlert();
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(
    null,
  );

  const handlePlanSelect = (plan: SubscriptionPlan) => {
    setSelectedPlan(plan);
  };

  const handleSubscribe = async () => {
    if (!canUseSubscriptionPurchase) {
      showToast(subscriptionUnavailableMessage, 'info');
      return;
    }

    if (!selectedPlan) {
      // Use AlertModal instead of Alert.alert
      await showAlert({
        title: 'Select a Plan',
        message: 'Please select a plan to continue',
        type: 'info',
        confirmText: 'OK',
      });
      return;
    }

    router.push({
      pathname: '/(protected)/payment',
      params: {
        planId: selectedPlan.id,
      },
    });
  };

  const handleSkip = async () => {
    const confirm = await showAlert({
      title: 'Continue with Free Plan?',
      message:
        'You can always upgrade later to access premium features. The free plan includes limited access to our content library.',
      type: 'info',
      confirmText: 'Continue Free',
      cancelText: 'Cancel',
    });

    if (confirm) {
      router.replace('/(protected)/home');
    }
  };

  const getTierColor = (tier: SubscriptionTier) => {
    switch (tier) {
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

  if (isIOSSubscriptionPurchaseDisabled) {
    return (
      <BackgroundWrapper variant="withCircles" paddingBottom={0} paddingTop={0}>
        <View style={styles.iosContainer}>
          <Back title="Choose Your Plan" />
          <View
            style={[
              styles.iosCard,
              { backgroundColor: theme.colors.surfaceVariant },
            ]}
          >
            <Text style={[styles.title, { color: theme.colors.text }]}>
              Free Access on iOS
            </Text>
            <Text
              style={[styles.subtitle, { color: theme.colors.textSecondary }]}
            >
              Subscriptions are unavailable on iOS in this version. You can
              continue using the app freely.
            </Text>
            <Button
              title="Continue to Home"
              onPress={() => router.replace('/(protected)/home')}
              size="small"
            />
          </View>
        </View>
      </BackgroundWrapper>
    );
  }

  if (isLoading) {
    return <Loading size="large" variant="orbital" />;
  }

  return (
    <BackgroundWrapper variant="withCircles" paddingBottom={0} paddingTop={0}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.colors.text }]}>
            Choose Your Plan
          </Text>
          <Text
            style={[styles.subtitle, { color: theme.colors.textSecondary }]}
          >
            Start with a free trial or choose a plan that works for you
          </Text>
        </View>

        <View style={styles.plansContainer}>
          {plans.map((plan) => {
            const tierColor = getTierColor(plan.tier);
            const isSelected = selectedPlan?.id === plan.id;

            return (
              <TouchableOpacity
                key={plan.id}
                style={[
                  styles.planCard,
                  isSelected && {
                    borderColor: tierColor,
                    borderWidth: 2,
                    transform: [{ scale: 1.02 }],
                  },
                ]}
                onPress={() => handlePlanSelect(plan)}
              >
                {plan.mostPopular && (
                  <View
                    style={[
                      styles.popularBadge,
                      { backgroundColor: tierColor },
                    ]}
                  >
                    <Text style={styles.popularText}>MOST POPULAR</Text>
                  </View>
                )}

                {plan.discount && (
                  <View
                    style={[
                      styles.discountBadge,
                      { backgroundColor: theme.colors.success },
                    ]}
                  >
                    <Text style={styles.discountText}>
                      {plan.discount.label}
                    </Text>
                  </View>
                )}

                <View style={styles.planHeader}>
                  <View
                    style={[
                      styles.tierIcon,
                      { backgroundColor: tierColor + '20' },
                    ]}
                  >
                    <Ionicons name="diamond" size={24} color={tierColor} />
                  </View>
                  <Text style={[styles.planName, { color: theme.colors.text }]}>
                    {plan.name}
                  </Text>
                  <Text
                    style={[
                      styles.planDescription,
                      { color: theme.colors.textSecondary },
                    ]}
                  >
                    {plan.description}
                  </Text>
                </View>

                <View style={styles.priceSection}>
                  <View style={styles.priceContainer}>
                    <Text style={[styles.price, { color: tierColor }]}>
                      ₦{plan.price.toLocaleString()}
                    </Text>
                    {plan.originalPrice && (
                      <Text
                        style={[
                          styles.originalPrice,
                          { color: theme.colors.textTertiary },
                        ]}
                      >
                        ₦{plan.originalPrice.toLocaleString()}
                      </Text>
                    )}
                  </View>
                  <Text
                    style={[
                      styles.period,
                      { color: theme.colors.textSecondary },
                    ]}
                  >
                    per {getPeriodText(plan?.period!)}
                  </Text>
                </View>

                <View style={styles.features}>
                  {plan.features.map((feature, index) => (
                    <View key={index} style={styles.feature}>
                      <Ionicons
                        name="checkmark-circle"
                        size={16}
                        color={theme.colors.success}
                      />
                      <Text
                        style={[
                          styles.featureText,
                          { color: theme.colors.text },
                        ]}
                      >
                        {feature}
                      </Text>
                    </View>
                  ))}
                </View>

                <View style={styles.selectionIndicator}>
                  {isSelected ? (
                    <Ionicons
                      name="checkmark-circle"
                      size={24}
                      color={tierColor}
                    />
                  ) : (
                    <View
                      style={[
                        styles.radioOuter,
                        { borderColor: theme.colors.textTertiary },
                      ]}
                    >
                      <View
                        style={[
                          styles.radioInner,
                          { backgroundColor: theme.colors.textTertiary },
                        ]}
                      />
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.freeOption}>
          <TouchableOpacity style={styles.freeCard} onPress={handleSkip}>
            <Ionicons name="book" size={24} color={theme.colors.primary} />
            <View style={styles.freeText}>
              <Text style={[styles.freeTitle, { color: theme.colors.text }]}>
                Free Plan
              </Text>
              <Text
                style={[
                  styles.freeDescription,
                  { color: theme.colors.textSecondary },
                ]}
              >
                Limited access • Basic features • Ad-supported
              </Text>
            </View>
            <Ionicons
              name="arrow-forward"
              size={20}
              color={theme.colors.primary}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.actions}>
          <Button
            title={
              isIOSSubscriptionPurchaseDisabled
                ? 'Subscriptions Unavailable on iOS'
                : selectedPlan
                  ? `Subscribe to ${
                      selectedPlan.name
                    } - ₦${selectedPlan.price.toLocaleString()}`
                  : 'Select a Plan to Continue'
            }
            onPress={handleSubscribe}
            disabled={!selectedPlan || !canUseSubscriptionPurchase}
            variant="primary"
            size="small"
            style={styles.subscribeButton}
          />

          <Button
            title="Continue with Free Plan"
            onPress={handleSkip}
            variant="outline"
            size="small"
            style={styles.skipButton}
          />
        </View>

        <View style={styles.securityNotice}>
          <Ionicons
            name="shield-checkmark"
            size={16}
            color={theme.colors.success}
          />
          <Text
            style={[styles.securityText, { color: theme.colors.textSecondary }]}
          >
            {isIOSSubscriptionPurchaseDisabled
              ? subscriptionUnavailableMessage
              : 'Secure payment powered by Paystack • Cancel anytime'}
          </Text>
        </View>
      </ScrollView>
      <AlertModal {...alertState} />
    </BackgroundWrapper>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 5,
    paddingBottom: 60,
    marginTop: DarkTheme.padding.paddingTop,
  },
  glassCard: {
    padding: 20,
  },
  iosContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  iosCard: {
    padding: 20,
    borderRadius: 16,
    gap: 14,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontFamily: 'Fredoka_700Bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    fontFamily: 'Fredoka_400Regular',
    textAlign: 'center',
    lineHeight: 22,
  },
  plansContainer: {
    gap: 30,
    marginBottom: 24,
  },
  planCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 20,
    position: 'relative',
  },
  popularBadge: {
    position: 'absolute',
    top: -10,
    left: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  popularText: {
    color: 'white',
    fontSize: 10,
    fontFamily: 'Fredoka_700Bold',
    textTransform: 'uppercase',
  },
  discountBadge: {
    position: 'absolute',
    top: -10,
    right: 20,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  discountText: {
    color: 'white',
    fontSize: 10,
    fontFamily: 'Fredoka_700Bold',
  },
  planHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  tierIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  planName: {
    fontSize: 20,
    fontFamily: 'Fredoka_700Bold',
    marginBottom: 4,
  },
  planDescription: {
    fontSize: 14,
    fontFamily: 'Fredoka_400Regular',
    textAlign: 'center',
  },
  priceSection: {
    alignItems: 'center',
    marginBottom: 20,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
    marginBottom: 4,
  },
  price: {
    fontSize: 32,
    fontFamily: 'Fredoka_700Bold',
  },
  originalPrice: {
    fontSize: 16,
    fontFamily: 'Fredoka_400Regular',
    textDecorationLine: 'line-through',
  },
  period: {
    fontSize: 14,
    fontFamily: 'Fredoka_400Regular',
  },
  features: {
    gap: 12,
    marginBottom: 20,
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
  selectionIndicator: {
    alignItems: 'center',
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  freeOption: {
    marginBottom: 24,
  },
  freeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    gap: 12,
  },
  freeText: {
    flex: 1,
  },
  freeTitle: {
    fontSize: 16,
    fontFamily: 'Fredoka_600SemiBold',
    marginBottom: 2,
  },
  freeDescription: {
    fontSize: 13,
    fontFamily: 'Fredoka_400Regular',
  },
  actions: {
    gap: 12,
    marginBottom: 16,
  },
  subscribeButton: {
    borderRadius: 12,
  },
  skipButton: {
    borderRadius: 12,
  },
  securityNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  securityText: {
    fontSize: 12,
    fontFamily: 'Fredoka_400Regular',
    textAlign: 'center',
  },
});
