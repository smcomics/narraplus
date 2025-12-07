import { useTheme } from '@/providers/ThemeProvider';
import { DarkTheme } from '@/theme/theme';
import { Collection } from '@/types/content.type';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import {
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { GlassCard } from '../ui/GlassCard';

const { width } = Dimensions.get('window');
const COLLECTION_CARD_WIDTH = width * 0.7;

const CollectionCard = ({ collection }: { collection: Collection }) => {
  const { theme } = useTheme();

  const formatGenres = (genres: string[] = [], maxLength: number = 20) => {
    if (!genres.length) return '';

    let result = '';
    for (const genre of genres) {
      if (result.length + genre.length + 2 > maxLength) {
        return result + '...';
      }
      if (result) result += ', ';
      result += genre;
    }
    return result;
  };

  return (
    <TouchableOpacity
      style={styles.collectionCard}
      onPress={() => router.push(`/(protected)/collection/${collection.id}`)}
      activeOpacity={0.8}
    >
      <GlassCard variant="subtle" style={styles.collectionCardInner}>
        <View style={styles.collectionImageContainer}>
          <Ionicons
            name="library"
            size={40}
            color={theme.colors.primary}
            style={styles.collectionIcon}
          />
        </View>

        <View style={styles.collectionContent}>
          <Text
            style={[
              styles.collectionTitle,
              { color: theme.colors.text, textTransform: 'capitalize' },
            ]}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {collection.name}
          </Text>

          <Text
            style={[
              styles.collectionAuthor,
              { color: theme.colors.textSecondary },
            ]}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            by {collection.author}
          </Text>

          <View style={styles.collectionMeta}>
            <View style={styles.collectionStat}>
              <Ionicons
                name="book"
                size={12}
                color={theme.colors.textTertiary}
              />
              <Text
                style={[
                  styles.collectionStatText,
                  { color: theme.colors.textTertiary },
                ]}
                numberOfLines={1}
              >
                {collection.count} issues
              </Text>
            </View>

            {collection.genre?.length > 0 && (
              <View style={styles.collectionStat}>
                <Ionicons
                  name="grid"
                  size={12}
                  color={theme.colors.textTertiary}
                />
                <Text
                  style={[
                    styles.collectionStatText,
                    { color: theme.colors.textTertiary },
                  ]}
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  {formatGenres(collection.genre)}
                </Text>
              </View>
            )}
          </View>
        </View>
      </GlassCard>
    </TouchableOpacity>
  );
};

export default CollectionCard;

const styles = StyleSheet.create({
  collectionCard: {
    width: COLLECTION_CARD_WIDTH,
  },
  collectionCardInner: {
    flexDirection: 'row',
    padding: 16,
    height: 120,
    alignItems: 'center',
  },
  collectionImageContainer: {
    width: 80,
    height: 80,
    borderRadius: 16,
    backgroundColor: 'rgba(200, 43, 190, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    flexShrink: 0,
  },
  collectionIcon: {
    opacity: 0.8,
  },
  collectionContent: {
    flex: 1,
    justifyContent: 'center',
    minWidth: 0,
  },
  collectionTitle: {
    fontSize: 18,
    fontFamily: DarkTheme.typography.fonts.semiBold,
    marginBottom: 4,
    lineHeight: 20,
  },
  collectionAuthor: {
    fontSize: 12,
    fontFamily: DarkTheme.typography.fonts.regular,
    marginBottom: 8,
  },
  collectionMeta: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  collectionStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexShrink: 1,
    minWidth: 0,
  },
  collectionStatText: {
    fontSize: 11,
    fontFamily: DarkTheme.typography.fonts.regular,
    flexShrink: 1,
    textTransform: 'capitalize',
  },
});
