import { GlassCard } from "@/components/ui/GlassCard";
import { DarkTheme } from "@/theme/theme";
import { ContentProgress } from "@/types/content.type";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

const UserInProgress = ({
  progress,
  theme,
}: {
  progress: ContentProgress;
  theme: any;
}) => {
  const formatLastRead = (timestamp: any) => {
    if (!timestamp || !progress) return "Never read";

    const date = timestamp.toDate();
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return `${Math.floor(diffDays / 30)} months ago`;
  };

  const progressPosition = progress?.position || 0;
  const progressLength = progress?.length || 0;
  const progressCompletion = progress?.completions || 0;
  const isReadingType = progress?.mode === "reading";

  return (
    <GlassCard variant="elevated" style={styles.progressCard}>
      <View style={styles.progressHeader}>
        <Ionicons name="time" size={20} color={theme.colors.primary} />
        <Text style={[styles.progressTitle, { color: theme.colors.text }]}>
          Your Reading Progress
        </Text>
      </View>

      <View style={styles.progressStats}>
        <View style={styles.progressStat}>
          <Text style={[styles.statNumber, { color: theme.colors.primary }]}>
            {progressCompletion}
          </Text>
          <Text
            style={[styles.statLabel, { color: theme.colors.textSecondary }]}
          >
            Times Completed
          </Text>
        </View>

        <View style={styles.progressStat}>
          <Text style={[styles.statNumber, { color: theme.colors.primary }]}>
            {progressPosition.toFixed(0)}
            {isReadingType ? "p" : "s"} / {progressLength.toFixed(0)}
            {isReadingType ? "p" : "s"}
          </Text>
          <Text
            style={[styles.statLabel, { color: theme.colors.textSecondary }]}
          >
            Current Page
          </Text>
        </View>

        <View style={styles.progressStat}>
          <Text style={[styles.statNumber, { color: theme.colors.primary }]}>
            {Math.round((progressPosition / progressLength) * 100)}%
          </Text>
          <Text
            style={[styles.statLabel, { color: theme.colors.textSecondary }]}
          >
            Progress
          </Text>
        </View>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressBarContainer}>
        <View
          style={[
            styles.progressBar,
            { backgroundColor: theme.colors.surfaceVariant },
          ]}
        >
          <View
            style={[
              styles.progressFill,
              {
                backgroundColor: theme.colors.primary,
                width: `${(progressPosition / progressLength) * 100}%`,
              },
            ]}
          />
        </View>
      </View>

      <View style={styles.progressFooter}>
        <Ionicons
          name={progress?.status === "completed" ? "checkmark-circle" : "book"}
          size={16}
          color={
            progress?.status === "completed"
              ? theme.colors.success
              : theme.colors.warning
          }
        />
        <Text
          style={[
            styles.progressStatus,
            {
              color:
                progress.status === "completed"
                  ? theme.colors.success
                  : theme.colors.warning,
            },
          ]}
        >
          {progress?.status === "completed" ? "Completed" : "In Progress"}
        </Text>
        <Text style={[styles.lastRead, { color: theme.colors.textTertiary }]}>
          • Last read {formatLastRead(progress?.lastRead)}
        </Text>
      </View>
    </GlassCard>
  );
};

export default UserInProgress;

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  scrollContent: {},
  content: {
    gap: DarkTheme.gap,
  },
  progressCard: {
    padding: DarkTheme.padding.glass,
    gap: DarkTheme.gap,
  },
  progressHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  progressTitle: {
    fontSize: 18,
    fontFamily: DarkTheme.typography.fonts.medium,
  },
  progressStats: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  progressStat: {
    alignItems: "center",
    gap: 4,
  },
  statNumber: {
    fontSize: 20,
    fontFamily: DarkTheme.typography.fonts.bold,
  },
  statLabel: {
    fontSize: 12,
    fontFamily: DarkTheme.typography.fonts.regular,
  },
  progressBarContainer: {},
  progressBar: {
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },
  progressFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  progressStatus: {
    fontSize: 12,
    fontFamily: DarkTheme.typography.fonts.medium,
  },
  lastRead: {
    fontSize: 12,
    fontFamily: DarkTheme.typography.fonts.regular,
  },
  infoCard: {
    padding: DarkTheme.padding.glass,
    gap: DarkTheme.gap,
  },
  title: {
    fontSize: 24,
    fontFamily: DarkTheme.typography.fonts.bold,
    marginBottom: 4,
  },
  tagline: {
    fontSize: 16,
    fontFamily: DarkTheme.typography.fonts.medium,
  },
  metaSection: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  metaText: {
    fontSize: 12,
    fontFamily: DarkTheme.typography.fonts.regular,
  },
  ratingSection: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  stars: {
    flexDirection: "row",
    gap: 2,
  },
  ratingText: {
    fontSize: 14,
    fontFamily: DarkTheme.typography.fonts.medium,
  },
  shareButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  genreSection: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  genreTag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  genreText: {
    fontSize: 12,
    fontFamily: DarkTheme.typography.fonts.medium,
    textTransform: "capitalize",
  },
  synopsisCard: {
    padding: DarkTheme.padding.glass,
    gap: DarkTheme.gap,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: DarkTheme.typography.fonts.medium,
  },
  synopsis: {
    fontSize: 14,
    fontFamily: DarkTheme.typography.fonts.regular,
    lineHeight: 20,
  },
  statsCard: {
    padding: DarkTheme.padding.glass,
    gap: DarkTheme.gap,
  },
  statsGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  statItem: {
    alignItems: "center",
    gap: 4,
  },
  statValue: {
    fontSize: 18,
    fontFamily: DarkTheme.typography.fonts.bold,
    marginTop: 4,
  },
  collectionCard: {
    padding: DarkTheme.padding.glass,
  },
  collectionText: {
    fontSize: 14,
    fontFamily: DarkTheme.typography.fonts.regular,
    marginBottom: DarkTheme.gap,
    lineHeight: 20,
  },
  collectionButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
    borderRadius: 12,
    gap: 8,
  },
  collectionButtonText: {
    fontSize: 14,
    fontFamily: DarkTheme.typography.fonts.medium,
  },
  readButtonContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    zIndex: 10,
  },
  noAccessStyle: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
});
