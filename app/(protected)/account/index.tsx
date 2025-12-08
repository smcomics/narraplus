// app/(tabs)/account.tsx
import ReferralModal from '@/components/account/ReferModal';
import { BackgroundWrapper } from '@/components/layout/BackgroundWrapper';
import { GlassCard } from '@/components/ui/GlassCard';
import { auth } from '@/firebase';
import { useAuth } from '@/providers/AuthProvider';
import { useProfile } from '@/providers/ProfileProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { DarkTheme } from '@/theme/theme';
import {
  AntDesign,
  Entypo,
  FontAwesome,
  FontAwesome5,
  Ionicons,
  MaterialCommunityIcons,
} from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { signOut } from 'firebase/auth';
import React, { useState } from 'react';
import {
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const menuItems = [
  {
    key: 'coins',
    title: 'Narra Coins',
    subtext: 'Earn coins as you read and watch animations',
    icon: (
      <FontAwesome5 name="coins" size={20} color={DarkTheme.colors.primary} />
    ),
    navigation: 'sm',
  },
  {
    key: 'bookmarks',
    title: 'My Bookmarks',
    subtext: 'View all your bookmarks',
    icon: (
      <MaterialCommunityIcons
        name="bookmark-multiple-outline"
        size={20}
        color={'#4CAF50'}
      />
    ),
    navigation: 'bookmark',
  },
  {
    key: 'support',
    title: 'Help & Support',
    subtext: 'Get support whenever you need it',
    icon: <AntDesign name="questioncircleo" size={20} color={'#7E8EE9'} />,
    navigation: 'support',
  },
  {
    key: 'notification',
    title: 'Notifications',
    subtext: 'View all your notifications',
    icon: (
      <MaterialCommunityIcons
        name="bell-outline"
        size={20}
        color={'#600505ff'}
      />
    ),
    navigation: 'notifications',
  },
  {
    key: 'refer',
    title: 'Refer a Friend',
    subtext: 'Get your friend to join the tribers community',
    icon: <FontAwesome5 name="handshake" size={20} color={'#FFA726'} />,
    navigation: '',
  },
  {
    key: 'about',
    title: 'About Narraplus',
    subtext: 'Get to know about us and what we stand for',
    icon: <AntDesign name="infocirlceo" size={20} color={'#6E3BD9'} />,
    navigation: '',
  },
];

const accountItems = [
  {
    key: 'sub',
    title: 'Subscription',
    subtext: 'Manage your subscription',
    icon: (
      <MaterialCommunityIcons
        name="rotate-3d-variant"
        size={20}
        color={'#A759A2'}
      />
    ),
    navigation: 'subscription',
  },
  // {
  //   key: 'settings',
  //   title: 'Settings',
  //   subtext: 'Control other aspects of your app experience',
  //   icon: <FontAwesome name="cog" size={20} color={'#17C7D2'} />,
  //   navigation: 'settings',
  // },
  {
    key: 'logOut',
    title: 'Log Out',
    subtext: 'Log out of your account',
    icon: <FontAwesome name="sign-out" size={20} color={'#D00202'} />,
    navigation: '',
  },
];

export default function AccountScreen() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const { profile } = useProfile();
  const router = useRouter();
  const [modalVisible, setModalVisible] = useState<{
    visible: boolean;
    type: string;
  }>({ visible: false, type: '' });

  const handleItemPress = (item: any) => {
    if (item.key === 'logOut') {
      signOut(auth);
      router.replace('/login');
    } else if (item.navigation) {
      if (item.key === 'notification') {
        router.push(`/(protected)/${item.navigation}` as any);
        return;
      }
      router.push(`/account/${item.navigation}` as any);
    } else {
      setModalVisible({ visible: true, type: item.key });
    }
  };

  const renderMenuItem = (
    item: any,
    index: number,
    isAccountSection = false
  ) => (
    <TouchableOpacity
      key={item.key}
      onPress={() => handleItemPress(item)}
      style={styles.menuItem}
    >
      <GlassCard variant="subtle" style={styles.menuCard}>
        <View style={styles.menuItemContent}>
          <View
            style={[
              styles.iconContainer,
              { backgroundColor: `${item.icon.props.color}20` },
            ]}
          >
            {item.icon}
          </View>

          <View style={styles.menuTextContainer}>
            <Text style={[styles.menuTitle, { color: theme.colors.text }]}>
              {item.title}
            </Text>
            <Text
              style={[
                styles.menuSubtext,
                { color: theme.colors.textSecondary },
              ]}
            >
              {item.subtext}
            </Text>
          </View>

          <View style={styles.arrowContainer}>
            <AntDesign
              name="right"
              size={16}
              color={theme.colors.textSecondary}
            />
          </View>
        </View>
      </GlassCard>
    </TouchableOpacity>
  );

  return (
    <BackgroundWrapper variant="withCircles">
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ gap: theme.gap }}
        showsVerticalScrollIndicator={false}
      >
        <GlassCard variant="elevated" style={styles.profileCard}>
          <View style={styles.profileContent}>
            <View
              style={[
                styles.avatarContainer,
                { backgroundColor: theme.colors.primary + '40' },
              ]}
            >
              <Image
                source={{
                  uri: profile?.photoURL || 'https://via.placeholder.com/80',
                }}
                style={styles.avatar}
              />
              <View
                style={[
                  styles.statusIndicator,
                  { backgroundColor: theme.colors.success },
                ]}
              />
            </View>

            <View style={styles.userInfo}>
              <Text style={[styles.userName, { color: theme.colors.text }]}>
                {user?.displayName || 'Anonymous User'}
              </Text>
              <Text
                style={[
                  styles.userEmail,
                  { color: theme.colors.textSecondary },
                ]}
                numberOfLines={1}
              >
                {user?.email || 'No email provided'}
              </Text>
            </View>

            <TouchableOpacity
              style={[
                styles.editButton,
                { backgroundColor: theme.colors.primary + '20' },
              ]}
              onPress={() => router.push('/account/edit-profile')}
            >
              <AntDesign name="edit" size={16} color={theme.colors.primary} />
            </TouchableOpacity>
          </View>
        </GlassCard>

        {/* Narra Coin Section */}
        {/* <GlassCard variant="elevated" style={styles.coinsCard}>
          <View style={styles.coinsContent}>
            <View style={styles.coinsInfo}>
              <View
                style={[
                  styles.coinsIcon,
                  { backgroundColor: '#A759A2' + '40' },
                ]}
              >
                <FontAwesome5
                  name="coins"
                  size={24}
                  color={theme.colors.primary}
                />
              </View>
              <View>
                <Text
                  style={[
                    styles.coinsLabel,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  Narra Coins Balance
                </Text>
                <Text
                  style={[styles.coinsAmount, { color: theme.colors.text }]}
                >
                  {profile?.coins || 0} Coins
                </Text>
              </View>
            </View>
            <TouchableOpacity
              style={[
                styles.earnButton,
                { backgroundColor: theme.colors.primary },
              ]}
              onPress={() => router.push('/(protected)/library')}
            >
              <Text style={styles.earnButtonText}>Earn More</Text>
            </TouchableOpacity>
          </View>
        </GlassCard> */}

        {/* Menu Items */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Features
          </Text>
          {menuItems.map((item, index) => renderMenuItem(item, index))}
        </View>

        {/* Account Settings */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Account
          </Text>
          {accountItems.map((item, index) => renderMenuItem(item, index, true))}
        </View>

        {/* App Version */}
        <View style={styles.footer}></View>
      </ScrollView>
      <Modal
        visible={modalVisible.visible}
        animationType="slide"
        transparent={true}
      >
        <View
          style={{
            flex: 1,
            justifyContent: 'flex-end',
            backgroundColor: '#00000091',
          }}
        >
          <View
            style={{
              height: '80%',
              backgroundColor: theme.colors.surfaceVariant,
              borderTopRightRadius: 10,
              borderTopLeftRadius: 10,
              padding: theme.padding.appPadding,
            }}
          >
            <TouchableOpacity
              style={{ alignItems: 'center', marginBottom: 10 }}
              onPress={() => setModalVisible({ visible: false, type: '' })}
            >
              {/* <View
                style={{
                  width: 100,
                  height: 8,
                  backgroundColor: theme.colors.disabled,
                  borderRadius: 5,
                }}
              ></View> */}
              <Ionicons
                name="arrow-back"
                size={28}
                style={{ alignSelf: 'flex-start' }}
                color={'white'}
              />
            </TouchableOpacity>
            {modalVisible.type === 'about' && <About />}
            {modalVisible.type === 'refer' && <ReferralModal />}
          </View>
        </View>
      </Modal>
    </BackgroundWrapper>
  );
}

