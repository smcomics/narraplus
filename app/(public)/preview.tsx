import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { usePublicContent } from "@/providers/PublicProvider";
import { useTheme } from "@/providers/ThemeProvider";
import { DarkTheme } from "@/theme/theme";
import { Collection, Content } from "@/types/content.type";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useMemo, useRef, useState } from "react";
import {
    ActivityIndicator,
    Animated,
    Dimensions,
    FlatList,
    Image,
    Modal,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width, height } = Dimensions.get("window");

const getContentIcon = (type?: string) => {
  switch (type?.toLowerCase()) {
    case "comic":
      return "book";
    case "animation":
      return "play-circle";
    case "web novel":
      return "document-text";
    case "podcast":
      return "headphones";
    case "documentary":
      return "videocam";
    default:
      return "book";
  }
};

const getContentColor = (type?: string) => {
  switch (type?.toLowerCase()) {
    case "comic":
      return "#FF6B6B";
    case "animation":
      return "#4ECDC4";
    case "web novel":
      return "#45B7D1";
    case "podcast":
      return "#96CEB4";
    case "documentary":
      return "#FFEAA7";
    default:
      return DarkTheme.colors.primary;
  }
};

const formatViews = (views?: number): string => {
  if (!views) return "0";
  if (views >= 1000000) return `${(views / 1000000).toFixed(1)}M`;
  if (views >= 1000) return `${(views / 1000).toFixed(1)}K`;
  return views.toString();
};

