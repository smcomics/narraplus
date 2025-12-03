import { useTheme } from '@/providers/ThemeProvider';
import { Ionicons } from '@expo/vector-icons';
import { ScrollView, StyleSheet, View } from 'react-native';
import { BackgroundWrapper } from '../layout/BackgroundWrapper';
import { GlassCard } from '../ui/GlassCard';

const HEADER_MAX_HEIGHT = 300;

const ContentDetailSkeleton = () => {
  const { theme } = useTheme();

  return (
    <BackgroundWrapper variant="withCircles">
      {/* Skeleton Header with Image */}
      <View
        style={[
          styles.header,
          {
            height: HEADER_MAX_HEIGHT,
            backgroundColor: theme.colors.surfaceVariant,
          },
        ]}
      >
        <View
          style={[
            styles.headerImage,
            { backgroundColor: theme.colors.surface },
          ]}
        />
        <View style={styles.headerOverlay} />

        <View
          style={[styles.backButton, { backgroundColor: theme.colors.surface }]}
        >
          <Ionicons name="arrow-back" size={20} color={theme.colors.surface} />
        </View>

        {/* Skeleton Header Title */}
        <View style={styles.headerTitleContainer}>
          <View
            style={[
              styles.skeletonHeaderTitle,
              { backgroundColor: theme.colors.surface },
            ]}
          />
          <View
            style={[
              styles.skeletonHeaderSubtitle,
              { backgroundColor: theme.colors.surface },
            ]}
          />
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: HEADER_MAX_HEIGHT + 16 },
        ]}
      >
        <View style={styles.content}>
          {/* Skeleton Info Card */}
          <GlassCard variant="elevated" style={styles.infoCard}>
            <View style={styles.titleSection}>
              <View
                style={[
                  styles.skeletonTitle,
                  { backgroundColor: theme.colors.surface },
                ]}
              />
              <View
                style={[
                  styles.skeletonTagline,
                  { backgroundColor: theme.colors.surface },
                ]}
              />
            </View>

            <View style={styles.metaSection}>
              {[1, 2, 3].map((item) => (
                <View key={item} style={styles.metaItem}>
                  <View
                    style={[
                      styles.skeletonIcon,
                      { backgroundColor: theme.colors.surface },
                    ]}
                  />
                  <View
                    style={[
                      styles.skeletonText,
                      { backgroundColor: theme.colors.surface },
                    ]}
                  />
                </View>
              ))}
            </View>

            <View style={styles.ratingSection}>
              <View style={styles.ratingContainer}>
                <View
                  style={[
                    styles.skeletonStars,
                    { backgroundColor: theme.colors.surface },
                  ]}
                />
                <View
                  style={[
                    styles.skeletonRating,
                    { backgroundColor: theme.colors.surface },
                    { marginTop: 4 },
                  ]}
                />
              </View>
              <View
                style={[
                  styles.skeletonShareButton,
                  { backgroundColor: theme.colors.surface },
                ]}
              />
            </View>
          </GlassCard>

          {/* Skeleton Genre Tags */}
          <View style={styles.genreSection}>
            {[1, 2, 3].map((item) => (
              <View
                key={item}
                style={[
                  styles.skeletonGenreTag,
                  { backgroundColor: theme.colors.surface },
                ]}
              />
            ))}
          </View>

          {/* Skeleton Synopsis */}
          <GlassCard variant="subtle" style={styles.synopsisCard}>
            <View
              style={[
                styles.skeletonSectionTitle,
                { backgroundColor: theme.colors.surface },
              ]}
            />
            <View
              style={[
                styles.skeletonSynopsis,
                { backgroundColor: theme.colors.surface },
              ]}
            />
            <View
              style={[
                styles.skeletonSynopsis,
                { backgroundColor: theme.colors.surface, width: '80%' },
              ]}
            />
            <View
              style={[
                styles.skeletonSynopsis,
                { backgroundColor: theme.colors.surface, width: '60%' },
              ]}
            />
          </GlassCard>

          {/* Skeleton Stats */}
          <GlassCard variant="default" style={styles.statsCard}>
            <View style={styles.statsGrid}>
              {[1, 2, 3].map((item) => (
                <View key={item} style={styles.statItem}>
                  <View
                    style={[
                      styles.skeletonStatIcon,
                      { backgroundColor: theme.colors.surface },
                    ]}
                  />
                  <View
                    style={[
                      styles.skeletonStatValue,
                      { backgroundColor: theme.colors.surface },
                    ]}
                  />
                  <View
                    style={[
                      styles.skeletonStatLabel,
                      { backgroundColor: theme.colors.surface },
                    ]}
                  />
                </View>
              ))}
            </View>
          </GlassCard>

          {/* Skeleton Collection Info */}
          <GlassCard variant="default" style={styles.collectionCard}>
            <View
              style={[
                styles.skeletonSectionTitle,
                { backgroundColor: theme.colors.surface },
              ]}
            />
            <View
              style={[
                styles.skeletonCollectionText,
                { backgroundColor: theme.colors.surface },
              ]}
            />
            <View
              style={[
                styles.skeletonCollectionButton,
                { backgroundColor: theme.colors.surface },
              ]}
            />
          </GlassCard>
        </View>
      </ScrollView>

      {/* Skeleton Read Button */}
      <View
        style={[
          styles.readButtonContainer,
          { backgroundColor: theme.colors.surfaceVariant + 'CC' },
        ]}
      >
        <View
          style={[
            styles.skeletonReadButton,
            { backgroundColor: theme.colors.surface },
          ]}
        />
      </View>
    </BackgroundWrapper>
  );
};

