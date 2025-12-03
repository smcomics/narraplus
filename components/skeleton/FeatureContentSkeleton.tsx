import { StyleSheet, View } from 'react-native';
import { SkeletonBox } from './SkeletonBox';

export const FeaturedContentSkeleton = () => {
  return (
    <View style={styles.container}>
      <SkeletonBox width="100%" height={400} borderRadius={24} />
      <View style={styles.overlay}>
        <SkeletonBox
          width={150}
          height={20}
          borderRadius={6}
          style={{ marginBottom: 12 }}
        />
        <SkeletonBox
          width={100}
          height={14}
          borderRadius={6}
          style={{ marginBottom: 12 }}
        />
        <SkeletonBox
          width="90%"
          height={12}
          borderRadius={6}
          style={{ marginBottom: 8 }}
        />
        <SkeletonBox
          width="80%"
          height={12}
          borderRadius={6}
          style={{ marginBottom: 8 }}
        />
        <SkeletonBox width="60%" height={12} borderRadius={6} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    marginBottom: 32,
  },
  overlay: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
  },
});
