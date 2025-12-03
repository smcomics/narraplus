import * as Device from 'expo-device';
import { useState } from 'react';
import { View } from 'react-native';
import {
  BannerAd,
  BannerAdSize,
  TestIds,
} from 'react-native-google-mobile-ads';

const iosAdmobBanner = '';
const androidAdmobBanner = 'ca-app-pub-1115499314550450/3069126518';
const productionID =
  Device.osName === 'Android' ? androidAdmobBanner : iosAdmobBanner;

const Ads = () => {
  const [isAdLoaded, setIsAdLoaded] = useState(false);
  return (
    <View
      style={{
        height: isAdLoaded ? 'auto' : 0,
      }}
    >
      <BannerAd
        // It is extremely important to use test IDs as you can be banned/restricted by Google AdMob for inappropriately using real ad banners during testing
        unitId={__DEV__ ? TestIds.BANNER : productionID}
        size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
        requestOptions={{
          requestNonPersonalizedAdsOnly: true,
          // You can change this setting depending on whether you want to use the permissions tracking we set up in the initializing
        }}
        onAdLoaded={(loaded) => {
          console.log('first', loaded);
          setIsAdLoaded(true);
        }}
      />
    </View>
  );
};

export default Ads;
