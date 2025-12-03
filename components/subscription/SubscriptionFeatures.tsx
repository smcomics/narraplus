import { GlassCard } from '@/components/ui/GlassCard';
import { useTheme } from '@/providers/ThemeProvider';
import { SubscriptionPlan } from '@/types/subscription.type';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface SubscriptionFeaturesProps {
  plans: SubscriptionPlan[];
}

export const SubscriptionFeatures: React.FC<SubscriptionFeaturesProps> = ({ plans }) => {
  const { theme } = useTheme();

  // Get all unique features across all plans
  const allFeatures = Array.from(
    new Set(plans.flatMap(plan => plan.features))
  );

  return (
    <GlassCard variant="elevated" style={styles.container}>
      <Text style={[styles.title, { color: theme.colors.text }]}>
        Feature Comparison
      </Text>
      <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
        Compare features across all plans to find what's best for you
      </Text>

      <View style={styles.table}>
        {/* Header Row */}
        <View style={styles.headerRow}>
          <View style={styles.featureColumn}>
            <Text style={[styles.headerText, { color: theme.colors.textSecondary }]}>
              Features
            </Text>
          </View>
          {plans.map(plan => (
            <View key={plan.id} style={styles.planColumn}>
              <Text style={[styles.planName, { color: theme.colors.text }]}>
                {plan.name}
              </Text>
              <Text style={[styles.planPrice, { color: theme.colors.primary }]}>
                {plan.price > 0 ? `₦${plan.price.toLocaleString()}` : 'Free'}
              </Text>
            </View>
          ))}
        </View>

        {/* Feature Rows */}
        {allFeatures.map((feature, index) => (
          <View 
            key={feature} 
            style={[
              styles.featureRow,
              index % 2 === 0 && { backgroundColor: theme.colors.surface + '20' }
            ]}
          >
            <View style={styles.featureColumn}>
              <Text style={[styles.featureText, { color: theme.colors.text }]}>
                {feature}
              </Text>
            </View>
            
            {plans.map(plan => (
              <View key={plan.id} style={styles.planColumn}>
                {plan.features.includes(feature) ? (
                  <Ionicons name="checkmark-circle" size={20} color={theme.colors.success} />
                ) : (
                  <Ionicons name="close-circle" size={20} color={theme.colors.error} />
                )}
              </View>
            ))}
          </View>
        ))}
      </View>

      {/* Legend */}
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <Ionicons name="checkmark-circle" size={16} color={theme.colors.success} />
          <Text style={[styles.legendText, { color: theme.colors.textSecondary }]}>
            Included
          </Text>
        </View>
        <View style={styles.legendItem}>
          <Ionicons name="close-circle" size={16} color={theme.colors.error} />
          <Text style={[styles.legendText, { color: theme.colors.textSecondary }]}>
            Not Included
          </Text>
        </View>
      </View>
    </GlassCard>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    marginBottom: 32,
  },
  title: {
    fontSize: 20,
    fontFamily: 'Fredoka_600SemiBold',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    fontFamily: 'Fredoka_400Regular',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  table: {
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
  },
  headerRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.05)',
    paddingVertical: 16,
    paddingHorizontal: 12,
  },
  featureRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  featureColumn: {
    flex: 2,
    justifyContent: 'center',
  },
  planColumn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    fontSize: 14,
    fontFamily: 'Fredoka_600SemiBold',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  planName: {
    fontSize: 14,
    fontFamily: 'Fredoka_600SemiBold',
    marginBottom: 4,
    textAlign: 'center',
  },
  planPrice: {
    fontSize: 12,
    fontFamily: 'Fredoka_700Bold',
    textAlign: 'center',
  },
  featureText: {
    fontSize: 13,
    fontFamily: 'Fredoka_400Regular',
    lineHeight: 18,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 24,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendText: {
    fontSize: 12,
    fontFamily: 'Fredoka_400Regular',
  },
});