export default ContentDetailSkeleton;

const styles = StyleSheet.create({
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    overflow: 'hidden',
  },
  headerImage: {
    width: '100%',
    height: '100%',
  },
  headerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitleContainer: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
    gap: 8,
  },
  skeletonHeaderTitle: {
    height: 28,
    width: '70%',
    borderRadius: 8,
    alignSelf: 'center',
  },
  skeletonHeaderSubtitle: {
    height: 18,
    width: '50%',
    borderRadius: 6,
    alignSelf: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  content: {
    padding: 16,
    gap: 16,
  },
  infoCard: {
    padding: 20,
  },
  titleSection: {
    marginBottom: 16,
    gap: 8,
  },
  skeletonTitle: {
    height: 28,
    width: '80%',
    borderRadius: 8,
  },
  skeletonTagline: {
    height: 18,
    width: '60%',
    borderRadius: 6,
  },
  metaSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  skeletonIcon: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  skeletonText: {
    height: 14,
    width: 60,
    borderRadius: 4,
  },
  ratingSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  skeletonStars: {
    height: 16,
    width: 80,
    borderRadius: 4,
  },
  skeletonRating: {
    height: 14,
    width: 100,
    borderRadius: 4,
  },
  skeletonShareButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  genreSection: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  skeletonGenreTag: {
    width: 70,
    height: 30,
    borderRadius: 16,
  },
  synopsisCard: {
    padding: 20,
    gap: 12,
  },
  skeletonSectionTitle: {
    height: 20,
    width: '40%',
    borderRadius: 6,
  },
  skeletonSynopsis: {
    height: 14,
    width: '100%',
    borderRadius: 4,
  },
  statsCard: {
    padding: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    alignItems: 'center',
    gap: 6,
  },
  skeletonStatIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  skeletonStatValue: {
    height: 18,
    width: 40,
    borderRadius: 4,
  },
  skeletonStatLabel: {
    height: 12,
    width: 60,
    borderRadius: 4,
  },
  collectionCard: {
    padding: 20,
    gap: 12,
  },
  skeletonCollectionText: {
    height: 14,
    width: '80%',
    borderRadius: 4,
  },
  skeletonCollectionButton: {
    height: 44,
    width: '100%',
    borderRadius: 12,
  },
  readButtonContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  skeletonReadButton: {
    height: 56,
    width: '100%',
    borderRadius: 16,
  },
});
