import { GlassCard } from '@/components/ui/GlassCard';
import { useAlert } from '@/hooks/useAlert';
import { useProfile } from '@/providers/ProfileProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { useToast } from '@/providers/ToastProvider';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AlertModal } from '../ui/AlertModal';
import { isIOSSubscriptionPurchaseDisabled } from '@/utils/subscriptionAccess';

export const CurrentSubscription: React.FC = () => {
  const { theme } = useTheme();
  const { profile, updateProfile } = useProfile();
  const { showAlert, alertState } = useAlert();
  const currentPlan = profile?.subscription;
  const { showToast } = useToast();

  if (isIOSSubscriptionPurchaseDisabled) return null;

  const handleCancelPlan = async () => {
    if (!currentPlan || currentPlan.subscriptionMethod !== 'coin') return;

    const confirmed = await showAlert({
      title: 'Cancel Subscription?',
      message:
        'Are you sure you want to cancel your subscription? You will retain access until your next billing date.',
      type: 'confirm',
      confirmText: 'Yes, Cancel',
      cancelText: 'No',
    });

    if (confirmed) {
      if (currentPlan?.subscriptionMethod === 'coin') {
        try {
          await updateProfile({
            subscription: {
              ...currentPlan,
              status: 'canceled',
              nextPaymentDate: null,
              plan: 'Free',
            },
          });
          showToast('Subscription canceled successfully', 'success');
        } catch (error) {
          console.error(error);
          showToast('Failed to cancel subscription', 'error');
        }
      }
    }
  };

  const formatDate = (dateString: string | null | undefined): string => {
    if (!dateString) return 'Not available';

    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'Invalid date';
    }
  };

  const isActivePlan = currentPlan?.status === 'active';
  const isFreeTier = currentPlan?.plan === 'Free Tier';

  return (
    <GlassCard variant="subtle" style={styles.card}>
      <View style={styles.details}>
        <View style={styles.detailItem}>
          <Text style={[styles.planName, { color: theme.colors.text }]}>
            {currentPlan?.plan || 'Free Tier'}
          </Text>
          <Text
            style={[
              styles.status,
              {
                color: isActivePlan
                  ? theme.colors.success
                  : theme.colors.textSecondary,
              },
            ]}
          >
            {currentPlan?.status || 'Active'}
          </Text>
        </View>
      </View>

      {!isFreeTier && (
        <View style={styles.details}>
          <View style={styles.detailItem}>
            <Text
              style={[
                styles.detailLabel,
                { color: theme.colors.textSecondary },
              ]}
            >
              Next Billing Date
            </Text>
            <Text style={[styles.detailValue, { color: theme.colors.text }]}>
              {formatDate(currentPlan?.nextPaymentDate)}
            </Text>
          </View>

          <View style={styles.detailItem}>
            <Text
              style={[
                styles.detailLabel,
                { color: theme.colors.textSecondary },
              ]}
            >
              Billing Cycle
            </Text>
            <Text style={[styles.detailValue, { color: theme.colors.text }]}>
              {currentPlan?.period
                ? currentPlan.period.charAt(0).toUpperCase() +
                  currentPlan.period.slice(1)
                : 'Monthly'}
            </Text>
          </View>
          <View style={styles.detailItem}>
            <Text
              style={[
                styles.detailLabel,
                { color: theme.colors.textSecondary },
              ]}
            >
              Subscription Method
            </Text>
            <Text style={[styles.detailValue, { color: theme.colors.text }]}>
              {currentPlan?.subscriptionMethod}
            </Text>
          </View>

          {isActivePlan && (
            <TouchableOpacity
              style={[
                styles.cancelButton,
                {
                  backgroundColor: theme.colors.error + '20',
                  borderColor: theme.colors.error + '40',
                },
              ]}
              onPress={handleCancelPlan}
            >
              <Ionicons name="warning" size={16} color={theme.colors.error} />
              <Text style={[styles.cancelText, { color: theme.colors.error }]}>
                Cancel Subscription
              </Text>
            </TouchableOpacity>
          )}

          {currentPlan?.status === 'canceled' && (
            <View
              style={[
                styles.cancelledNotice,
                { backgroundColor: theme.colors.textSecondary + '20' },
              ]}
            >
              <Ionicons
                name="information-circle"
                size={16}
                color={theme.colors.textSecondary}
              />
              <Text
                style={[
                  styles.cancelledText,
                  { color: theme.colors.textSecondary },
                ]}
              >
                Subscription cancelled - Active until{' '}
                {formatDate(currentPlan?.nextPaymentDate)}
              </Text>
            </View>
          )}
        </View>
      )}

      {isFreeTier && (
        <View style={styles.freeTierMessage}>
          <Ionicons name="star" size={16} color={theme.colors.primary} />
          <Text
            style={[styles.freeTierText, { color: theme.colors.textSecondary }]}
          >
            Upgrade to unlock premium features
          </Text>
        </View>
      )}

      <AlertModal {...alertState} />
    </GlassCard>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: 20,
    marginBottom: 24,
    marginTop: 14,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  planName: {
    fontSize: 18,
    fontFamily: 'Fredoka_600SemiBold',
    marginBottom: 4,
  },
  status: {
    fontSize: 14,
    fontFamily: 'Fredoka_500Medium',
    textTransform: 'capitalize',
  },
  details: {
    gap: 12,
  },
  detailItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  detailLabel: {
    fontSize: 14,
    fontFamily: 'Fredoka_400Regular',
  },
  detailValue: {
    fontSize: 14,
    fontFamily: 'Fredoka_600SemiBold',
    textAlign: 'right',
  },
  cancelButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 8,
  },
  cancelText: {
    fontSize: 14,
    fontFamily: 'Fredoka_600SemiBold',
  },
  cancelledNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
  },
  cancelledText: {
    fontSize: 14,
    fontFamily: 'Fredoka_400Regular',
    flex: 1,
    textAlign: 'center',
  },
  freeTierMessage: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  freeTierText: {
    fontSize: 14,
    fontFamily: 'Fredoka_400Regular',
  },
});
