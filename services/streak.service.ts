import { firestore } from '@/firebase';
import { doc, getDoc, increment, setDoc, updateDoc } from 'firebase/firestore';

export interface StreakData {
  lastClaimDate: string; // ISO string
  currentStreak: number;
  totalCoinsEarned: number;
  longestStreak: number;
}

export class StreakService {
  private static readonly STREAK_KEY = 'streak';

  static async getUserStreak(userId: string): Promise<StreakData | null> {
    try {
      const streakRef = doc(firestore, 'users', userId, 'streak', 'data');
      const streakDoc = await getDoc(streakRef);

      if (streakDoc.exists()) {
        return streakDoc.data() as StreakData;
      }

      // Initialize streak data if it doesn't exist
      const initialStreak: StreakData = {
        lastClaimDate: '',
        currentStreak: 0,
        totalCoinsEarned: 0,
        longestStreak: 0,
      };

      await setDoc(streakRef, initialStreak);
      return initialStreak;
    } catch (error) {
      console.error('Error getting user streak:', error);
      return null;
    }
  }

  static async claimDailyReward(userId: string): Promise<{
    success: boolean;
    coinsEarned: number;
    newStreak: number;
    isMilestone: boolean;
  }> {
    try {
      const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
      const streakRef = doc(firestore, 'users', userId, 'streak', 'data');
      const streakDoc = await getDoc(streakRef);

      let currentStreakData: StreakData;

      if (streakDoc.exists()) {
        currentStreakData = streakDoc.data() as StreakData;
      } else {
        currentStreakData = {
          lastClaimDate: '',
          currentStreak: 0,
          totalCoinsEarned: 0,
          longestStreak: 0,
        };
      }

      // Check if already claimed today
      if (currentStreakData.lastClaimDate === today) {
        return {
          success: false,
          coinsEarned: 0,
          newStreak: currentStreakData.currentStreak,
          isMilestone: false,
        };
      }

      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayString = yesterday.toISOString().split('T')[0];

      let newStreak: number;
      let coinsEarned: number;

      // Check if streak continues
      if (currentStreakData.lastClaimDate === yesterdayString) {
        // Continue streak
        newStreak = currentStreakData.currentStreak + 1;
      } else if (currentStreakData.lastClaimDate === today) {
        // Already claimed today
        return {
          success: false,
          coinsEarned: 0,
          newStreak: currentStreakData.currentStreak,
          isMilestone: false,
        };
      } else {
        // Streak broken, start over
        newStreak = 1;
      }

      // Calculate coins: 5 coins per day, 10 coins on every 10th day
      const isMilestone = newStreak % 10 === 0;
      coinsEarned = isMilestone ? 10 : 5;

      // Update streak data
      const updatedStreakData: StreakData = {
        lastClaimDate: today,
        currentStreak: newStreak,
        totalCoinsEarned: currentStreakData.totalCoinsEarned + coinsEarned,
        longestStreak: Math.max(currentStreakData.longestStreak, newStreak),
      };

      await setDoc(streakRef, updatedStreakData);

      // Update user's coin balance
      const userRef = doc(firestore, 'users', userId);
      await updateDoc(userRef, {
        coins: increment(coinsEarned),
      });

      return {
        success: true,
        coinsEarned,
        newStreak,
        isMilestone,
      };
    } catch (error) {
      console.error('Error claiming daily reward:', error);
      return {
        success: false,
        coinsEarned: 0,
        newStreak: 0,
        isMilestone: false,
      };
    }
  }

  static async canClaimToday(userId: string): Promise<boolean> {
    try {
      const streakData = await this.getUserStreak(userId);
      if (!streakData) return true;

      const today = new Date().toISOString().split('T')[0];
      return streakData.lastClaimDate !== today;
    } catch (error) {
      console.error('Error checking claim status:', error);
      return true;
    }
  }
}
