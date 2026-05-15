import { useProfile } from "@/providers/ProfileProvider";
import { useTheme } from "@/providers/ThemeProvider";
import { DarkTheme } from "@/theme/theme";
import { Content } from "@/types/content.type";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Button } from "../ui/Button";
import Rating from "../ui/Rating";
import { isIOSSubscriptionPurchaseDisabled } from "@/utils/subscriptionAccess";

const FeaturedContent = ({ content }: { content: Content }) => {
  const { theme } = useTheme();
  const { isPremium } = useProfile();

  const formatNumber = (num: number) => {
    if (num >= 1000) return `${(num / 1000).toFixed(1)}k`;
    return num.toString();
  };

  const noAccess =
    content.package === "premium" &&
    !isPremium &&
    !isIOSSubscriptionPurchaseDisabled;
  const isReadingType = content.mode === "reading";

  return (
    <View style={styles.featuredSection}>
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          Featured Content
        </Text>
        <Ionicons name="sparkles" size={20} color={theme.colors.primary} />
      </View>

      <TouchableOpacity
        style={[
          styles.featuredCard,
          { backgroundColor: theme.colors.surfaceVariant },
        ]}
        activeOpacity={0.9}
      >
        {/* Content Image */}
        <Image
          source={{ uri: content.thumbnail }}
          style={styles.featuredImage}
          resizeMode="cover"
        />

        {/* Content Overlay */}
        <View style={styles.featuredContent}>
          {/* Header with Bookmark */}
          <View style={styles.featuredHeader}>
            <View style={styles.featuredBadges}>
              {content.package === "premium" &&
                !isIOSSubscriptionPurchaseDisabled && (
                <View
                  style={[
                    styles.premiumBadge,
                    { backgroundColor: theme.colors.primary },
                  ]}
                >
                  <Ionicons name="diamond" size={12} color="#FFFFFF" />
                  <Text style={styles.premiumText}>Premium</Text>
                </View>
              )}
            </View>
          </View>

          {/* Content Info */}
          <View style={styles.featuredInfo}>
            <Text style={[styles.featuredTitle, { color: theme.colors.text }]}>
              {content.title}
            </Text>
            <Text
              style={[
                styles.featuredAuthor,
                { color: theme.colors.textSecondary },
              ]}
            >
              by {content.author}
            </Text>

            {/* Stats Row */}
            <View style={styles.featuredStats}>
              <View style={styles.statItem}>
                <Ionicons
                  name="eye"
                  size={14}
                  color={theme.colors.textSecondary}
                />
                <Text
                  style={[
                    styles.statText,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  {formatNumber(content.totalViews || 0)} views
                </Text>
              </View>

              {/* <View style={styles.statItem}>
                <Ionicons
                  name="checkmark-circle"
                  size={14}
                  color={theme.colors.textSecondary}
                />
                <Text
                  style={[
                    styles.statText,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  {formatNumber(content.totalCompletions || 0)} completed
                </Text>
              </View> */}

              <View style={styles.statItem}>
                <Ionicons
                  name="document-text"
                  size={14}
                  color={theme.colors.textSecondary}
                />
                <Text
                  style={[
                    styles.statText,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  {content.length || 0} {isReadingType ? "pages" : "minutes"}
                </Text>
              </View>
            </View>

            {/* Description */}
            <Text
              style={[
                styles.featuredPreview,
                { color: theme.colors.textSecondary },
              ]}
              numberOfLines={2}
            >
              {content.synopsis}
            </Text>

            {/* Genre Tags */}
            <View style={styles.genreContainer}>
              {content.genre?.slice(0, 3).map((genre, index) => (
                <View
                  key={index}
                  style={[
                    styles.genreBadge,
                    { backgroundColor: theme.colors.primary + "30" },
                  ]}
                >
                  <Text
                    style={[styles.genreText, { color: theme.colors.primary }]}
                  >
                    {genre}
                  </Text>
                </View>
              ))}
            </View>

            {/* Star Rating */}
            <View style={styles.ratingContainer}>
              <Rating rating={content.rating} starSize={14} />
              <Text
                style={[
                  styles.reviewsText,
                  { color: theme.colors.textSecondary },
                ]}
              >
                ({content.reviews || 0} reviews)
              </Text>
            </View>
          </View>

          {/* Read Now Button */}
          <Button
            onPress={() => router.push(`/(protected)/content/${content.id}`)}
            title={
              noAccess
                ? "Subscribe To View"
                : isReadingType
                  ? "Read Now"
                  : "Watch Now"
            }
            size="small"
            icon={
              noAccess ? "lock-closed" : isReadingType ? "book" : "play-circle"
            }
            disabled={noAccess}
          />
        </View>
      </TouchableOpacity>
    </View>
  );
};

export default FeaturedContent;

const styles = StyleSheet.create({
  featuredSection: {
    paddingHorizontal: DarkTheme.padding.appPadding,
    gap: DarkTheme.gap,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: {
    fontSize: 22,
    fontFamily: "Fredoka_700Bold",
  },
  featuredCard: {
    borderRadius: DarkTheme.radius.appRadius,
    overflow: "hidden",
    height: 400,
    position: "relative",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
  },
  featuredImage: {
    width: "100%",
    height: "100%",
    position: "absolute",
  },
  featuredContent: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    backgroundColor: "rgba(0, 0, 0, 0.85)",
    borderTopLeftRadius: DarkTheme.radius.appRadius,
    borderTopRightRadius: DarkTheme.radius.appRadius,
  },
  featuredHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  featuredBadges: {
    flexDirection: "row",
    gap: 8,
  },
  premiumBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  premiumText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontFamily: DarkTheme.typography.fonts.semiBold,
  },
  ratingBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  ratingText: {
    fontSize: 11,
    fontFamily: DarkTheme.typography.fonts.semiBold,
  },
  bookmarkButton: {
    padding: 8,
    borderRadius: 20,
  },
  featuredInfo: {
    marginBottom: 16,
  },
  featuredTitle: {
    fontSize: 24,
    fontFamily: DarkTheme.typography.fonts.bold,
    marginBottom: 4,
    lineHeight: 28,
  },
  featuredAuthor: {
    fontSize: 16,
    fontFamily: DarkTheme.typography.fonts.regular,
    marginBottom: 12,
  },
  featuredStats: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
    gap: 8,
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  statText: {
    fontSize: 12,
    fontFamily: DarkTheme.typography.fonts.regular,
  },
  featuredPreview: {
    fontSize: 14,
    fontFamily: DarkTheme.typography.fonts.light,
    lineHeight: 20,
    marginBottom: 12,
  },
  genreContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 12,
  },
  genreBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  genreText: {
    fontSize: 11,
    fontFamily: DarkTheme.typography.fonts.medium,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  reviewsText: {
    fontSize: 12,
    fontFamily: DarkTheme.typography.fonts.regular,
  },
  readButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: 16,
    gap: 8,
  },
  readButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontFamily: DarkTheme.typography.fonts.semiBold,
  },
});
