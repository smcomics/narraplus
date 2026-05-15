import { Timestamp } from 'firebase/firestore';
import { UserSubscription } from './subscription.type';

export interface UserProfile {
  coins: number;
  country: string;
  createdAt: Timestamp;
  communityTermsAcceptedAt?: Timestamp;
  displayName: string;
  email: string;
  gender: string;
  id: string;
  lastLogin: Timestamp;
  lastRewardedDate: Timestamp;
  name: string;
  phone: string;
  photoURL: string;
  push_token: string;
  referral_code: string;
  referrals: string[];
  role: string;
  streak: UserStreak;
  streaks: number;
  subscription: UserSubscription;
  updatedAt: Timestamp;
}

export interface UserStreak {
  currentDay: number;
  lastClaimDate?: string;
}