export default function PublicPreviewScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scrollY = useRef(new Animated.Value(0)).current;
  const [selectedContent, setSelectedContent] = useState<Content | null>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showContentModal, setShowContentModal] = useState(false);

  const {
    featuredContents,
    trendingContents,
    recentContents,
    previewCollections,
    loading,
  } = usePublicContent();

  const categories = useMemo(() => {
    return previewCollections.map((collection, index) => ({
      id: collection.id,
      name: collection.name,
      icon: getContentIcon(collection.mode),
      color: getContentColor(collection.mode),
    }));
  }, [previewCollections]);

  const handleContentPress = async (content: any) => {
    setSelectedContent(content);
    setShowContentModal(true);
  };

  const handleReadMorePress = () => {
    setShowContentModal(false);
    setShowLoginModal(true);
  };

  const handleLogin = async () => {
    router.push("/(auth)/login");
  };

  const handleSkipToLogin = async () => {
    router.push("/(auth)/login");
  };

  const headerOpacity = scrollY.interpolate({
    inputRange: [0, 100],
    outputRange: [0, 1],
    extrapolate: "clamp",
  });

  const headerScale = scrollY.interpolate({
    inputRange: [-100, 0, 100],
    outputRange: [1.2, 1, 0.8],
    extrapolate: "clamp",
  });

  const renderFeaturedItem = ({ item }: { item: Content }) => (
    <TouchableOpacity
      style={styles.featuredCard}
      onPress={() => handleContentPress(item)}
      activeOpacity={0.7}
    >
      <Image
        source={{
          uri: item.thumbnail || "https://via.placeholder.com/400x600",
        }}
        style={styles.featuredImage}
      />
      <View style={styles.featuredOverlay}>
        <GlassCard variant="subtle" style={styles.featuredContent}>
          <View style={styles.featuredBadge}>
            <Text style={[styles.featuredType, { color: theme.colors.text }]}>
              {item.categoryName || "Content"}
            </Text>
          </View>
          <Text style={[styles.featuredTitle, { color: theme.colors.text }]}>
            {item.title}
          </Text>
          <Text
            style={[
              styles.featuredCreator,
              { color: theme.colors.textSecondary },
            ]}
          >
            by {item.author}
          </Text>
          <View style={styles.featuredStats}>
            <View style={styles.statItem}>
              <Ionicons
                name="eye-outline"
                size={16}
                color={theme.colors.textSecondary}
              />
              <Text
                style={[styles.statText, { color: theme.colors.textSecondary }]}
              >
                {formatViews(item.totalViews)}
              </Text>
            </View>
            {item.rating ? (
              <View style={styles.statItem}>
                <Ionicons name="star" size={16} color={theme.colors.warning} />
                <Text
                  style={[
                    styles.statText,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  {item.rating.toFixed(1)}
                </Text>
              </View>
            ) : null}
          </View>
        </GlassCard>
      </View>
    </TouchableOpacity>
  );

  const renderTrendingItem = ({ item }: { item: Content }) => (
    <TouchableOpacity
      style={styles.trendingCard}
      onPress={() => handleContentPress(item)}
      activeOpacity={0.7}
    >
      <Image
        source={{
          uri: item.thumbnail || "https://via.placeholder.com/200x300",
        }}
        style={styles.trendingImage}
      />
      <GlassCard variant="subtle" style={styles.trendingContent}>
        <Text
          style={[styles.trendingTitle, { color: theme.colors.text }]}
          numberOfLines={1}
        >
          {item.title}
        </Text>
        <Text
          style={[
            styles.trendingCreator,
            { color: theme.colors.textSecondary },
          ]}
          numberOfLines={1}
        >
          {item.author || "Unknown"}
        </Text>
        <View style={styles.trendingStats}>
          <Ionicons
            name="eye-outline"
            size={12}
            color={theme.colors.textSecondary}
          />
          <Text
            style={[
              styles.trendingViews,
              { color: theme.colors.textSecondary },
            ]}
          >
            {formatViews(item.totalViews)}
          </Text>
          <View
            style={[
              styles.trendingTypeBadge,
              { backgroundColor: theme.colors.primary + "20" },
            ]}
          >
            <Text
              style={[styles.trendingType, { color: theme.colors.primary }]}
            >
              {item.categoryName || "Content"}
            </Text>
          </View>
        </View>
      </GlassCard>
    </TouchableOpacity>
  );

  const renderCollectionsItem = ({ item }: { item: Collection }) => (
    <TouchableOpacity
      style={[
        styles.categoryCard,
        { backgroundColor: theme.colors.primary + "20" },
      ]}
      onPress={() => setShowLoginModal(true)}
      activeOpacity={0.7}
    >
      <Ionicons
        name={"folder-outline"}
        size={24}
        color={theme.colors.primary}
      />
      <Text
        style={[
          styles.categoryName,
          { color: theme.colors.text, textTransform: "capitalize" },
        ]}
      >
        {item.name}
      </Text>
    </TouchableOpacity>
  );

  const renderLoadingSkeleton = () => (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={theme.colors.primary} />
      <Text style={[styles.loadingText, { color: theme.colors.textSecondary }]}>
        Loading amazing stories...
      </Text>
    </View>
  );

  if (loading.featured && loading.trending && loading.recent) {
    return (
      <View
        style={[styles.container, { backgroundColor: theme.colors.background }]}
      >
        <StatusBar
          barStyle="light-content"
          backgroundColor="transparent"
          translucent
        />
        {renderLoadingSkeleton()}
      </View>
    );
  }

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent
      />

      <Animated.View
        style={[
          styles.header,
          {
            paddingTop: insets.top,
            opacity: headerOpacity,
            backgroundColor: theme.colors.background,
            borderBottomColor: theme.colors.surface,
          },
        ]}
      >
        <View style={styles.headerContent}>
          <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
            Narraplus
          </Text>
          <TouchableOpacity
            style={[
              styles.loginButton,
              { backgroundColor: theme.colors.primary },
            ]}
            onPress={handleSkipToLogin}
          >
            <Text
              style={[styles.loginButtonText, { color: theme.colors.fillText }]}
            >
              Login
            </Text>
          </TouchableOpacity>
        </View>
      </Animated.View>

      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true },
        )}
        scrollEventThrottle={16}
        style={styles.scrollView}
        contentContainerStyle={{
          paddingTop: insets.top + 60,
          paddingBottom: insets.bottom + 20,
        }}
      >
        <Animated.View
          style={[
            styles.heroSection,
            {
              transform: [{ scale: headerScale }],
            },
          ]}
        >
          <GlassCard variant="elevated" style={styles.heroCard}>
            <Text style={[styles.heroTitle, { color: theme.colors.text }]}>
              Discover African Stories
            </Text>
            <Text
              style={[
                styles.heroSubtitle,
                { color: theme.colors.textSecondary },
              ]}
            >
              Dive into a world of authentic African comics, animations, and web
              novels
            </Text>
            <View style={styles.heroStats}>
              <View style={styles.heroStat}>
                <Text
                  style={[
                    styles.heroStatNumber,
                    { color: theme.colors.primary },
                  ]}
                >
                  1000+
                </Text>
                <Text
                  style={[
                    styles.heroStatLabel,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  Stories
                </Text>
              </View>
              <View style={styles.heroStat}>
                <Text
                  style={[
                    styles.heroStatNumber,
                    { color: theme.colors.primary },
                  ]}
                >
                  500+
                </Text>
                <Text
                  style={[
                    styles.heroStatLabel,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  Creators
                </Text>
              </View>
              <View style={styles.heroStat}>
                <Text
                  style={[
                    styles.heroStatNumber,
                    { color: theme.colors.primary },
                  ]}
                >
                  50K+
                </Text>
                <Text
                  style={[
                    styles.heroStatLabel,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  Readers
                </Text>
              </View>
            </View>
          </GlassCard>
        </Animated.View>

        {categories.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
                Explore Categories
              </Text>
            </View>
            <FlatList
              data={previewCollections}
              renderItem={renderCollectionsItem}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(_, index) => index.toString()}
              contentContainerStyle={styles.categoriesList}
            />
          </View>
        )}

        {featuredContents.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
                Featured Stories
              </Text>
              <TouchableOpacity onPress={() => setShowLoginModal(true)}>
                <Text
                  style={[styles.seeAllText, { color: theme.colors.primary }]}
                >
                  See All
                </Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={featuredContents}
              renderItem={renderFeaturedItem}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(_, index) => index.toString()}
              contentContainerStyle={styles.featuredList}
            />
          </View>
        )}

        {trendingContents.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.trendingHeader}>
                <Ionicons
                  name="trending-up"
                  size={24}
                  color={theme.colors.primary}
                />
                <Text
                  style={[styles.sectionTitle, { color: theme.colors.text }]}
                >
                  Trending Now
                </Text>
              </View>
              <TouchableOpacity onPress={() => setShowLoginModal(true)}>
                <Text
                  style={[styles.seeAllText, { color: theme.colors.primary }]}
                >
                  See All
                </Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={trendingContents}
              renderItem={renderTrendingItem}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(_, index) => index.toString()}
              contentContainerStyle={styles.trendingList}
            />
          </View>
        )}

        {recentContents.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.trendingHeader}>
                <Ionicons
                  name="time-outline"
                  size={24}
                  color={theme.colors.primary}
                />
                <Text
                  style={[styles.sectionTitle, { color: theme.colors.text }]}
                >
                  Recently Added
                </Text>
              </View>
              <TouchableOpacity onPress={() => setShowLoginModal(true)}>
                <Text
                  style={[styles.seeAllText, { color: theme.colors.primary }]}
                >
                  See All
                </Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={recentContents}
              renderItem={renderTrendingItem}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(_, index) => index.toString()}
              contentContainerStyle={styles.trendingList}
            />
          </View>
        )}

        <GlassCard variant="elevated" style={styles.ctaCard}>
          <Ionicons name="rocket" size={48} color={theme.colors.primary} />
          <Text style={[styles.ctaTitle, { color: theme.colors.text }]}>
            Ready to Start Your Journey?
          </Text>
          <Text
            style={[styles.ctaSubtitle, { color: theme.colors.textSecondary }]}
          >
            Join thousands of readers and creators today
          </Text>
          <View style={styles.ctaButtons}>
            <Button
              title="Sign Up Free"
              onPress={() => router.push("/(auth)/register")}
              variant="primary"
              size="small"
              icon="person-add"
              style={styles.ctaButton}
            />
            <Button
              title="Login"
              onPress={handleSkipToLogin}
              variant="outline"
              size="small"
              style={styles.ctaButton}
            />
          </View>
        </GlassCard>
      </Animated.ScrollView>

      <Modal
        visible={showContentModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowContentModal(false)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={styles.modalCloseArea}
            onPress={() => setShowContentModal(false)}
          />
          <View
            style={[
              styles.contentModal,
              { backgroundColor: theme.colors.surface },
            ]}
          >
            {selectedContent && (
              <>
                <View style={styles.contentModalHeader}>
                  <Image
                    source={{
                      uri:
                        selectedContent.thumbnail ||
                        "https://via.placeholder.com/400x600",
                    }}
                    style={styles.contentModalImage}
                  />
                  <TouchableOpacity
                    style={styles.closeButton}
                    onPress={() => setShowContentModal(false)}
                  >
                    <Ionicons
                      name="close"
                      size={24}
                      color={theme.colors.text}
                    />
                  </TouchableOpacity>
                </View>

                <ScrollView style={styles.contentModalBody}>
                  <View style={styles.contentModalInfo}>
                    <View style={styles.contentModalBadge}>
                      <Text
                        style={[
                          styles.contentModalType,
                          { color: theme.colors.primary },
                        ]}
                      >
                        {selectedContent.categoryName || "Content"}
                      </Text>
                    </View>

                    <Text
                      style={[
                        styles.contentModalTitle,
                        { color: theme.colors.text },
                      ]}
                    >
                      {selectedContent.title}
                    </Text>

                    <Text
                      style={[
                        styles.contentModalCreator,
                        { color: theme.colors.textSecondary },
                      ]}
                    >
                      by {selectedContent.author || "Unknown"}
                    </Text>

                    <View style={styles.contentModalStats}>
                      <View style={styles.statItem}>
                        <Ionicons
                          name="eye-outline"
                          size={16}
                          color={theme.colors.textSecondary}
                        />
                        <Text
                          style={[
                            styles.statText,
                            { color: theme.colors.textSecondary },
                          ]}
                        >
                          {formatViews(selectedContent.totalViews)} views
                        </Text>
                      </View>
                      {selectedContent.rating ? (
                        <View style={styles.statItem}>
                          <Ionicons
                            name="star"
                            size={16}
                            color={theme.colors.warning}
                          />
                          <Text
                            style={[
                              styles.statText,
                              { color: theme.colors.textSecondary },
                            ]}
                          >
                            {selectedContent.rating.toFixed(1)} rating
                          </Text>
                        </View>
                      ) : null}
                    </View>

                    <View style={styles.synopsisSection}>
                      <Text
                        style={[
                          styles.synopsisTitle,
                          { color: theme.colors.text },
                        ]}
                      >
                        Synopsis
                      </Text>
                      <Text
                        style={[
                          styles.synopsisText,
                          { color: theme.colors.textSecondary },
                        ]}
                      >
                        {selectedContent.synopsis || "No synopsis available."}
                      </Text>
                    </View>

                    <View style={styles.previewDisclaimer}>
                      <Ionicons
                        name="information-circle"
                        size={20}
                        color={theme.colors.warning}
                      />
                      <Text
                        style={[
                          styles.disclaimerText,
                          { color: theme.colors.textSecondary },
                        ]}
                      >
                        This is just a preview. Login to read the full story and
                        unlock all content.
                      </Text>
                    </View>
                  </View>
                </ScrollView>

                <View style={styles.contentModalFooter}>
                  <Button
                    title="Read More"
                    onPress={handleReadMorePress}
                    variant="primary"
                    size="medium"
                    icon="arrow-forward"
                    fullWidth
                  />
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>

      <Modal
        visible={showLoginModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowLoginModal(false)}
      >
        <View style={styles.modalOverlay}>
          <GlassCard variant="elevated" style={styles.loginModal}>
            <View style={styles.loginModalIcon}>
              <Ionicons name="log-in" size={48} color={theme.colors.primary} />
            </View>

            <Text
              style={[styles.loginModalTitle, { color: theme.colors.text }]}
            >
              Login to Continue
            </Text>

            <Text
              style={[
                styles.loginModalText,
                { color: theme.colors.textSecondary },
              ]}
            >
              You need to be logged in to read full stories, bookmark content,
              and support creators.
            </Text>

            <View style={styles.loginModalFeatures}>
              <View style={styles.featureItem}>
                <Ionicons
                  name="checkmark-circle"
                  size={20}
                  color={theme.colors.success}
                />
                <Text
                  style={[styles.featureText, { color: theme.colors.text }]}
                >
                  Access all stories
                </Text>
              </View>
              <View style={styles.featureItem}>
                <Ionicons
                  name="checkmark-circle"
                  size={20}
                  color={theme.colors.success}
                />
                <Text
                  style={[styles.featureText, { color: theme.colors.text }]}
                >
                  Bookmark your favorites
                </Text>
              </View>
              <View style={styles.featureItem}>
                <Ionicons
                  name="checkmark-circle"
                  size={20}
                  color={theme.colors.success}
                />
                <Text
                  style={[styles.featureText, { color: theme.colors.text }]}
                >
                  Support creators
                </Text>
              </View>
              <View style={styles.featureItem}>
                <Ionicons
                  name="checkmark-circle"
                  size={20}
                  color={theme.colors.success}
                />
                <Text
                  style={[styles.featureText, { color: theme.colors.text }]}
                >
                  Earn rewards
                </Text>
              </View>
            </View>

            <View style={styles.loginModalButtons}>
              <Button
                title="Login"
                onPress={handleLogin}
                variant="primary"
                size="medium"
                fullWidth
              />
              <Button
                title="Sign Up"
                onPress={() => router.push("/(auth)/register")}
                variant="outline"
                size="medium"
                fullWidth
              />
              <TouchableOpacity
                onPress={() => setShowLoginModal(false)}
                style={styles.continueBrowsing}
              >
                <Text
                  style={[
                    styles.continueBrowsingText,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  Continue Browsing
                </Text>
              </TouchableOpacity>
            </View>
          </GlassCard>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    borderBottomWidth: 1,
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: DarkTheme.padding.appPadding,
    paddingVertical: DarkTheme.spacing.sm,
  },
  headerTitle: {
    fontSize: DarkTheme.typography.sizes.h2,
    fontFamily: DarkTheme.typography.fonts.bold,
  },
  loginButton: {
    paddingHorizontal: DarkTheme.spacing.md,
    paddingVertical: DarkTheme.spacing.sm,
    borderRadius: DarkTheme.radius.button,
  },
  loginButtonText: {
    fontSize: DarkTheme.typography.sizes.small,
    fontFamily: DarkTheme.typography.fonts.medium,
  },
  heroSection: {
    paddingHorizontal: DarkTheme.padding.appPadding,
    marginBottom: DarkTheme.spacing.xl,
  },
  heroCard: {
    padding: DarkTheme.padding.glass,
  },
  heroTitle: {
    fontSize: DarkTheme.typography.sizes.h1,
    fontFamily: DarkTheme.typography.fonts.bold,
    marginBottom: DarkTheme.spacing.sm,
    textAlign: "center",
  },
  heroSubtitle: {
    fontSize: DarkTheme.typography.sizes.body,
    fontFamily: DarkTheme.typography.fonts.regular,
    textAlign: "center",
    marginBottom: DarkTheme.spacing.lg,
  },
  heroStats: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  heroStat: {
    alignItems: "center",
  },
  heroStatNumber: {
    fontSize: DarkTheme.typography.sizes.h2,
    fontFamily: DarkTheme.typography.fonts.bold,
  },
  heroStatLabel: {
    fontSize: DarkTheme.typography.sizes.small,
    fontFamily: DarkTheme.typography.fonts.regular,
  },
  section: {
    marginBottom: DarkTheme.spacing.xl,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: DarkTheme.padding.appPadding,
    marginBottom: DarkTheme.spacing.md,
  },
  sectionTitle: {
    fontSize: DarkTheme.typography.sizes.h3,
    fontFamily: DarkTheme.typography.fonts.semiBold,
  },
  seeAllText: {
    fontSize: DarkTheme.typography.sizes.small,
    fontFamily: DarkTheme.typography.fonts.medium,
  },
  trendingHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: DarkTheme.spacing.sm,
  },
  categoriesList: {
    paddingHorizontal: DarkTheme.padding.appPadding,
    gap: DarkTheme.spacing.sm,
  },
  categoryCard: {
    width: 100,
    height: 100,
    borderRadius: DarkTheme.radius.appRadius,
    justifyContent: "center",
    alignItems: "center",
    marginRight: DarkTheme.spacing.md,
  },
  categoryName: {
    marginTop: DarkTheme.spacing.xs,
    fontSize: DarkTheme.typography.sizes.caption,
    fontFamily: DarkTheme.typography.fonts.medium,
  },
  featuredList: {
    paddingHorizontal: DarkTheme.padding.appPadding,
    gap: DarkTheme.spacing.md,
  },
  featuredCard: {
    width: width * 0.8,
    height: height * 0.5,
    marginRight: DarkTheme.spacing.md,
    borderRadius: DarkTheme.radius.appRadius,
    overflow: "hidden",
  },
  featuredImage: {
    width: "100%",
    height: "100%",
    position: "absolute",
  },
  featuredOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    padding: DarkTheme.padding.glass,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
  },
  featuredContent: {
    padding: DarkTheme.padding.glass,
  },
  featuredBadge: {
    alignSelf: "flex-start",
    marginBottom: DarkTheme.spacing.xs,
  },
  featuredType: {
    fontSize: DarkTheme.typography.sizes.caption,
    fontFamily: DarkTheme.typography.fonts.medium,
  },
  featuredTitle: {
    fontSize: DarkTheme.typography.sizes.h3,
    fontFamily: DarkTheme.typography.fonts.bold,
    marginBottom: DarkTheme.spacing.xs,
  },
  featuredCreator: {
    fontSize: DarkTheme.typography.sizes.small,
    fontFamily: DarkTheme.typography.fonts.regular,
    marginBottom: DarkTheme.spacing.sm,
  },
  featuredStats: {
    flexDirection: "row",
    gap: DarkTheme.spacing.md,
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: DarkTheme.spacing.xs,
  },
  statText: {
    fontSize: DarkTheme.typography.sizes.small,
    fontFamily: DarkTheme.typography.fonts.regular,
  },
  trendingList: {
    paddingHorizontal: DarkTheme.padding.appPadding,
    gap: DarkTheme.spacing.md,
  },
  trendingCard: {
    width: 150,
    marginRight: DarkTheme.spacing.md,
  },
  trendingImage: {
    width: 150,
    height: 200,
    borderRadius: DarkTheme.radius.appRadius,
    marginBottom: DarkTheme.spacing.sm,
  },
  trendingContent: {
    padding: DarkTheme.spacing.sm,
  },
  trendingTitle: {
    fontSize: DarkTheme.typography.sizes.body,
    fontFamily: DarkTheme.typography.fonts.medium,
    marginBottom: 2,
  },
  trendingCreator: {
    fontSize: DarkTheme.typography.sizes.small,
    fontFamily: DarkTheme.typography.fonts.regular,
    marginBottom: DarkTheme.spacing.xs,
  },
  trendingStats: {
    flexDirection: "row",
    alignItems: "center",
    gap: DarkTheme.spacing.xs,
  },
  trendingViews: {
    fontSize: DarkTheme.typography.sizes.small,
    fontFamily: DarkTheme.typography.fonts.regular,
  },
  trendingTypeBadge: {
    paddingHorizontal: DarkTheme.spacing.xs,
    paddingVertical: 2,
    borderRadius: DarkTheme.radius.appRadius,
    marginLeft: "auto",
  },
  trendingType: {
    fontSize: 8,
    fontFamily: DarkTheme.typography.fonts.medium,
  },
  ctaCard: {
    marginHorizontal: DarkTheme.padding.appPadding,
    padding: DarkTheme.padding.glass,
    alignItems: "center",
  },
  ctaTitle: {
    fontSize: DarkTheme.typography.sizes.h3,
    fontFamily: DarkTheme.typography.fonts.semiBold,
    textAlign: "center",
    marginTop: DarkTheme.spacing.md,
    marginBottom: DarkTheme.spacing.sm,
  },
  ctaSubtitle: {
    fontSize: DarkTheme.typography.sizes.body,
    fontFamily: DarkTheme.typography.fonts.regular,
    textAlign: "center",
    marginBottom: DarkTheme.spacing.lg,
  },
  ctaButtons: {
    width: "100%",
    gap: DarkTheme.spacing.md,
  },
  ctaButton: {
    width: "100%",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    justifyContent: "flex-end",
  },
  modalCloseArea: {
    flex: 1,
  },
  contentModal: {
    height: height * 0.9,
    borderTopLeftRadius: DarkTheme.radius.appRadius,
    borderTopRightRadius: DarkTheme.radius.appRadius,
    overflow: "hidden",
  },
  contentModalHeader: {
    height: height * 0.3,
    position: "relative",
  },
  contentModalImage: {
    width: "100%",
    height: "100%",
  },
  closeButton: {
    position: "absolute",
    top: DarkTheme.spacing.lg,
    right: DarkTheme.spacing.lg,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  contentModalBody: {
    flex: 1,
  },
  contentModalInfo: {
    padding: DarkTheme.padding.glass,
  },
  contentModalBadge: {
    alignSelf: "flex-start",
    marginBottom: DarkTheme.spacing.sm,
  },
  contentModalType: {
    fontSize: DarkTheme.typography.sizes.caption,
    fontFamily: DarkTheme.typography.fonts.medium,
  },
  contentModalTitle: {
    fontSize: DarkTheme.typography.sizes.h2,
    fontFamily: DarkTheme.typography.fonts.bold,
    marginBottom: DarkTheme.spacing.xs,
  },
  contentModalCreator: {
    fontSize: DarkTheme.typography.sizes.body,
    fontFamily: DarkTheme.typography.fonts.regular,
    marginBottom: DarkTheme.spacing.md,
  },
  contentModalStats: {
    flexDirection: "row",
    gap: DarkTheme.spacing.lg,
    marginBottom: DarkTheme.spacing.lg,
  },
  synopsisSection: {
    marginBottom: DarkTheme.spacing.lg,
  },
  synopsisTitle: {
    fontSize: DarkTheme.typography.sizes.h3,
    fontFamily: DarkTheme.typography.fonts.semiBold,
    marginBottom: DarkTheme.spacing.sm,
  },
  synopsisText: {
    fontSize: DarkTheme.typography.sizes.body,
    fontFamily: DarkTheme.typography.fonts.regular,
    lineHeight: 22,
  },
  previewDisclaimer: {
    flexDirection: "row",
    alignItems: "center",
    gap: DarkTheme.spacing.sm,
    padding: DarkTheme.spacing.md,
    backgroundColor: "rgba(255, 193, 7, 0.1)",
    borderRadius: DarkTheme.radius.appRadius,
  },
  disclaimerText: {
    flex: 1,
    fontSize: DarkTheme.typography.sizes.small,
    fontFamily: DarkTheme.typography.fonts.regular,
  },
  contentModalFooter: {
    padding: DarkTheme.padding.glass,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.1)",
  },
  loginModal: {
    margin: DarkTheme.padding.appPadding,
    padding: DarkTheme.padding.glass,
    alignItems: "center",
  },
  loginModalIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: DarkTheme.spacing.lg,
  },
  loginModalTitle: {
    fontSize: DarkTheme.typography.sizes.h2,
    fontFamily: DarkTheme.typography.fonts.bold,
    marginBottom: DarkTheme.spacing.sm,
    textAlign: "center",
  },
  loginModalText: {
    fontSize: DarkTheme.typography.sizes.body,
    fontFamily: DarkTheme.typography.fonts.regular,
    textAlign: "center",
    marginBottom: DarkTheme.spacing.lg,
  },
  loginModalFeatures: {
    width: "100%",
    marginBottom: DarkTheme.spacing.lg,
  },
  featureItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: DarkTheme.spacing.sm,
    marginBottom: DarkTheme.spacing.sm,
  },
  featureText: {
    fontSize: DarkTheme.typography.sizes.body,
    fontFamily: DarkTheme.typography.fonts.regular,
  },
  loginModalButtons: {
    width: "100%",
    gap: DarkTheme.spacing.md,
  },
  continueBrowsing: {
    alignItems: "center",
    paddingVertical: DarkTheme.spacing.md,
  },
  continueBrowsingText: {
    fontSize: DarkTheme.typography.sizes.body,
    fontFamily: DarkTheme.typography.fonts.medium,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: DarkTheme.padding.appPadding,
  },
  loadingText: {
    marginTop: DarkTheme.spacing.md,
    fontSize: DarkTheme.typography.sizes.body,
    fontFamily: DarkTheme.typography.fonts.regular,
  },
  modalLoadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: DarkTheme.padding.glass,
  },
  modalLoadingText: {
    marginTop: DarkTheme.spacing.md,
    fontSize: DarkTheme.typography.sizes.body,
    fontFamily: DarkTheme.typography.fonts.regular,
  },
});
