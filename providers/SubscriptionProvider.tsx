import { firestore } from '@/firebase';
import { SubscriptionPlan, SubscriptionTier } from '@/types/subscription.type';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { useProfile } from './ProfileProvider';

interface SubscriptionContextType {
  currentPlan: SubscriptionPlan | null;
  isLoading: boolean;
  plans: SubscriptionPlan[];
  getPlanByTier: (tier: SubscriptionTier) => SubscriptionPlan | undefined;
  hasFeature: (feature: string) => boolean;
}

const SubscriptionContext = createContext<SubscriptionContextType>({
  currentPlan: null,
  isLoading: true,
  plans: [],
  getPlanByTier: () => undefined,
  hasFeature: () => false,
});

export const useSubscription = () => useContext(SubscriptionContext);

export const SubscriptionProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { profile } = useProfile();
  const [isLoading, setIsLoading] = useState(true);
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);

  const fetchPlans = async () => {
    try {
      const q = query(
        collection(firestore, 'subscriptionPlans'),
        orderBy('level', 'asc')
      );

      const snapshot = await getDocs(q);

      const loadedPlans: SubscriptionPlan[] = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as SubscriptionPlan[];

      setPlans(loadedPlans);
    } catch (error) {
      console.error('Error fetching plans:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  const currentPlan =
    plans.find((plan) => plan.id === profile?.subscription.planId) || null;

  const getPlanByTier = (
    tier: SubscriptionTier
  ): SubscriptionPlan | undefined => {
    return plans.find((plan) => plan.tier === tier);
  };

  const hasFeature = (feature: string): boolean => {
    return currentPlan?.features?.includes(feature) ?? false;
  };

  return (
    <SubscriptionContext.Provider
      value={{
        currentPlan,
        isLoading,
        plans,
        getPlanByTier,
        hasFeature,
      }}
    >
      {children}
    </SubscriptionContext.Provider>
  );
};
