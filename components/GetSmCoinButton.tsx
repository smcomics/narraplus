// GetSmCoinButton.tsx

import { useProfile } from '@/providers/ProfileProvider';
import React, { JSX, useEffect, useState } from 'react';
import {
  RewardedAd,
  RewardedAdEventType,
  TestIds,
} from 'react-native-google-mobile-ads';
import { Button } from './ui/Button';

// Ad Unit IDs remain outside as they are constants
const productionAdUnitId = 'ca-app-pub-1115499314550450/1779369228';
const adUnitId = __DEV__ ? TestIds.REWARDED : productionAdUnitId;

const GetSmCoinButton = (): JSX.Element => {
  const [rewardedAd, setRewardedAd] = useState<RewardedAd | null>(null);
  const [loaded, setLoaded] = useState<boolean>(false);
  const { updateProfile, profile } = useProfile();
  const [reloadCounter, setReloadCounter] = useState<number>(0);

  useEffect(() => {
    const newAd = RewardedAd.createForAdRequest(adUnitId, {
      requestNonPersonalizedAdsOnly: true,
    });

    const unsubscribeLoaded = newAd.addAdEventListener(
      RewardedAdEventType.LOADED,
      () => {
        console.log('Ad loaded for this instance.');
        setRewardedAd(newAd);
        setLoaded(true);
      }
    );

    const handleAdClosedOrEarned = (reward?: {
      amount: number;
      type: string;
    }) => {
      if (reward) {
        console.log('User earned reward of ', reward);
        const coinEarned = (profile?.coins || 0) + reward.amount;
        updateProfile({ coins: coinEarned });
      }
      console.log(
        'Ad closed or reward earned. Resetting state to load a new one.'
      );
      setLoaded(false);
      setRewardedAd(null);
      setReloadCounter((c) => c + 1);
    };

    const unsubscribeEarned = newAd.addAdEventListener(
      RewardedAdEventType.EARNED_REWARD,
      handleAdClosedOrEarned
    );

    newAd.load();

    return () => {
      unsubscribeLoaded();
      unsubscribeEarned();
    };
  }, [reloadCounter]);

  if (!loaded) {
    return (
      <Button
        title="Get free Narra Coins"
        variant="secondary"
        size="small"
        disabled={true}
        onPress={() => {}}
      />
    );
  }

  return (
    <Button
      title="Get free Narra Coins"
      variant="secondary"
      onPress={() => {
        rewardedAd?.show();
      }}
      size="small"
    />
  );
};

export default GetSmCoinButton;
