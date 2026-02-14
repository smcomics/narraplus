import { useTheme } from '@/providers/ThemeProvider';
import { ContentProgress } from '@/types/content.type';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { GlassCard } from '../ui/GlassCard';

const ProgressContentCard = ({
  contentsInProgress,
}: {
  contentsInProgress: ContentProgress;
}) => {
  const { theme } = useTheme();

  const percentage = Math.round(
    (contentsInProgress.position / contentsInProgress.length) * 100,
  );

  const isReadingType = contentsInProgress.mode === 'reading';

  return (
    <View style={styles.progressCard}>
      <TouchableOpacity>
        <GlassCard variant="elevated" style={styles.progressCardInner}>
          <Image
            source={{
              uri:
                contentsInProgress?.thumbnail ||
                'https://via.placeholder.com/300x450?text=No+Image',
            }}
            style={styles.progressContentImage}
            resizeMode="cover"
          />

          <View style={styles.progressBarContainer}>
            <View
              style={[
                styles.progressBar,
                {
                  backgroundColor: theme.colors.primary + '40',
                  width: '100%',
                },
              ]}
            >
              <View
                style={[
                  styles.progressFill,
                  {
                    backgroundColor: theme.colors.primary,
                    width: `${percentage || 0}%`,
                  },
                ]}
              />
            </View>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <Text
                style={[
                  styles.progressText,
                  { color: theme.colors.textSecondary },
                ]}
              >
                {contentsInProgress?.position.toFixed(0) || 0}
                {isReadingType ? 'p' : 's'} /{' '}
                {contentsInProgress.length.toFixed(0)}
                {isReadingType ? 'p' : 's'}
              </Text>
              <Text
                style={[
                  styles.progressText,
                  { color: theme.colors.textSecondary },
                ]}
              >
                {percentage || 0}% {isReadingType ? 'read' : 'watched'}
              </Text>
            </View>
          </View>

          <View style={styles.progressCardContent}>
            <Text
              style={[
                styles.progressContentTitle,
                { color: theme.colors.text },
              ]}
              numberOfLines={1}
            >
              {contentsInProgress?.title}
            </Text>

            <TouchableOpacity
              style={[
                styles.continueButton,
                {
                  backgroundColor: theme.colors.primary,
                },
              ]}
              onPress={() =>
                router.push(`/(protected)/content/${contentsInProgress?.id}`)
              }
            >
              <Text
                style={[styles.continueText, { color: theme.colors.fillText }]}
              >
                {'Continue'}
              </Text>
              <Ionicons
                name={isReadingType ? 'book' : 'play'}
                size={16}
                color={theme.colors.fillText}
              />
            </TouchableOpacity>
          </View>
        </GlassCard>
      </TouchableOpacity>
    </View>
  );
};

export default ProgressContentCard;

const styles = StyleSheet.create({
  progressCard: {
    width: 200,
  },
  progressCardInner: {
    overflow: 'hidden',
    padding: 0,
  },
  progressContentImage: {
    width: '100%',
    height: 120,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  progressBarContainer: {
    padding: 12,
    paddingBottom: 8,
  },
  progressBar: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 4,
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  progressText: {
    fontSize: 10,
    fontFamily: 'Fredoka_400Regular',
  },
  progressCardContent: {
    padding: 12,
    paddingTop: 0,
  },
  progressContentTitle: {
    fontSize: 14,
    fontFamily: 'Fredoka_500Medium',
    marginBottom: 8,
  },
  continueButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    gap: 4,
  },
  continueText: {
    fontSize: 12,
    fontFamily: 'Fredoka_500Medium',
  },
});