const About = () => {
  return (
    <View style={{ alignItems: 'center' }}>
      <Image
        source={require('@/assets/icon.png')}
        style={{ width: 100, height: 100, marginBottom: 30 }}
      />
      <Text
        style={[
          {
            marginBottom: 14,
            color: 'white',
            lineHeight: 20,
            textAlign: 'justify',
            fontFamily: DarkTheme.typography.fonts.medium,
          },
        ]}
      >
        Narraplus Nigeria
      </Text>
      <Text
        style={{
          color: 'white',
          lineHeight: 20,
          textAlign: 'justify',
          fontFamily: DarkTheme.typography.fonts.medium,
        }}
      >{`Narraplus is the first brand of Narra . A comic brand from Africa that tells African inspired stories, preserve and give them value through comics and animation. Established in 2020. We focus on telling our own stories inspired by the futuristic aspirations of an African child, the realities of our present age and historical tales of Africa. We believe the African stories are significant and we tell them in the most authentic ways using comics and animation. #staytunedtoSM It is an objective of the company to inspire young creatives and motivate adults to take their arts to the next level. And for this, Sign Musea created a comic conference/concert with the goal of bringing the Afro Geeks and pop culture to as many communities as possible. This conference is tagged “THE GEEK INVASION” The first Geek Invasion was carried out in Magboro town of Lagos state. Its purpose to sensitize, empower African Crafts was achieved with over a hundred creatives in attendance.`}</Text>
      <View style={{ alignItems: 'center', paddingBottom: 50 }}>
        <Text style={{ color: 'red', marginTop: 40 }}>Narraplus Nigeria</Text>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'center',
            alignItems: 'center',
            columnGap: 14,
            marginTop: 20,
          }}
        >
          <TouchableOpacity>
            <Entypo name="instagram-with-circle" size={24} color="#C13584" />
          </TouchableOpacity>
          <TouchableOpacity>
            <Entypo name="twitter" size={24} color="#00AAEC" />
          </TouchableOpacity>
          <TouchableOpacity>
            <Entypo name="linkedin-with-circle" size={24} color="#0077B5" />
          </TouchableOpacity>
          <TouchableOpacity>
            <Entypo name="facebook-with-circle" size={24} color="#3B5998" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  profileCard: {
    padding: DarkTheme.padding.glass,
  },
  profileContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    position: 'relative',
    width: 80,
    height: 80,
    borderRadius: 40,
    marginRight: 16,
  },
  avatar: {
    width: '100%',
    height: '100%',
    borderRadius: 40,
  },
  statusIndicator: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: DarkTheme.colors.background,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: DarkTheme.typography.sizes.h3,
    fontFamily: DarkTheme.typography.fonts.semiBold,
    marginBottom: 4,
  },
  userEmail: {
    fontSize: DarkTheme.typography.sizes.caption,
    fontFamily: DarkTheme.typography.fonts.regular,
  },
  editButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  coinsCard: {
    borderRadius: DarkTheme.radius.appRadius,
    padding: 20,
  },
  coinsContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  coinsInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  coinsIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  coinsLabel: {
    fontSize: DarkTheme.typography.sizes.small,
    fontFamily: DarkTheme.typography.fonts.regular,
    marginBottom: 2,
  },
  coinsAmount: {
    fontSize: DarkTheme.typography.sizes.h3,
    fontFamily: DarkTheme.typography.fonts.semiBold,
  },
  earnButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: DarkTheme.radius.button,
  },
  earnButtonText: {
    color: DarkTheme.colors.fillText,
    fontFamily: DarkTheme.typography.fonts.medium,
    fontSize: DarkTheme.typography.sizes.small,
  },
  section: {
    gap: DarkTheme.gap,
  },
  sectionTitle: {
    fontSize: DarkTheme.typography.sizes.h3,
    fontFamily: DarkTheme.typography.fonts.semiBold,
    paddingHorizontal: 4,
  },
  menuItem: {
    // marginBottom: 12,
  },
  menuCard: {
    borderRadius: DarkTheme.radius.appRadius,
    padding: 16,
  },
  menuItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  menuTextContainer: {
    flex: 1,
  },
  menuTitle: {
    fontSize: DarkTheme.typography.sizes.body,
    fontFamily: DarkTheme.typography.fonts.medium,
    marginBottom: 2,
  },
  menuSubtext: {
    fontSize: DarkTheme.typography.sizes.small,
    fontFamily: DarkTheme.typography.fonts.regular,
  },
  arrowContainer: {
    marginLeft: 8,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  versionText: {
    fontSize: DarkTheme.typography.sizes.small,
    fontFamily: DarkTheme.typography.fonts.regular,
  },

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
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  description: {
    color: '#aaa',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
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
