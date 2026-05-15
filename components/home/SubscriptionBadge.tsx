import { GlassCard } from '@/components/ui/GlassCard';
import { useProfile } from '@/providers/ProfileProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { DarkTheme } from '@/theme/theme';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { isIOSSubscriptionPurchaseDisabled } from '@/utils/subscriptionAccess';

export const SubscriptionBadge: React.FC = () => {
  const { theme } = useTheme();
  const { isPremium, profile } = useProfile();

  if (isIOSSubscriptionPurchaseDisabled) return null;

  const subscriptionPlan = profile?.subscription.plan;

  const handlePress = () => {
    router.push('/(protected)/account/subscription' as any);
  };

  const getPlanDetails = () => {
    if (isPremium && subscriptionPlan) {
      return {
        title: subscriptionPlan,
        icon: 'diamond' as const,
        color: getTierColor(subscriptionPlan),
        description: 'Premium Member',
      };
    } else {
      return {
        title: 'Free Plan',
        icon: 'person' as const,
        color: theme.colors.textSecondary,
        description: 'Upgrade to unlock more',
      };
    }
  };

  const getTierColor = (planName: string): string => {
    switch (planName.toLowerCase()) {
      case 'bronze':
        return '#CD7F32';
      case 'silver':
        return '#C0C0C0';
      case 'gold':
        return '#FFD700';
      case 'premium':
        return theme.colors.primary;
      default:
        return theme.colors.primary;
    }
  };

  const planDetails = getPlanDetails();

  return (
    <TouchableOpacity onPress={handlePress} activeOpacity={0.8}>
      <GlassCard variant="elevated" style={styles.container}>
        <View style={styles.content}>
          <View
            style={[
              styles.iconContainer,
              { backgroundColor: planDetails.color + '20' },
            ]}
          >
            <Ionicons
              name={planDetails.icon}
              size={20}
              color={planDetails.color}
            />
          </View>

          <View style={styles.textContainer}>
            <Text style={[styles.planTitle, { color: theme.colors.text }]}>
              {planDetails.title}
            </Text>
            <Text
              style={[
                styles.planDescription,
                { color: theme.colors.textSecondary },
              ]}
            >
              {planDetails.description}
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={16}
            color={theme.colors.textSecondary}
          />
        </View>
      </GlassCard>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    marginHorizontal: DarkTheme.padding.appPadding,
    marginBottom: 8,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textContainer: {
    flex: 1,
    gap: 2,
  },
  planTitle: {
    fontSize: 16,
    fontFamily: 'Fredoka_600SemiBold',
  },
  planDescription: {
    fontSize: 12,
    fontFamily: 'Fredoka_400Regular',
  },
});
