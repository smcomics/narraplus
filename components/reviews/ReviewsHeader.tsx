// components/reviews/ReviewsHeader.tsx
import { AppHeader } from '@/components/layout/AppHeader';
import { useTheme } from '@/providers/ThemeProvider';
import { DarkTheme } from '@/theme/theme';
import { StyleSheet, View } from 'react-native';
import RightContent from '../ui/RightContent';

interface ReviewsHeaderProps {
  comicTitle: string;
  reviewsCount: number;
}

export const ReviewsHeader = ({
  comicTitle,
  reviewsCount,
}: ReviewsHeaderProps) => {
  const { theme } = useTheme();

  return (
    <View style={styles.container}>
      <AppHeader
        title={comicTitle}
        subtitle="Community Reviews"
        showBackButton={true}
        rightContent={<RightContent top={reviewsCount} bottom={'Reviews'} />}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: DarkTheme.padding.appPadding,
    paddingBottom: 8,
  },
});
