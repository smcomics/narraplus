import { Platform } from 'react-native';

export const isIOSSubscriptionPurchaseDisabled = Platform.OS === 'ios';

export const subscriptionUnavailableMessage =
  'Subscriptions are unavailable on iOS in this version. Continue with free/ad-supported access.';

export const canUseSubscriptionPurchase = !isIOSSubscriptionPurchaseDisabled;

export const canAccessPremiumWithoutSubscription =
  isIOSSubscriptionPurchaseDisabled;

export const canAccessPremiumContent = (isPremium: boolean): boolean => {
  return isPremium || canAccessPremiumWithoutSubscription;
};
