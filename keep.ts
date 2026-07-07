import { Platform } from 'react-native';
import { useEffect } from 'react';
import Purchases, { LOG_LEVEL } from 'react-native-purchases';

export default function App() {
  useEffect(() => {
    Purchases.setLogLevel(LOG_LEVEL.VERBOSE);

    // Platform-specific API keys
    const iosApiKey = 'test_bOTHEuRYfXAJrUFHLbULgSQMjXy';
    const androidApiKey = 'test_bOTHEuRYfXAJrUFHLbULgSQMjXy';

    if (Platform.OS === 'ios') {
      Purchases.configure({ apiKey: iosApiKey });
    } else if (Platform.OS === 'android') {
      Purchases.configure({ apiKey: androidApiKey });
    }
  }, []);
}


// This code initializes the RevenueCat Purchases SDK in a React Native application. It sets the log level to verbose for debugging purposes and configures the SDK with platform-specific API keys for iOS and Android. The useEffect hook ensures that the configuration runs once when the component mounts.
import Purchases from 'react-native-purchases';

try {
  const customerInfo = await Purchases.getCustomerInfo();

  if (
    typeof customerInfo.entitlements.active['NarraPlus  Pro'] !== 'undefined'
  ) {
    // Grant user access to entitlement
  }
} catch (e) {
  // Error fetching customer info
}


// This code snippet demonstrates how to fetch customer information using the RevenueCat Purchases SDK in a React Native application. It checks if the user has an active entitlement for "NarraPlus Pro" and grants access accordingly. If there is an error while fetching customer information, it catches the error for handling.
import RevenueCatUI, { PAYWALL_RESULT } from 'react-native-purchases-ui';

// Make sure to configure a Paywall in the Dashboard first.
async function presentPaywall(): Promise<boolean> {
  // Present paywall for current offering:
  const paywallResult: PAYWALL_RESULT = await RevenueCatUI.presentPaywall();

  switch (paywallResult) {
    case PAYWALL_RESULT.NOT_PRESENTED:
    case PAYWALL_RESULT.ERROR:
    case PAYWALL_RESULT.CANCELLED:
      return false;
    case PAYWALL_RESULT.PURCHASED:
    case PAYWALL_RESULT.RESTORED:
      return true;
    default:
      return false;
  }
}

// This code snippet demonstrates how to present a paywall using the RevenueCat UI SDK in a React Native application. It checks the result of the paywall presentation and returns true if the user made a purchase or restored a purchase, and false for other outcomes such as cancellation or errors.
npm install --save react-native-purchases react-native-purchases-ui

// API keys for RevenueCat
test_bOTHEuRYfXAJrUFHLbULgSQMjXy