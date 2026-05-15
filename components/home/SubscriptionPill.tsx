import { useProfile } from '@/providers/ProfileProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { DarkTheme } from '@/theme/theme';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { isIOSSubscriptionPurchaseDisabled } from '@/utils/subscriptionAccess';

export const SubscriptionPill: React.FC = () => {
  const { theme } = useTheme();
  const { isPremium, profile } = useProfile();

  if (isIOSSubscriptionPurchaseDisabled) return null;

  const subscriptionPlan = profile?.subscription?.plan;

  const handlePress = () => {
    router.push('/(protected)/account/subscription' as any);
  };

  const getPlanDetails = () => {
    if (isPremium && subscriptionPlan) {
      return {
        title: subscriptionPlan,
        icon: 'diamond' as const,
        color: getTierColor(subscriptionPlan),
      };
    } else {
      return {
        title: 'Free',
        icon: 'person' as const,
        color: theme.colors.textSecondary,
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
        return theme.colors.textSecondary;
    }
  };

  const planDetails = getPlanDetails();

  return (
    <TouchableOpacity onPress={handlePress} activeOpacity={0.8}>
      <View
        style={[
          styles.container,
          { backgroundColor: planDetails.color + '20' },
        ]}
      >
        <Ionicons name={planDetails.icon} size={14} color={planDetails.color} />
        <Text style={[styles.planText, { color: planDetails.color }]}>
          {planDetails.title}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: 'flex-end',
    marginHorizontal: DarkTheme.padding.appPadding,
  },
  planText: {
    fontSize: 12,
    fontFamily: 'Fredoka_600SemiBold',
    textTransform: 'uppercase',
  },
});
