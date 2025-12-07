import { useProfile } from '@/providers/ProfileProvider';
import { DarkTheme } from '@/theme/theme';
import * as Clipboard from 'expo-clipboard';
import React, { useState } from 'react';
import { Image, Share, StyleSheet, Text, View } from 'react-native';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

const ReferralModal = () => {
  const { profile } = useProfile();

  const [referralLink] = useState(profile?.referral_code);

  const handleCopy = async () => {
    if (!profile?.referral_code) return;
    await Clipboard.setStringAsync(profile?.referral_code);
  };

  const handleShare = async () => {
    try {
      const result = await Share.share({
        message: `🚀 Discover our app on the Play Store!\n\n📱 SMComics: https://smcomicsapp.com/app. Copy and paste my referral code when creating an account:\n🔑 ${referralLink}`,
      });
      if (result.action === Share.sharedAction) {
        if (result.activityType) {
          // Content shared successfully
          console.log('Content shared successfully');
        } else {
          // Share canceled
          console.log('Share canceled');
        }
      } else if (result.action === Share.dismissedAction) {
        // Share dismissed
        console.log('Share dismissed');
      }
    } catch (error) {
      // An error occurred while sharing
      console.log('Error sharing content:', error);
    }
  };

  return (
    <View style={{ alignItems: 'center' }}>
      <View style={styles.headerIcon}>
        <Image
          source={require('../../assets/coin.png')}
          style={styles.iconImage}
        />
      </View>

      {/* Title */}
      <Text style={styles.title}>Earn 10 Narra coins per referral</Text>

      {/* Description */}
      <Text style={styles.description}>
        Invite friends to join and earn rewards effortlessly. Get 10 Narra coins
        for each successful referral and grow your wallet with every new friend!
      </Text>
      <Text style={styles.description}>
        They can use your referral code when registering or you can share them
        the link
      </Text>

      <View style={styles.referralContainer}>
        <Input value={referralLink} editable={false} />
      </View>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
        }}
      >
        <Button
          title={'Share Link'}
          onPress={handleShare}
          size="small"
          icon="share"
          fullWidth={false}
        />
        <Button
          title={'Copy Link'}
          onPress={handleCopy}
          size="small"
          variant="secondary"
          icon="copy"
          fullWidth={false}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  headerIcon: {
    backgroundColor: '#333',
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  iconImage: {
    width: 50,
    height: 50,
    resizeMode: 'contain',
  },
  title: {
    color: '#fff',
    fontSize: 18,
    marginBottom: 10,
    textAlign: 'center',
    fontFamily: DarkTheme.typography.fonts.medium,
  },
  description: {
    color: '#aaa',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
    fontFamily: DarkTheme.typography.fonts.medium,
  },
  referralContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#333',
    borderRadius: 6,
    marginBottom: 20,
    width: '100%',
    padding: 10,
  },
  referralInput: {
    flex: 1,
    color: '#fff',
    fontSize: 14,
  },
  copyButton: {
    backgroundColor: 'transparent',
    paddingHorizontal: 10,
  },
  copyText: {
    color: '#ff007a',
    fontWeight: 'bold',
  },
  shareButton: {
    backgroundColor: DarkTheme.colors.primary,
    width: '100%',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  shareText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});

export default ReferralModal;
