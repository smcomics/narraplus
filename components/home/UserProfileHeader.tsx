// components/home/ProfileHeader.tsx
import { auth } from "@/firebase";
import { useBackgroundAudio } from "@/providers/BackgroundAudioProvider";
import { useProfile } from "@/providers/ProfileProvider";
import { useTheme } from "@/providers/ThemeProvider";
import { DarkTheme } from "@/theme/theme";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useMemo, useRef } from "react";
import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import ContentImage from "../ui/ContentImage";
import { GlassCard } from "../ui/GlassCard";

const WAVE_BARS = 5;

const ProfileHeader = () => {
  const { theme } = useTheme();
  const { profile } = useProfile();
  const { playingNow } = useBackgroundAudio();

  const slideAnim = useRef(new Animated.Value(0)).current;

  // NOTE: We animate scaleY (transform) instead of height so we can use native driver.
  const waveScales = useRef(
    Array.from({ length: WAVE_BARS }, () => new Animated.Value(0.4)),
  ).current;

  const navigateToProfile = () => {
    router.push("/(protected)/account");
  };

  // Slide + fade loop (native driver safe)
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(slideAnim, {
          toValue: 1,
          duration: 1800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 1800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );

    loop.start();
    return () => loop.stop();
  }, [slideAnim]);

  // Wave loop (native driver safe because it's transform)
  useEffect(() => {
    // Stagger each bar a bit so it looks like a moving waveform
    const bars = waveScales.map((v, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 120),
          Animated.timing(v, {
            toValue: 1,
            duration: 550,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(v, {
            toValue: 0.35,
            duration: 550,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      ),
    );

    bars.forEach((a) => a.start());
    return () => bars.forEach((a) => a.stop());
  }, [waveScales]);

  const slideX = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 18],
  });

  const fade = slideAnim.interpolate({
    inputRange: [0, 0.25, 0.75, 1],
    outputRange: [1, 0.6, 0.6, 1],
  });

  const displayName = auth.currentUser?.displayName || "Comic Reader";
  const streak = profile?.streak?.currentDay || 0;

  const cardStyle = useMemo(
    () => ({ marginHorizontal: theme.padding.appPadding }),
    [theme.padding.appPadding],
  );

  return (
    <GlassCard style={cardStyle}>
      <View>
        {/* Top row */}
        <View style={styles.content}>
          <TouchableOpacity
            style={styles.userSection}
            onPress={navigateToProfile}
            activeOpacity={0.8}
          >
            {profile?.photoURL ? (
              <ContentImage uri={profile.photoURL} width={40} height={40} />
            ) : (
              <View
                style={[
                  styles.fallbackAvatar,
                  { backgroundColor: theme.colors.primary + "20" },
                ]}
              >
                <Ionicons
                  name="person"
                  size={18}
                  color={theme.colors.primary}
                />
              </View>
            )}

            <View style={styles.userInfo}>
              <Text
                style={[styles.greeting, { color: theme.colors.textSecondary }]}
              >
                Welcome back,
              </Text>
              <Text
                style={[styles.userName, { color: theme.colors.text }]}
                numberOfLines={1}
              >
                {displayName.split(" ")[0]}
              </Text>
            </View>
          </TouchableOpacity>

          <View style={styles.streakContainer}>
            <View
              style={[
                styles.streakIcon,
                { backgroundColor: theme.colors.primary },
              ]}
            >
              <Ionicons name="flame" size={16} color={theme.colors.fillText} />
            </View>
            <View style={styles.streakInfo}>
              <Text style={[styles.streakNumber, { color: theme.colors.text }]}>
                {streak}
              </Text>
              <Text
                style={[
                  styles.streakLabel,
                  { color: theme.colors.textSecondary },
                ]}
              >
                Day Streak
              </Text>
            </View>
          </View>
        </View>

        {/* Bottom row */}
        <View
          style={[
            styles.playingNowContainer,
            {
              borderTopColor: theme.colors.surface,
              backgroundColor: playingNow
                ? theme.colors.primary + "10"
                : "transparent",
            },
          ]}
        >
          {!playingNow ? (
            <Text
              style={[
                styles.playingNowLabel,
                { color: theme.colors.textSecondary },
              ]}
            >
              No music playing
            </Text>
          ) : (
            <>
              {/* Waveform */}
              <View style={styles.waveformContainer}>
                {waveScales.map((scale, index) => (
                  <Animated.View
                    key={index}
                    style={[
                      styles.waveBar,
                      {
                        backgroundColor: theme.colors.primary,
                        opacity: fade,
                        transform: [{ scaleY: scale }],
                      },
                    ]}
                  />
                ))}
              </View>

              {/* Sliding text */}
              <View style={styles.textContainer}>
                <Ionicons
                  name="musical-notes"
                  size={16}
                  color={theme.colors.primary}
                />
                <Animated.View
                  style={{
                    transform: [{ translateX: slideX }],
                    opacity: fade,
                  }}
                >
                  <Text
                    style={[
                      styles.playingNowText,
                      { color: theme.colors.text },
                    ]}
                  >
                    {playingNow}
                  </Text>
                </Animated.View>
              </View>

              {/* LIVE badge */}
              <View style={styles.liveIndicatorContainer}>
                <View
                  style={[
                    styles.liveDot,
                    { backgroundColor: theme.colors.success },
                  ]}
                />
                <Text
                  style={[styles.liveText, { color: theme.colors.success }]}
                >
                  LIVE
                </Text>
              </View>
            </>
          )}
        </View>
      </View>
    </GlassCard>
  );
};

export default ProfileHeader;

const styles = StyleSheet.create({
  content: {
    flexDirection: "row",
    padding: DarkTheme.padding.glass,
    alignItems: "center",
  },
  userSection: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  fallbackAvatar: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  userInfo: {
    flex: 1,
  },
  greeting: {
    fontSize: 12,
    fontFamily: "Fredoka_300Light",
    marginBottom: 2,
  },
  userName: {
    fontSize: 18,
    fontFamily: "Fredoka_600SemiBold",
  },

  streakContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 14,
    backgroundColor: DarkTheme.colors.primary + "20",
  },
  streakIcon: {
    width: 25,
    height: 25,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  streakInfo: {
    alignItems: "center",
  },
  streakNumber: {
    fontSize: 18,
    fontFamily: "Fredoka_700Bold",
    lineHeight: 20,
  },
  streakLabel: {
    fontSize: 10,
    fontFamily: "Fredoka_400Regular",
  },

  playingNowContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: DarkTheme.padding.glass,
    paddingVertical: DarkTheme.spacing.sm,
    borderTopWidth: 1,
    gap: DarkTheme.spacing.sm,
    minHeight: 44,
  },

  waveformContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    height: 20,
  },
  // Fixed height; animation is scaleY
  waveBar: {
    width: 3,
    height: 18,
    borderRadius: 1.5,
  },

  textContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: DarkTheme.spacing.xs,
  },
  playingNowLabel: {
    fontSize: 12,
    fontFamily: "Fredoka_400Regular",
  },
  playingNowText: {
    fontSize: 12,
    fontFamily: "Fredoka_500Medium",
  },

  liveIndicatorContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(76, 175, 80, 0.1)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  liveText: {
    fontSize: 8,
    fontFamily: "Fredoka_600SemiBold",
    letterSpacing: 0.5,
  },
});
