import { GlassCard } from '@/components/ui/GlassCard';
import { useTheme } from '@/providers/ThemeProvider';
import { SubscriptionPlan } from '@/types/subscription.type';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface SubscriptionCardProps {
  plan: SubscriptionPlan;
  isCurrent: boolean;
  isRecommended?: boolean;
  onSelect: () => void;
}

export const SubscriptionCard: React.FC<SubscriptionCardProps> = ({
  plan,
  isCurrent,
  isRecommended = false,
  onSelect,
}) => {
  const { theme } = useTheme();

  const getTierColor = () => {
    switch (plan.tier) {
      case 'bronze':
        return '#CD7F32';
      case 'gold':
        return '#FFD700';
      default:
        return theme.colors.primary;
    }
  };

  const getButtonConfig = () => {
    if (isCurrent) {
      return {
        text: 'Current Plan',
        variant: 'current' as const,
        icon: 'checkmark',
      };
    }

    if (isRecommended) {
      return {
        text: 'Recommended Upgrade',
        variant: 'recommended' as const,
        icon: 'rocket',
      };
    }

    return {
      text: 'Choose Plan',
      variant: 'default' as const,
      icon: 'arrow-forward',
    };
  };

  const buttonConfig = getButtonConfig();
  const tierColor = getTierColor();

  return (
    <GlassCard
      variant={plan.mostPopular ? 'elevated' : 'subtle'}
      style={[
        styles.card,
        plan.mostPopular ? styles.popularCard : {},
        isRecommended ? styles.recommendedCard : {},
      ]}
    >
      {/* Badges */}
      <View style={styles.badgeContainer}>
        {plan.mostPopular && (
          <View style={[styles.popularBadge, { backgroundColor: tierColor }]}>
            <Text style={styles.popularText}>Most Popular</Text>
          </View>
        )}
        {isRecommended && !isCurrent && (
          <View
            style={[
              styles.recommendedBadge,
              { backgroundColor: theme.colors.success },
            ]}
          >
            <Ionicons name="star" size={12} color="white" />
            <Text style={styles.recommendedText}>Recommended</Text>
          </View>
        )}
      </View>

      <View style={styles.header}>
        <View style={styles.planInfo}>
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

        {isCurrent && (
          <View
            style={[
              styles.currentBadge,
              { backgroundColor: theme.colors.success },
            ]}
          >
            <Ionicons name="checkmark" size={14} color="white" />
            <Text style={styles.currentText}>Current</Text>
          </View>
        )}
      </View>

      <View style={styles.priceSection}>
        <Text style={[styles.price, { color: tierColor }]}>
          ₦{plan.price.toLocaleString()}
        </Text>
        <Text style={[styles.interval, { color: theme.colors.textSecondary }]}>
          per {plan.interval}
        </Text>
        {plan.price === 0 && (
          <Text style={[styles.freeForever, { color: theme.colors.success }]}>
            Free forever
          </Text>
        )}
      </View>

      <View style={styles.features}>
        {plan.features.slice(0, 4).map((feature, index) => (
          <View key={index} style={styles.feature}>
            <Ionicons
              name="checkmark-circle"
              size={16}
              color={theme.colors.success}
            />
            <Text
              style={[styles.featureText, { color: theme.colors.text }]}
              numberOfLines={2}
            >
              {feature}
            </Text>
          </View>
        ))}
        {plan.features.length > 4 && (
          <Text style={[styles.moreFeatures, { color: theme.colors.primary }]}>
            +{plan.features.length - 4} more features
          </Text>
        )}
      </View>

      <TouchableOpacity
        style={[
          styles.button,
          {
            backgroundColor:
              buttonConfig.variant === 'current'
                ? theme.colors.surface
                : buttonConfig.variant === 'recommended'
                ? tierColor
                : tierColor,
            borderColor: tierColor,
            opacity: buttonConfig.variant === 'current' ? 0.8 : 1,
          },
        ]}
        onPress={onSelect}
        disabled={buttonConfig.variant === 'current'}
      >
        <Ionicons
          name={buttonConfig.icon as any}
          size={16}
          color={buttonConfig.variant === 'current' ? tierColor : 'white'}
        />
        <Text
          style={[
            styles.buttonText,
            {
              color: buttonConfig.variant === 'current' ? tierColor : 'white',
              fontFamily:
                buttonConfig.variant === 'recommended'
                  ? 'Fredoka_700Bold'
                  : 'Fredoka_600SemiBold',
            },
          ]}
        >
          {buttonConfig.text}
        </Text>
        {buttonConfig.variant === 'default' && (
          <Ionicons name="arrow-forward" size={16} color="white" />
        )}
      </TouchableOpacity>
    </GlassCard>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: 20,
    marginBottom: 8,
    position: 'relative',
  },
  popularCard: {
    borderWidth: 2,
    borderColor: '#FFD700',
  },
  recommendedCard: {
    borderWidth: 2,
    borderColor: '#4CAF50',
    transform: [{ scale: 1.02 }],
  },
  badgeContainer: {
    position: 'absolute',
    top: -8,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  popularBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  recommendedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  popularText: {
    color: 'white',
    fontSize: 11,
    fontFamily: 'Fredoka_600SemiBold',
  },
  recommendedText: {
    color: 'white',
    fontSize: 11,
    fontFamily: 'Fredoka_600SemiBold',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
    marginTop: 8,
  },
  planInfo: {
    flex: 1,
  },
  planName: {
    fontSize: 20,
    fontFamily: 'Fredoka_600SemiBold',
    marginBottom: 4,
  },
  planDescription: {
    fontSize: 14,
    fontFamily: 'Fredoka_400Regular',
    lineHeight: 18,
  },
  currentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  currentText: {
    color: 'white',
    fontSize: 11,
    fontFamily: 'Fredoka_600SemiBold',
  },
  priceSection: {
    alignItems: 'center',
    marginBottom: 20,
  },
  price: {
    fontSize: 32,
    fontFamily: 'Fredoka_700Bold',
    marginBottom: 4,
  },
  interval: {
    fontSize: 14,
    fontFamily: 'Fredoka_400Regular',
    marginBottom: 4,
  },
  freeForever: {
    fontSize: 12,
    fontFamily: 'Fredoka_600SemiBold',
    textTransform: 'uppercase',
  },
  features: {
    gap: 10,
    marginBottom: 20,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  featureText: {
    fontSize: 13,
    fontFamily: 'Fredoka_400Regular',
    flex: 1,
    lineHeight: 18,
  },
  moreFeatures: {
    fontSize: 12,
    fontFamily: 'Fredoka_500Medium',
    textAlign: 'center',
    marginTop: 4,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    gap: 8,
    borderWidth: 2,
  },
  buttonText: {
    fontSize: 15,
    fontFamily: 'Fredoka_600SemiBold',
  },
});
