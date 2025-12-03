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
        // Continue streak
        const currentStreak = userStreak.currentDay || 0;
        newDay = currentStreak >= 10 ? 1 : currentStreak + 1;
        eligible = true;
      } else {
        // Missed a day or first time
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
      const newCoins = (data?.coins || 0) + 5;
      const today = new Date().toISOString();

      await updateDoc(userRef, {
        coins: newCoins,
        streak: {
          currentDay: streak.currentDay || 1,
          lastClaimDate: today,
        },
        updatedAt: serverTimestamp(),
      });

      setShowStreakModal(false);
      setCanClaim(false);
      setStreak({ ...streak, lastClaimDate: today });

      showToast(
        `🔥 Day ${streak.currentDay} streak! +5 coins earned`,
        'success'
      );
    } catch (error) {
      console.error('Error claiming streak reward:', error);
      showToast('Failed to claim streak reward', 'error');
    }
  }, [user?.uid, streak, showToast]);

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
  };
}

function isSameDate(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}
