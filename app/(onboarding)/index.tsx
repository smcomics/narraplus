import { NextButton } from "@/components/onboarding/NextButton";
import { OnboardingItem } from "@/components/onboarding/OnboardingItem";
import { Pagination } from "@/components/onboarding/Pagination";
import { useTheme } from "@/providers/ThemeProvider";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import { Animated, FlatList, StatusBar, StyleSheet, View } from "react-native";

const onboardingData = [
  {
    id: "1",
    title: "Discover African Storytelling",
    description:
      "Dive into a vibrant world of African-inspired comics, web novels, and animations from creators worldwide.",
    image: require("@/assets/images/onboarding-1.png"),
  },
  {
    id: "2",
    title: "Multimedia Experience",
    description:
      "Enjoy a seamless experience with diverse content including short films, documentaries, and podcasts.",
    image: require("@/assets/images/onboarding-2.png"),
  },
  {
    id: "3",
    title: "Support Global Creators",
    description:
      "Empower storytellers to earn while showcasing their unique African-themed narratives.",
    image: require("@/assets/images/onboarding-3.png"),
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;
  const slidesRef = useRef<FlatList>(null);

  const viewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems && viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index);
    }
  }).current;

  const viewConfig = useRef({ viewAreaCoveragePercentThreshold: 50 }).current;

  const finishOnboarding = async () => {
    await AsyncStorage.setItem("hasSeenOnboarding", "true");
    router.replace("/(public)/preview");
  };

  const scrollTo = async () => {
    if (currentIndex < onboardingData.length - 1) {
      slidesRef.current?.scrollToIndex({ index: currentIndex + 1 });
    } else {
      finishOnboarding();
    }
  };

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <StatusBar
        barStyle="light-content"
        backgroundColor={theme.colors.background}
      />

      <View style={styles.background}>
        <View
          style={[
            styles.circle,
            styles.circle1,
            { backgroundColor: theme.colors.primary + "20" },
          ]}
        />
        <View
          style={[
            styles.circle,
            styles.circle2,
            { backgroundColor: theme.colors.primary + "10" },
          ]}
        />
        <View
          style={[
            styles.circle,
            styles.circle3,
            { backgroundColor: theme.colors.secondary + "15" },
          ]}
        />
      </View>

      <FlatList
        data={onboardingData}
        renderItem={({ item }) => <OnboardingItem item={item} />}
        horizontal
        showsHorizontalScrollIndicator={false}
        pagingEnabled
        bounces={false}
        keyExtractor={(item) => item.id}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: false },
        )}
        scrollEventThrottle={32}
        onViewableItemsChanged={viewableItemsChanged}
        viewabilityConfig={viewConfig}
        ref={slidesRef}
      />

      <Pagination
        data={onboardingData}
        scrollX={scrollX}
        currentIndex={currentIndex}
      />

      <NextButton
        scrollTo={scrollTo}
        currentIndex={currentIndex}
        totalSlides={onboardingData.length}
        onSkipPress={finishOnboarding}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  background: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  circle: {
    position: "absolute",
    borderRadius: 500,
  },
  circle1: {
    width: 400,
    height: 400,
    top: -150,
    right: -100,
  },
  circle2: {
    width: 300,
    height: 300,
    bottom: -100,
    left: -100,
  },
  circle3: {
    width: 200,
    height: 200,
    top: "30%",
    left: "40%",
  },
});
