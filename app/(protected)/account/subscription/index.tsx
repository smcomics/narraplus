import { BackgroundWrapper } from '@/components/layout/BackgroundWrapper';
import { Button } from '@/components/ui/Button';
import { CurrentSubscription } from '@/components/subscription/CurrentSubscription';
import { SubscriptionCard } from '@/components/subscription/SubscriptionCard';
import Back from '@/components/ui/Back';
import { useProfile } from '@/providers/ProfileProvider';
import { useSubscription } from '@/providers/SubscriptionProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { useToast } from '@/providers/ToastProvider';
import { SubscriptionPlan } from '@/types/subscription.type';
import {
  canUseSubscriptionPurchase,
  isIOSSubscriptionPurchaseDisabled,
  subscriptionUnavailableMessage,
} from '@/utils/subscriptionAccess';
import { useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

export default function SubscriptionScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const { showToast } = useToast();
  const { plans, isLoading } = useSubscription();
  const { profile } = useProfile();

  const availablePlans = useMemo(() => {
    const filtered = plans.filter((plan) => plan.tier !== 'free');

    return filtered.sort((a, b) => a.price - b.price);
  }, [plans]);

  if (isIOSSubscriptionPurchaseDisabled) {
    return (
      <BackgroundWrapper variant="withCircles" paddingBottom={0}>
        <View style={styles.loadingContainer}>
          <Text style={[styles.loadingText, { color: theme.colors.text }]}>
            Free access on iOS
          </Text>
          <Text
            style={[
              styles.sectionSubtitle,
              { color: theme.colors.textSecondary, textAlign: 'center' },
            ]}
          >
            Subscriptions are unavailable on iOS in this version. The app
            remains fully usable without them.
          </Text>
          <Button
            title="Continue to Home"
            onPress={() => router.replace('/(protected)/home')}
            size="small"
            style={{ marginTop: 16 }}
          />
        </View>
      </BackgroundWrapper>
    );
  }

  const handleSubscribe = async (selectedPlan: SubscriptionPlan) => {
    if (!canUseSubscriptionPurchase) {
      showToast(subscriptionUnavailableMessage, 'info');
      return;
    }

    router.push({
      pathname: '/(protected)/payment',
      params: {
        planId: selectedPlan.id,
      },
    });
  };

  if (isLoading) {
    return (
      <BackgroundWrapper variant="withCircles" paddingBottom={0}>
        <View style={styles.loadingContainer}>
          <Text style={[styles.loadingText, { color: theme.colors.text }]}>
            Loading subscription plans...
          </Text>
        </View>
      </BackgroundWrapper>
    );
  }

  return (
    <BackgroundWrapper variant="withCircles" paddingBottom={0}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <Back title="Subscription Plans" />

        <CurrentSubscription />

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
                Available Plans
              </Text>
              <Text
                style={[
                  styles.sectionSubtitle,
                  { color: theme.colors.textSecondary },
                ]}
              >
                Manage your subscription or switch plans
              </Text>
            </View>
          </View>

          <View style={styles.plansGrid}>
            {isIOSSubscriptionPurchaseDisabled && (
              <View
                style={[
                  styles.faqItem,
                  { backgroundColor: theme.colors.surfaceVariant },
                ]}
              >
                <Text
                  style={[styles.faqQuestion, { color: theme.colors.text }]}
                >
                  Purchases unavailable on iOS
                </Text>
                <Text
                  style={[
                    styles.faqAnswer,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  {subscriptionUnavailableMessage}
                </Text>
              </View>
            )}
            {availablePlans.map((plan) => (
              <SubscriptionCard
                key={plan.id}
                plan={plan}
                isCurrent={
                  profile?.subscription?.planId === plan?.paystackPlanCode &&
                  profile?.subscription.status === 'active'
                }
                isRecommended={plan.mostPopular}
                onSelect={() => handleSubscribe(plan)}
              />
            ))}
          </View>
        </View>

        {/* FAQ Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Frequently Asked Questions
          </Text>

          <View style={styles.faqList}>
            {faq.map((faq, index) => (
              <View
                key={index}
                style={[
                  styles.faqItem,
                  { backgroundColor: theme.colors.surfaceVariant },
                ]}
              >
                <Text
                  style={[styles.faqQuestion, { color: theme.colors.text }]}
                >
                  {faq.question}
                </Text>
                <Text
                  style={[
                    styles.faqAnswer,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  {faq.answer}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </BackgroundWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  loadingText: {
    fontSize: 16,
    fontFamily: 'Fredoka_400Regular',
  },
  section: {
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 24,
    fontFamily: 'Fredoka_600SemiBold',
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 16,
    fontFamily: 'Fredoka_400Regular',
    lineHeight: 22,
    maxWidth: '80%',
  },
  managementBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  managementText: {
    fontSize: 12,
    fontFamily: 'Fredoka_600SemiBold',
  },
  plansGrid: {
    gap: 16,
    marginBottom: 24,
  },
  quickActions: {
    marginTop: 16,
  },
  actionsTitle: {
    fontSize: 14,
    fontFamily: 'Fredoka_500Medium',
    marginBottom: 12,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    gap: 8,
  },
  actionText: {
    fontSize: 14,
    fontFamily: 'Fredoka_500Medium',
  },
  helpGrid: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  helpCard: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    gap: 8,
  },
  helpTitle: {
    fontSize: 14,
    fontFamily: 'Fredoka_600SemiBold',
    textAlign: 'center',
  },
  helpText: {
    fontSize: 12,
    fontFamily: 'Fredoka_400Regular',
    textAlign: 'center',
    lineHeight: 16,
  },
  faqList: {
    gap: 12,
    marginTop: 16,
  },
  faqItem: {
    padding: 16,
    borderRadius: 12,
  },
  faqQuestion: {
    fontSize: 16,
    fontFamily: 'Fredoka_600SemiBold',
    marginBottom: 8,
  },
  faqAnswer: {
    fontSize: 14,
    fontFamily: 'Fredoka_400Regular',
    lineHeight: 20,
  },
});

const faq = [
  {
    question: 'Can I change my plan anytime?',
    answer:
      'Yes! Upgrades take effect immediately with prorated billing. Downgrades apply from your next billing cycle.',
  },
  {
    question: 'What happens if I downgrade?',
    answer:
      "You keep premium features until the end of your billing period. After that, you'll have access to your new plan's features.",
  },
  {
    question: 'Do you offer refunds?',
    answer:
      'We offer a 7-day money-back guarantee for new subscriptions. Contact support for refund requests.',
  },
  {
    question: 'Can I cancel my subscription?',
    answer:
      'Yes, cancel anytime. Your subscription remains active until the end of the billing period.',
  },
];
