import { StyleSheet, View } from 'react-native';
import { SkeletonBox } from './SkeletonBox';

export const ContentCardSkeleton = ({
  size = 'medium',
}: {
  size?: 'small' | 'medium' | 'large';
}) => {
  const cardSize = size === 'large' ? 180 : size === 'medium' ? 160 : 120;

  return (
    <View style={[styles.card, { width: cardSize }]}>
      {/* Image placeholder */}
      <SkeletonBox width={cardSize} height={cardSize * 1.2} borderRadius={12} />

      {/* Content overlay */}
      <View style={styles.overlay}>
        <SkeletonBox
          width={60}
          height={10}
          borderRadius={4}
          style={{ marginBottom: 6 }}
        />
        <SkeletonBox
          width={cardSize - 20}
          height={12}
          borderRadius={4}
          style={{ marginBottom: 6 }}
        />
        <SkeletonBox width={cardSize / 2} height={10} borderRadius={4} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 8,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: 'rgba(30, 30, 30, 0.3)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  overlay: {
    padding: 8,
    gap: 6,
  },
});
