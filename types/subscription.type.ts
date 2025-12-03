export type SubscriptionTier = 'free' | 'bronze' | 'silver' | 'gold';
export type SubscriptionStatus =
  | 'active'
  | 'canceled'
  | 'expired'
  | 'past_due'
  | 'trialing';

export interface SubscriptionPlan {
  id: string;
  name: string;
  tier: SubscriptionTier;
  price: number;
  period: string;
  periodMonths?: number;
  originalPrice?: number;
  paystackPlanCode: string;
  coinCost?: number;
  currency?: string;
  interval: 'monthly' | 'biannual' | 'annual';
  intervalCount?: number;
  features: string[];
  description: string;
  mostPopular?: boolean;
  discount?: {
    percentage: number;
    label: string;
  };
}

export interface UserSubscription {
  status: 'active' | 'inactive' | 'renewing' | 'expired' | 'cancelled';
  plan: string;
  planId: string;
  period?: 'monthly' | 'biannual' | 'annual';
  customerCode?: string;
  nextPaymentDate?: string | null;
  subscriptionMethod?: 'card' | 'coin';
  startedAt?: string;
}

export type VerifyTransactionResponse = {
  success: boolean;
  subscription?: {
    status: 'active' | 'inactive' | 'renewing' | 'expired' | 'cancelled';
    plan: string;
    planId: string;
    period: string;
    customerCode: string;
    nextPaymentDate: string | null;
    startedAt: string;
  };
};
