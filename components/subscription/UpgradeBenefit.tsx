import { Button } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import { useTheme } from '@/providers/ThemeProvider';
import { SubscriptionPlan } from '@/types/subscription.type';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface UpgradeBenefitsProps {
  currentPlan: SubscriptionPlan;
  recommendedPlan: SubscriptionPlan;
  onUpgrade: () => void;
}

export const UpgradeBenefits: React.FC<UpgradeBenefitsProps> = ({
  currentPlan,
  recommendedPlan,
  onUpgrade,
}) => {
  const { theme } = useTheme();

  const newFeatures = recommendedPlan.features
    .filter((feature) => !currentPlan.features.includes(feature))
    .slice(0, 3);

  const savings =
    currentPlan.price > 0
      ? Math.round(
          ((recommendedPlan.price - currentPlan.price) / currentPlan.price) *
            100
        )
      : 0;

  return (
    <GlassCard variant="elevated" style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleSection}>
          <Ionicons name="rocket" size={24} color={theme.colors.primary} />
          <Text style={[styles.title, { color: theme.colors.text }]}>
            Upgrade to {recommendedPlan.name}
          </Text>
        </View>
        {savings > 0 && (
          <View
            style={[
              styles.savingsBadge,
              { backgroundColor: theme.colors.success },
            ]}
          >
            <Text style={styles.savingsText}>Better Value</Text>
          </View>
        )}
      </View>

      <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
        Unlock premium features and enhance your experience
      </Text>

      {newFeatures.length > 0 && (
        <View style={styles.benefits}>
          <Text style={[styles.benefitsTitle, { color: theme.colors.text }]}>
            You'll get:
          </Text>
          {newFeatures.map((feature, index) => (
            <View key={index} style={styles.benefit}>
              <Ionicons
                name="sparkles"
                size={16}
                color={theme.colors.primary}
              />
              <Text style={[styles.benefitText, { color: theme.colors.text }]}>
                {feature}
              </Text>
            </View>
          ))}
        </View>
      )}

      <View style={styles.footer}>
        <View style={styles.priceComparison}>
          <Text
            style={[styles.oldPrice, { color: theme.colors.textSecondary }]}
          >
            ₦{currentPlan.price.toLocaleString()}
          </Text>
          <Text style={[styles.newPrice, { color: theme.colors.primary }]}>
            ₦{recommendedPlan.price.toLocaleString()}
          </Text>
          <Text
            style={[styles.priceNote, { color: theme.colors.textSecondary }]}
          >
            per {recommendedPlan.interval}
          </Text>
        </View>

        <Button
          title={`Upgrade to ${recommendedPlan.name}`}
          variant="primary"
          size="small"
          onPress={onUpgrade}
          icon="arrow-forward"
          style={styles.upgradeButton}
        />
      </View>
    </GlassCard>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    marginBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  titleSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontFamily: 'Fredoka_600SemiBold',
    flex: 1,
  },
  savingsBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  savingsText: {
    color: 'white',
    fontSize: 11,
    fontFamily: 'Fredoka_600SemiBold',
  },
  subtitle: {
    fontSize: 14,
    fontFamily: 'Fredoka_400Regular',
    marginBottom: 16,
    lineHeight: 20,
  },
  benefits: {
    marginBottom: 20,
  },
  benefitsTitle: {
    fontSize: 16,
    fontFamily: 'Fredoka_600SemiBold',
    marginBottom: 8,
  },
  benefit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  benefitText: {
    fontSize: 14,
    fontFamily: 'Fredoka_400Regular',
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceComparison: {
    alignItems: 'flex-start',
  },
  oldPrice: {
    fontSize: 14,
    fontFamily: 'Fredoka_400Regular',
    textDecorationLine: 'line-through',
  },
  newPrice: {
    fontSize: 20,
    fontFamily: 'Fredoka_700Bold',
  },
  priceNote: {
    fontSize: 12,
    fontFamily: 'Fredoka_400Regular',
  },
  upgradeButton: {
    borderRadius: 12,
    minWidth: 160,
  },
});
