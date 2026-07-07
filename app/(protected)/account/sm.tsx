import { BackgroundWrapper } from '@/components/layout/BackgroundWrapper';
import Back from '@/components/ui/Back';
import { Button } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import { useProfile } from '@/providers/ProfileProvider';
import { useSubscription } from '@/providers/SubscriptionProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { useToast } from '@/providers/ToastProvider';
import { DarkTheme } from '@/theme/theme';
import { calculateNextPaymentDate } from '@/utils/helper';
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

export default function SMComicScreen() {
  const { theme } = useTheme();
  const { profile, updateProfile } = useProfile();
  const { getPlanByTier } = useSubscription();
  const { showToast } = useToast();
  const [processing, setProcessing] = useState(false);
  const bronzePlan = getPlanByTier('bronze');

  if (isIOSSubscriptionPurchaseDisabled) {
    return (
      <BackgroundWrapper variant="withCircles" paddingBottom={0}>
        <Back title="Narraplus Wallet" />
        <View style={styles.iosContainer}>
          <Text style={[styles.subscriptionTitle, { color: theme.colors.text }]}>
            Free access on iOS
          </Text>
          <Text
            style={[
              styles.subscriptionDescription,
              { color: theme.colors.textSecondary, textAlign: 'center' },
            ]}
          >
            Subscription features are unavailable on iOS in this version.
            Coins and free content access remain available.
          </Text>
          <Button
            title="Back to Home"
            onPress={() => router.replace('/(protected)/home')}
            size="small"
            style={styles.subscribeButton}
          />
        </View>
      </BackgroundWrapper>
    );
  }

  const bronzePlanCost = bronzePlan?.coinCost || 5000;
  const userCoins = profile?.coins || 0;
  const hasActiveSubscription = profile?.subscription?.status === 'active';

  const canPurchaseBronze =
    canUseSubscriptionPurchase &&
    !hasActiveSubscription &&
    userCoins >= bronzePlanCost;

  const handleBronzeSubscription = async () => {
    if (!canUseSubscriptionPurchase) {
      showToast(subscriptionUnavailableMessage, 'info');
      return;
    }

    if (!profile || !canPurchaseBronze || !bronzePlan) return;

    const subscriptionData = {
      status: 'active' as const,
      plan: bronzePlan.name,
      planId: bronzePlan.paystackPlanCode,
      period: bronzePlan.period as 'monthly',
      customerCode: profile?.subscription?.customerCode || '',
      subscriptionMethod: 'coin' as const,
      nextPaymentDate: calculateNextPaymentDate(30, new Date()).toISOString(),
      startedAt: new Date().toISOString(),
    };

    setProcessing(true);
    try {
      await updateProfile({
        subscription: subscriptionData,
        coins: profile.coins - bronzePlanCost,
      });
      showToast(
        `🎉 Bronze subscription activated for ${bronzePlanCost} coins!`,
        'success',
      );
    } catch {
      showToast('Failed to process subscription', 'error');
    } finally {
      setProcessing(false);
    }
  };

  const getEarnCoinsOptions = () => [
    {
      icon: 'flame' as const,
      title: 'Daily Streak',
      description: 'Claim 5 coins every day',
      coins: '+5',
      onPress: () => router.push('/(protected)/home'),
    },
    {
      icon: 'book' as const,
      title: 'Read Content',
      description: 'Earn coins by reading',
      coins: '+5',
      onPress: () => router.push('/(protected)/library'),
    },
    {
      icon: 'chatbubble' as const,
      title: 'Community Posts',
      description: 'Engage with community',
      coins: '+2',
      onPress: () => router.push('/(protected)/community'),
    },
  ];

  return (
    <BackgroundWrapper variant="withCircles" paddingBottom={0}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <Back
          title="Narraplus Wallet"
          subtitle="Your digital currency for premium experiences"
        />

        <GlassCard variant="elevated" style={styles.balanceCard}>
          <View style={styles.balanceHeader}>
            <View style={styles.coinIcon}>
              <Ionicons name="sparkles" size={32} color="#FFD700" />
            </View>
            <View style={styles.balanceInfo}>
              <Text
                style={[
                  styles.balanceLabel,
                  { color: theme.colors.textSecondary },
                ]}
              >
                Available Balance
              </Text>
              <Text style={[styles.balanceAmount, { color: '#FFD700' }]}>
                {profile?.coins.toLocaleString()} Narra Coins
              </Text>
            </View>
          </View>

          <View style={styles.balanceActions}>
            <TouchableOpacity
              style={[
                styles.actionButton,
                { backgroundColor: theme.colors.primary + '20' },
              ]}
              onPress={() => router.push('/(protected)/library')}
            >
              <Ionicons
                name="add-circle"
                size={20}
                color={theme.colors.primary}
              />
              <Text
                style={[styles.actionText, { color: theme.colors.primary }]}
              >
                Earn More
              </Text>
            </TouchableOpacity>

            {/* <TouchableOpacity
              style={[
                styles.actionButton,
                { backgroundColor: theme.colors.success + '20' },
              ]}
              onPress={() => router.push('/(protected)/coin-history')}
            >
              <Ionicons name="time" size={20} color={theme.colors.success} />
              <Text
                style={[styles.actionText, { color: theme.colors.success }]}
              >
                History
              </Text>
            </TouchableOpacity> */}
          </View>
        </GlassCard>

        {/* Bronze Subscription Card */}
        <GlassCard
          variant={canPurchaseBronze ? 'elevated' : 'subtle'}
          style={[styles.subscriptionCard]}
        >
          <View style={styles.subscriptionHeader}>
            <View style={styles.subscriptionBadge}>
              <Ionicons name="diamond" size={20} color="#CD7F32" />
              <Text style={styles.subscriptionBadgeText}>Bronze</Text>
            </View>

            {hasActiveSubscription && (
              <View
                style={[
                  styles.activeBadge,
                  { backgroundColor: theme.colors.success },
                ]}
              >
                <Ionicons name="checkmark" size={12} color="white" />
                <Text style={styles.activeBadgeText}>Active</Text>
              </View>
            )}
          </View>

          <Text
            style={[styles.subscriptionTitle, { color: theme.colors.text }]}
          >
            Bronze Subscription
          </Text>

          <Text
            style={[
              styles.subscriptionDescription,
              { color: theme.colors.textSecondary },
            ]}
          >
            {isIOSSubscriptionPurchaseDisabled
              ? `${subscriptionUnavailableMessage} Reading and watching remain available.`
              : 'Unlock basic premium features with your Narra Coins'}
          </Text>

          <View style={styles.subscriptionFooter}>
            <View style={styles.coinCost}>
              <Ionicons name="sparkles" size={20} color="#FFD700" />
              <Text style={[styles.coinAmount, { color: '#FFD700' }]}>
                {bronzePlanCost} coins
              </Text>
            </View>

            <Button
              title={
                isIOSSubscriptionPurchaseDisabled
                  ? 'Unavailable on iOS'
                  : hasActiveSubscription
                    ? 'Currently Active'
                    : userCoins < bronzePlanCost
                      ? `Need ${bronzePlanCost - userCoins} More Coins`
                      : 'Activate with Coins'
              }
              onPress={handleBronzeSubscription}
              variant={canPurchaseBronze ? 'primary' : 'outline'}
              size="small"
              loading={processing}
              disabled={!canPurchaseBronze}
              icon={canPurchaseBronze ? 'sparkles' : 'lock-closed'}
            />
          </View>

          {!canPurchaseBronze && (
            <View
              style={[
                styles.requirementNotice,
                { backgroundColor: theme.colors.surface },
              ]}
            >
              <Ionicons
                name="information-circle"
                size={16}
                color={theme.colors.textSecondary}
              />
              <Text
                style={[
                  styles.requirementText,
                  { color: theme.colors.textSecondary },
                ]}
              >
                {hasActiveSubscription
                  ? 'You already have an active subscription'
                  : `You need ${
                      bronzePlanCost - userCoins
                    } more coins to activate`}
              </Text>
            </View>
          )}
        </GlassCard>

        {/* Ways to Earn Section */}
        <View style={styles.earnSection}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            🎯 Ways to Earn Coins
          </Text>
          <Text
            style={[
              styles.sectionSubtitle,
              { color: theme.colors.textSecondary },
            ]}
          >
            Boost your coin balance with these activities
          </Text>

          <View style={styles.earnOptions}>
            {getEarnCoinsOptions().map((option, index) => (
              <View style={styles.earnOptionHeader} key={index}>
                <View
                  style={[
                    styles.earnIcon,
                    { backgroundColor: theme.colors.primary + '20' },
                  ]}
                >
                  <Ionicons
                    name={option.icon}
                    size={20}
                    color={theme.colors.primary}
                  />
                </View>
                <View style={styles.earnInfo}>
                  <Text
                    style={[styles.earnTitle, { color: theme.colors.text }]}
                  >
                    {option.title}
                  </Text>
                  <Text
                    style={[
                      styles.earnDescription,
                      { color: theme.colors.textSecondary },
                    ]}
                  >
                    {option.description}
                  </Text>
                </View>
                <View style={styles.coinReward}>
                  <Text style={[styles.coinRewardText, { color: '#FFD700' }]}>
                    {option.coins}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Value Proposition */}
        <GlassCard variant="subtle" style={styles.valueCard}>
          <View style={styles.valueContent}>
            <Ionicons name="trophy" size={40} color={theme.colors.primary} />
            <Text style={[styles.valueTitle, { color: theme.colors.text }]}>
              Why Narra Coins?
            </Text>
            <Text
              style={[
                styles.valueDescription,
                { color: theme.colors.textSecondary },
              ]}
            >
              Narra Coins give you access to premium features, exclusive
              content, and special rewards. Earn them through daily activities
              and use them to enhance your reading experience.
            </Text>
          </View>
        </GlassCard>
      </ScrollView>
    </BackgroundWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: DarkTheme.padding.appPadding,
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontFamily: 'Fredoka_700Bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    fontFamily: 'Fredoka_400Regular',
    lineHeight: 22,
  },
  balanceCard: {
    paddingHorizontal: DarkTheme.padding.appPadding,
    marginVertical: 16,
    padding: 20,
  },
  iosContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: DarkTheme.padding.appPadding,
    gap: 14,
  },
  balanceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  coinIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  balanceInfo: {
    flex: 1,
  },
  balanceLabel: {
    fontSize: 14,
    fontFamily: 'Fredoka_400Regular',
    marginBottom: 4,
  },
  balanceAmount: {
    fontSize: 32,
    fontFamily: 'Fredoka_700Bold',
  },
  balanceActions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
  },
  actionText: {
    fontSize: 14,
    fontFamily: 'Fredoka_600SemiBold',
  },
  subscriptionCard: {
    paddingHorizontal: DarkTheme.padding.appPadding,
    marginBottom: 24,
    padding: 20,
  },
  disabledCard: {
    opacity: 0.7,
  },
  subscriptionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  subscriptionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: 'rgba(205, 127, 50, 0.1)',
  },
  subscriptionBadgeText: {
    color: '#CD7F32',
    fontSize: 12,
    fontFamily: 'Fredoka_600SemiBold',
    textTransform: 'uppercase',
  },
  activeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  activeBadgeText: {
    color: 'white',
    fontSize: 10,
    fontFamily: 'Fredoka_600SemiBold',
  },
  subscriptionTitle: {
    fontSize: 20,
    fontFamily: 'Fredoka_600SemiBold',
    marginBottom: 8,
  },
  subscriptionDescription: {
    fontSize: 14,
    fontFamily: 'Fredoka_400Regular',
    marginBottom: 16,
    lineHeight: 20,
  },
  features: {
    gap: 10,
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
    lineHeight: 18,
  },
  subscriptionFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  coinCost: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  coinAmount: {
    fontSize: 18,
    fontFamily: 'Fredoka_700Bold',
  },
  duration: {
    fontSize: 12,
    fontFamily: 'Fredoka_400Regular',
  },
  subscribeButton: {
    minWidth: 160,
  },
  requirementNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
  },
  requirementText: {
    fontSize: 12,
    fontFamily: 'Fredoka_400Regular',
    flex: 1,
  },
  earnSection: {
    paddingHorizontal: DarkTheme.padding.appPadding,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 22,
    fontFamily: 'Fredoka_700Bold',
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    fontFamily: 'Fredoka_400Regular',
    marginBottom: 20,
  },
  earnOptions: {
    gap: 20,
    marginBottom: 10,
  },
  earnOption: {
    padding: DarkTheme.padding.appPadding,
    borderRadius: 12,
  },
  earnOptionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  earnIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  earnInfo: {
    flex: 1,
  },
  earnTitle: {
    fontSize: 16,
    fontFamily: 'Fredoka_600SemiBold',
    marginBottom: 4,
  },
  earnDescription: {
    fontSize: 12,
    fontFamily: 'Fredoka_400Regular',
  },
  coinReward: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
  },
  coinRewardText: {
    fontSize: 12,
    fontFamily: 'Fredoka_700Bold',
  },
  valueCard: {
    paddingHorizontal: DarkTheme.padding.appPadding,
    marginBottom: 40,
    padding: 24,
  },
  valueContent: {
    alignItems: 'center',
  },
  valueTitle: {
    fontSize: 20,
    fontFamily: 'Fredoka_600SemiBold',
    marginTop: 16,
    marginBottom: 12,
    textAlign: 'center',
  },
  valueDescription: {
    fontSize: 14,
    fontFamily: 'Fredoka_400Regular',
    textAlign: 'center',
    lineHeight: 20,
  },
});
