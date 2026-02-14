import { firestore } from '@/firebase';
import { useAuth } from '@/providers/AuthProvider';
import { useToast } from '@/providers/ToastProvider';
import { doc, getDoc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { useCallback, useEffect, useState } from 'react';

export function useStreakManager() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [streak, setStreak] = useState<{
    currentDay: number;
    lastClaimDate?: string;
  } | null>(null);
  const [showStreakModal, setShowStreakModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [canClaim, setCanClaim] = useState(false);

  // Calculate reward based on day number
  const calculateReward = useCallback((day: number): number => {
    // Every 10th day gives double reward (10 coins), other days give 5 coins
    return day % 10 === 0 ? 10 : 5;
  }, []);

  // Check if today is a new streak day
  const checkStreakStatus = useCallback(async () => {
    if (!user?.uid) {
      setLoading(false);
      return;
    }

    try {
      const userRef = doc(firestore, 'users', user.uid);
      const snap = await getDoc(userRef);

      if (!snap.exists()) {
        setLoading(false);
        return;
      }

      const data = snap.data();

      // Safely get streak data with defaults
      const userStreak = data?.streak || { currentDay: 0, lastClaimDate: null };
      const lastClaim = userStreak.lastClaimDate
        ? new Date(userStreak.lastClaimDate)
        : null;

      const today = new Date();
      const yesterday = new Date();
      yesterday.setDate(today.getDate() - 1);

      const isSameDay = lastClaim && isSameDate(lastClaim, today);
      const isYesterday = lastClaim && isSameDate(lastClaim, yesterday);

      let newDay = 1;
      let eligible = false;

      if (isSameDay) {
        // Already claimed today
        newDay = userStreak.currentDay || 1;
        eligible = false;
      } else if (isYesterday) {
        // Continue streak - just increment the day, never reset to 0
        newDay = (userStreak.currentDay || 0) + 1;
        eligible = true;
      } else {
        // Missed a day or first time - reset to day 1
        newDay = 1;
        eligible = true;
      }

      setStreak({
        currentDay: newDay,
        lastClaimDate: userStreak.lastClaimDate,
      });
      setCanClaim(eligible && !isSameDay);
      setShowStreakModal(eligible && !isSameDay);
    } catch (error) {
      console.error('Error checking streak status:', error);
      // Set default values on error
      setStreak({ currentDay: 1 });
      setCanClaim(true);
      setShowStreakModal(true);
    } finally {
      setLoading(false);
    }
  }, [user?.uid]);

  // Claim function (called when user taps the "Claim" button)
  const claimStreakReward = useCallback(async () => {
    if (!user?.uid || !streak) return;

    try {
      const userRef = doc(firestore, 'users', user.uid);
      const snap = await getDoc(userRef);

      if (!snap.exists()) return;

      const data = snap.data();
      const reward = calculateReward(streak.currentDay);
      const newCoins = (data?.coins || 0) + reward;
      const today = new Date().toISOString();

      await updateDoc(userRef, {
        coins: newCoins,
        streak: {
          currentDay: streak.currentDay,
          lastClaimDate: today,
        },
        updatedAt: serverTimestamp(),
      });

      setShowStreakModal(false);
      setCanClaim(false);
      setStreak({ ...streak, lastClaimDate: today });

      // Show appropriate message based on day
      if (streak.currentDay % 10 === 0) {
        showToast(
          `🔥 Day ${streak.currentDay} streak! Double reward! +10 coins earned`,
          'success'
        );
      } else {
        showToast(
          `🔥 Day ${streak.currentDay} streak! +5 coins earned`,
          'success'
        );
      }
    } catch (error) {
      console.error('Error claiming streak reward:', error);
      showToast('Failed to claim streak reward', 'error');
    }
  }, [user?.uid, streak, showToast, calculateReward]);

  // Close modal without claiming
  const closeStreakModal = useCallback(() => {
    setShowStreakModal(false);
  }, []);

  useEffect(() => {
    checkStreakStatus();
  }, [checkStreakStatus]);

  return {
    streak,
    loading,
    showStreakModal,
    canClaim,
    claimStreakReward,
    closeStreakModal,
    calculateReward,
  };
}

function isSameDate(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}
