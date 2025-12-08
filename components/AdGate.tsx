// AdGate.tsx - Updated with better loading strategy
import { Button } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import { useProfile } from '@/providers/ProfileProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { DarkTheme } from '@/theme/theme';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, StyleSheet, Text, View } from 'react-native';
import {
  AdEventType,
  InterstitialAd,
  RewardedAd,
  RewardedAdEventType,
  TestIds,
} from 'react-native-google-mobile-ads';

const interstitialAdUnitId = __DEV__
  ? TestIds.INTERSTITIAL
  : 'ca-app-pub-1115499314550450/5516302167';
const rewardedAdUnitId = __DEV__
  ? TestIds.REWARDED
  : 'ca-app-pub-1115499314550450/1779369228';

interface AdGateProps {
  visible: boolean;
  onAdComplete: () => void;
  onSkipWithCoin: () => void;
  onClose?: () => void;
  preloadedAd?: InterstitialAd | null;
}

const AdGate: React.FC<AdGateProps> = ({
  visible,
  onAdComplete,
  onSkipWithCoin,
  onClose,
  preloadedAd,
}) => {
  const [adLoaded, setAdLoaded] = useState(false);
  const [showSkipOption, setShowSkipOption] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { profile, updateProfile } = useProfile();
  const { theme } = useTheme();

  const userCoins = profile?.coins || 0;
  const skipAdCost = 10;

  useEffect(() => {
    if (visible) {
      // If we have a preloaded ad, check if it's loaded
      if (preloadedAd) {
        setAdLoaded(true);
      } else {
        // Fallback: load ad when modal opens
        loadAd();
      }

      // Show skip option immediately if user has coins
      if (userCoins >= skipAdCost) {
        setShowSkipOption(true);
      }
    }
  }, [visible, preloadedAd]);

  const loadAd = () => {
    setIsLoading(true);
    const interstitial = InterstitialAd.createForAdRequest(
      interstitialAdUnitId,
      {
        requestNonPersonalizedAdsOnly: true,
      }
    );

    interstitial.addAdEventListener(AdEventType.LOADED, () => {
      setAdLoaded(true);
      setIsLoading(false);
    });

    interstitial.addAdEventListener(AdEventType.CLOSED, () => {
      onAdComplete();
      resetAdGate();
    });

    interstitial.load();
  };

  const resetAdGate = () => {
    setAdLoaded(false);
    setShowSkipOption(false);
    setIsLoading(false);
  };

  const handleWatchAd = () => {
    if (preloadedAd && adLoaded) {
      preloadedAd.show();
    } else if (adLoaded) {
      // This shouldn't happen with preloading, but as fallback
      const interstitial =
        InterstitialAd.createForAdRequest(interstitialAdUnitId);
      interstitial.addAdEventListener(AdEventType.CLOSED, () => {
        onAdComplete();
        resetAdGate();
      });
      interstitial.show();
    }
    // If ad not loaded and can't load, just proceed
    else {
      onAdComplete();
      resetAdGate();
    }
  };

  const handleSkipWithCoin = () => {
    if (userCoins >= skipAdCost) {
      updateProfile({ coins: userCoins - skipAdCost });
      onSkipWithCoin();
      resetAdGate();
    }
  };

  const handleEarnCoins = () => {
    const rewarded = RewardedAd.createForAdRequest(rewardedAdUnitId);

    rewarded.addAdEventListener(RewardedAdEventType.EARNED_REWARD, (reward) => {
      const coinsEarned = (profile?.coins || 0) + reward.amount;
      updateProfile({ coins: coinsEarned });
    });

    rewarded.show();
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View
        style={[
          styles.container,
          { backgroundColor: theme.colors.background + 'DD' },
        ]}
      >
        <GlassCard variant="elevated" style={styles.modalContent}>
          <View style={styles.header}>
            <Ionicons
              name="tv-outline"
              size={32}
              color={theme.colors.primary}
            />
            <Text style={[styles.title, { color: theme.colors.text }]}>
              Watch Ad to Continue
            </Text>
          </View>

          <Text
            style={[styles.description, { color: theme.colors.textSecondary }]}
          >
            Support us by watching a short ad to read this content for free.
          </Text>

          <View style={styles.buttonContainer}>
            {isLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
                <Text
                  style={[
                    styles.loadingText,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  Loading ad...
                </Text>
              </View>
            ) : (
              <>
                <Button
                  title={adLoaded ? 'Watch Ad & Continue' : 'Continue Anyway'}
                  onPress={handleWatchAd}
                  variant="primary"
                  size="small"
                  icon="play"
                />

                {showSkipOption && (
                  <Button
                    title={`Skip Ad (${skipAdCost} Narra Coins)`}
                    onPress={handleSkipWithCoin}
                    variant="secondary"
                    size="small"
                    icon="flash"
                    style={{
                      marginTop: 26,
                      marginBottom: 10,
                    }}
                  />
                )}
              </>
            )}

            {userCoins < skipAdCost && (
              <View style={styles.coinSection}>
                <Text
                  style={[
                    styles.coinText,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  Not enough coins? Earn some now!
                </Text>
                <Button
                  title="Earn Narra Coins"
                  onPress={handleEarnCoins}
                  variant="outline"
                  size="small"
                  icon="add-circle-outline"
                />
              </View>
            )}
          </View>

          <View style={styles.footer}>
            <Ionicons
              name="logo-ionic"
              size={16}
              color={theme.colors.textTertiary}
            />
            <Text style={[styles.note, { color: theme.colors.textTertiary }]}>
              Your current balance: {userCoins} Narra Coins
            </Text>
          </View>
        </GlassCard>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: DarkTheme.padding.appPadding,
  },
  modalContent: {
    borderRadius: DarkTheme.borderRadius.xl,
    padding: DarkTheme.padding.glass,
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
    gap: DarkTheme.gap,
  },
  header: {
    alignItems: 'center',
    gap: 12,
  },
  title: {
    fontSize: DarkTheme.typography.sizes.h2,
    fontFamily: DarkTheme.typography.fonts.bold,
    textAlign: 'center',
  },
  description: {
    fontSize: DarkTheme.typography.sizes.body,
    fontFamily: DarkTheme.typography.fonts.regular,
    textAlign: 'center',
    lineHeight: 22,
  },
  buttonContainer: {
    width: '100%',
    gap: DarkTheme.spacing.sm,
  },
  loadingContainer: {
    alignItems: 'center',
    gap: 12,
    padding: 20,
  },
  loadingText: {
    fontSize: DarkTheme.typography.sizes.caption,
    fontFamily: DarkTheme.typography.fonts.regular,
  },
  coinSection: {
    alignItems: 'center',
    gap: DarkTheme.spacing.sm,
    marginTop: DarkTheme.spacing.sm,
  },
  coinText: {
    fontSize: DarkTheme.typography.sizes.caption,
    fontFamily: DarkTheme.typography.fonts.regular,
    textAlign: 'center',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: DarkTheme.spacing.sm,
  },
  note: {
    fontSize: DarkTheme.typography.sizes.small,
    fontFamily: DarkTheme.typography.fonts.regular,
    textAlign: 'center',
  },
});

export default AdGate;
